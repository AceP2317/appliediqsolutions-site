// Month-end excess and obsolete review.
// Reads three small CSV tables (stock on hand with unit cost and last issue date, planned demand,
// open purchase orders) and two policy settings (the demand horizon and the dormant window).
// Sorts each stocked part into needed, excess or obsolete, finds open purchase order quantity the
// horizon does not need, raises the questions the data cannot settle, ranks parts by value at
// stake, and drafts the note for the review meeting.
// Fixed arithmetic, no model call, no network. Plain script, no build.
// Loaded by index.html in a browser and by test.mjs in node.
var ExcessReview = (function () {
  var DAY_MS = 86400000;
  var EPS = 1e-9;

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function round6(x) { return Math.round(x * 1e6) / 1e6; }
  function round2(x) { return Math.round((x + (x >= 0 ? EPS : -EPS)) * 100) / 100; }
  // Lookup tables with no prototype, so a part named "constructor" or "__proto__" is just a name.
  function map() { return Object.create(null); }

  // 'YYYY-MM-DD' to a whole day number, or null if it is not a real calendar date.
  function dayNum(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = Date.UTC(y, mo - 1, d);
    var back = new Date(t);
    if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
    return Math.round(t / DAY_MS);
  }

  function isoOf(n) {
    var d = new Date(n * DAY_MS);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }

  // Adds k calendar months (k may be negative). A day past the end of the target month is
  // pulled back to its last day: 2026-08-31 plus 1 month is 2026-09-30.
  function addMonths(n, k) {
    var d = new Date(n * DAY_MS);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + k, day = d.getUTCDate();
    var ty = y + Math.floor(m / 12), tm = ((m % 12) + 12) % 12;
    var last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
    return Math.round(Date.UTC(ty, tm, Math.min(day, last)) / DAY_MS);
  }

  // A plain number: digits with an optional decimal part. No signs, units or thousands commas.
  function num(s) {
    var t = String(s).trim();
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    var v = +t;
    return isFinite(v) ? v : null;
  }

  // 12345.6 -> "12,345.60"
  function money(x) {
    if (!isFinite(x) || Math.abs(x) >= 1e15) return 'too large to show';
    var s = round2(x).toFixed(2);
    var parts = s.split('.');
    return parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1];
  }
  function qty(x) { return String(round6(x)); }

  // Simple CSV: one row per line, comma-separated, no quoted fields. Blank lines are
  // skipped. The first remaining line is the header.
  function readTable(text, name, required, optional) {
    var errors = [];
    var lines = String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 0; });
    if (lines.length === 0) return { rows: [], empty: true, errors: [] };
    var head = lines[0].split(',').map(function (h) { return h.trim().toLowerCase(); });
    var cols = map();
    head.forEach(function (h, i) { if (h && !hasOwn(cols, h)) cols[h] = i; });
    required.forEach(function (c) {
      if (!hasOwn(cols, c)) errors.push(name + ': missing column "' + c + '"');
    });
    if (errors.length) return { rows: [], empty: false, errors: errors };
    var rows = [];
    for (var i = 1; i < lines.length; i++) {
      var cells = lines[i].split(',').map(function (c) { return c.trim(); });
      if (cells.length !== head.length) {
        errors.push(name + ' line ' + (i + 1) + ': has ' + cells.length + ' cells, header has ' + head.length);
        continue;
      }
      var row = { _line: i + 1 };
      required.concat(optional || []).forEach(function (c) {
        if (hasOwn(cols, c)) row[c] = cells[cols[c]];
      });
      rows.push(row);
    }
    return { rows: rows, empty: rows.length === 0, errors: errors };
  }

  function wholeIn(s, lo, hi) {
    var t = String(s === undefined || s === null ? '' : s).trim();
    if (!/^\d+$/.test(t)) return null;
    var v = +t;
    return v >= lo && v <= hi ? v : null;
  }

  // input: { today, horizon, dormant, stock, demand, po } (strings).
  // Returns { data, errors, warnings }.
  function readInputs(input) {
    var errors = [], warnings = [];
    var today = dayNum(input.today);
    if (today === null) errors.push('today: "' + input.today + '" is not a date in YYYY-MM-DD form');
    var horizon = wholeIn(input.horizon, 1, 36);
    if (horizon === null) errors.push('horizon: "' + input.horizon + '" is not a whole number of months from 1 to 36');
    var dormant = wholeIn(input.dormant, 1, 60);
    if (dormant === null) errors.push('dormant: "' + input.dormant + '" is not a whole number of months from 1 to 60');

    var s = readTable(input.stock, 'stock', ['part', 'on_hand', 'unit_cost', 'last_issue'], []);
    var d = readTable(input.demand, 'demand', ['part', 'date', 'qty'], []);
    var p = readTable(input.po, 'po', ['po', 'part', 'qty', 'due'], []);
    errors = errors.concat(s.errors, d.errors, p.errors);
    if (s.empty && !s.errors.length) errors.push('stock: the table has no part rows; the review needs at least one');
    // An empty demand or PO table is allowed: nothing planned, or nothing on order.

    var stock = map(), order = [];
    s.rows.forEach(function (r) {
      var where = 'stock line ' + r._line + ': ';
      var q = num(r.on_hand), c = num(r.unit_cost);
      var li = r.last_issue === '' ? null : dayNum(r.last_issue);
      if (!r.part) { errors.push(where + 'part is blank'); return; }
      if (hasOwn(stock, r.part)) { errors.push(where + 'part ' + r.part + ' appears twice'); return; }
      if (q === null) { errors.push(where + 'on_hand "' + r.on_hand + '" is not a number of zero or more'); return; }
      if (c === null) { errors.push(where + 'unit_cost "' + r.unit_cost + '" is not a number of zero or more'); return; }
      if (r.last_issue !== '' && li === null) { errors.push(where + 'last_issue "' + r.last_issue + '" is not a date in YYYY-MM-DD form (leave it blank if never issued)'); return; }
      if (li !== null && today !== null && li > today) { errors.push(where + 'last_issue ' + r.last_issue + ' is after today'); return; }
      stock[r.part] = { part: r.part, onHand: q, cost: c, lastIssue: li };
      order.push(r.part);
    });

    var demand = [];
    d.rows.forEach(function (r) {
      var where = 'demand line ' + r._line + ': ';
      var q = num(r.qty), dt = dayNum(r.date);
      if (!r.part) { errors.push(where + 'part is blank'); return; }
      if (q === null || q <= 0) { errors.push(where + 'qty "' + r.qty + '" is not a number above zero'); return; }
      if (dt === null) { errors.push(where + 'date "' + r.date + '" is not a date in YYYY-MM-DD form'); return; }
      demand.push({ part: r.part, date: dt, qty: q, line: r._line });
    });

    var pos = [], seenPo = map();
    p.rows.forEach(function (r) {
      var where = 'po line ' + r._line + ': ';
      var q = num(r.qty), dt = dayNum(r.due);
      if (!r.po) { errors.push(where + 'po number is blank'); return; }
      if (!r.part) { errors.push(where + 'part is blank'); return; }
      var key = r.po + '\u0000' + r.part;
      if (hasOwn(seenPo, key)) { errors.push(where + 'PO ' + r.po + ' lists part ' + r.part + ' twice'); return; }
      seenPo[key] = 1;
      if (q === null || q <= 0) { errors.push(where + 'qty "' + r.qty + '" is not a number above zero'); return; }
      if (dt === null) { errors.push(where + 'due "' + r.due + '" is not a date in YYYY-MM-DD form'); return; }
      pos.push({ po: r.po, part: r.part, qty: q, due: dt, line: r._line });
    });

    if (errors.length) return { data: null, errors: errors, warnings: warnings };

    // Cross-checks. A part needs a stock row (on hand may be 0) so it has a unit cost.
    var noRow = map();
    demand.forEach(function (x) {
      if (!hasOwn(stock, x.part)) noRow[x.part] = 1;
      else if (x.date < today) warnings.push('demand line ' + x.line + ': ' + x.part + ' needs ' + qty(x.qty) + ' on ' + isoOf(x.date) + ', before today; counted as due today');
    });
    pos.forEach(function (x) {
      if (!hasOwn(stock, x.part)) noRow[x.part] = 1;
      else if (x.due < today) warnings.push('po line ' + x.line + ': PO ' + x.po + ' for ' + x.part + ' was due ' + isoOf(x.due) + ' and is still open');
    });
    Object.keys(noRow).sort().forEach(function (k) {
      warnings.push('part ' + k + ' has demand or an open PO but no stock row, so it has no unit cost; left out of the review');
    });

    return {
      data: {
        today: today, horizon: horizon, dormant: dormant,
        horizonEnd: addMonths(today, horizon), cutoff: addMonths(today, -dormant),
        stock: stock, order: order,
        demand: demand.filter(function (x) { return hasOwn(stock, x.part); }),
        pos: pos.filter(function (x) { return hasOwn(stock, x.part); })
      },
      errors: errors, warnings: warnings
    };
  }

  // Classifies one part. Pure arithmetic on the checked data.
  function reviewPart(st, dem, pos, D) {
    var inH = 0, later = 0;
    dem.forEach(function (x) { if (x.date < D.horizonEnd) inH += x.qty; else later += x.qty; });
    inH = round6(inH); later = round6(later);
    var covered = Math.min(st.onHand, inH);
    var excessQty = round6(st.onHand - covered);
    var remaining = round6(inH - covered);
    var lines = pos.slice().sort(function (a, b) {
      return a.due - b.due || (a.po < b.po ? -1 : a.po > b.po ? 1 : 0);
    }).map(function (x) {
      var use = Math.min(x.qty, remaining);
      remaining = round6(remaining - use);
      var un = round6(x.qty - use);
      return { po: x.po, due: x.due, qty: x.qty, used: round6(use), unneeded: un, value: round2(un * st.cost) };
    });
    var poUnneeded = round6(lines.reduce(function (a, l) { return a + l.unneeded; }, 0));
    // The part's order value is the sum of its rounded line values, so step 3 and step 4 agree.
    var poValue = round2(lines.reduce(function (a, l) { return a + l.value; }, 0));
    var dormantPart = st.lastIssue === null || st.lastIssue < D.cutoff;
    var cls = 'needed';
    if (inH <= EPS && dormantPart && st.onHand > EPS) cls = 'obsolete';
    else if (excessQty > EPS) cls = 'excess';
    var stockValue = round2(excessQty * st.cost);
    var monthly = inH / D.horizon;
    return {
      part: st.part, onHand: st.onHand, cost: st.cost, lastIssue: st.lastIssue,
      demandInHorizon: inH, demandLater: later,
      monthsOfSupply: inH > EPS ? Math.round(st.onHand / monthly * 10) / 10 : null,
      cls: cls, excessQty: excessQty, stockValue: stockValue,
      poLines: lines, poUnneeded: poUnneeded, poValue: poValue,
      atStake: round2(stockValue + poValue),
      dormant: dormantPart
    };
  }

  function actionsFor(r) {
    var a = [];
    if (r.cls === 'obsolete') a.push('Review for scrap or sell-off.');
    else if (r.cls === 'excess') a.push('Hold. Check a return to the supplier or use on another item.');
    var cut = r.poLines.filter(function (l) { return l.unneeded > EPS; });
    if (cut.length) {
      a.push('Cancel or push out ' + cut.map(function (l) { return 'order ' + l.po + ' for ' + qty(l.unneeded); }).join(', ') + '.');
    }
    return a;
  }

  function questionsFor(r, D) {
    var q = [];
    // An open order with no demand in the horizon, on a dormant part or one with nothing on hand.
    if (r.demandInHorizon <= EPS && r.poUnneeded > EPS && (r.dormant || r.onHand <= EPS)) {
      q.push({ part: r.part, kind: 'po-on-dead-part', text: r.part + ' has an open PO but no planned demand and ' +
        (r.dormant ? 'no issue since ' + isoOf(D.cutoff) : 'nothing on hand') +
        '. Who placed the order, and is it tied to something the demand table does not show?' });
    }
    if (r.demandInHorizon <= EPS && !r.dormant && r.onHand > EPS) {
      q.push({ part: r.part, kind: 'recent-use-no-demand', text: r.part + ' was last issued on ' + isoOf(r.lastIssue) +
        ' but nothing is planned before ' + isoOf(D.horizonEnd) + '. Is demand missing (a forecast, service parts, a new order) before this is called excess?' });
    }
    if (r.cls !== 'needed' && r.demandLater > EPS) {
      q.push({ part: r.part, kind: 'demand-beyond-horizon', text: r.part + ' has ' + qty(r.demandLater) + ' more planned after ' +
        isoOf(D.horizonEnd) + '. Should that demand protect some of this stock?' });
    }
    if (r.cost <= EPS && (r.excessQty > EPS || r.poUnneeded > EPS)) {
      q.push({ part: r.part, kind: 'zero-cost', text: r.part + ' carries a unit cost of 0, so its value at stake shows as 0. Check the cost before ranking it.' });
    }
    return q;
  }

  function review(D) {
    var dem = map(), po = map();
    D.order.forEach(function (k) { dem[k] = []; po[k] = []; });
    D.demand.forEach(function (x) { dem[x.part].push(x); });
    D.pos.forEach(function (x) { po[x.part].push(x); });
    var parts = D.order.map(function (k) {
      var r = reviewPart(D.stock[k], dem[k], po[k], D);
      r.actions = actionsFor(r);
      r.questions = questionsFor(r, D);
      return r;
    });
    return parts;
  }

  function byPart(a, b) { return a.part < b.part ? -1 : a.part > b.part ? 1 : 0; }

  function rank(parts) {
    return parts.filter(function (r) { return r.cls !== 'needed' || r.poUnneeded > EPS; })
      .sort(function (a, b) { return b.atStake - a.atStake || byPart(a, b); });
  }

  function totals(parts) {
    var t = { parts: parts.length, needed: 0, excess: 0, obsolete: 0, onHandValue: 0,
      excessValue: 0, obsoleteValue: 0, poLines: 0, poValue: 0 };
    parts.forEach(function (r) {
      t[r.cls]++;
      t.onHandValue += r.onHand * r.cost;
      if (r.cls === 'excess') t.excessValue += r.stockValue;
      if (r.cls === 'obsolete') t.obsoleteValue += r.stockValue;
      r.poLines.forEach(function (l) { if (l.unneeded > EPS) t.poLines++; });
      t.poValue += r.poValue;
    });
    ['onHandValue', 'excessValue', 'obsoleteValue', 'poValue'].forEach(function (k) { t[k] = round2(t[k]); });
    t.atStake = round2(t.excessValue + t.obsoleteValue + t.poValue);
    return t;
  }

  var clsText = { needed: 'needed', excess: 'excess', obsolete: 'obsolete' };

  function note(D, ranked, t, questions, label) {
    var L = [];
    L.push('Excess and obsolete review, run of ' + isoOf(D.today) + (label ? ' (' + label + ')' : ''));
    L.push('Horizon: demand due before ' + isoOf(D.horizonEnd) + ' (' + D.horizon + ' months). Obsolete: no planned demand in the horizon and no issue since ' +
      isoOf(D.cutoff) + ' (' + D.dormant + ' months).');
    L.push('');
    L.push(t.parts + ' parts reviewed. On-hand value at cost: ' + money(t.onHandValue) + '.');
    L.push('Obsolete: ' + t.obsolete + (t.obsolete === 1 ? ' part, ' : ' parts, ') + money(t.obsoleteValue) + ' at cost.');
    L.push('Excess beyond the horizon\'s demand: ' + t.excess + (t.excess === 1 ? ' part, ' : ' parts, ') + money(t.excessValue) + ' at cost.');
    L.push('Open PO quantity the horizon does not need: ' + t.poLines + (t.poLines === 1 ? ' line, ' : ' lines, ') + money(t.poValue) + ' at cost.');
    L.push('');
    if (ranked.length) {
      var top = ranked.slice(0, 5);
      L.push('Top ' + top.length + ' by value at stake:');
      top.forEach(function (r, i) {
        var what = r.cls === 'needed' ? (r.onHand <= EPS ? 'nothing on hand' : 'stock needed') : clsText[r.cls] + ' ' + qty(r.excessQty) + ' of ' + qty(r.onHand) + ' on hand (' + money(r.stockValue) + ')';
        var poPart = r.poUnneeded > EPS ? '; PO quantity not needed ' + qty(r.poUnneeded) + ' (' + money(r.poValue) + ')' : '';
        L.push((i + 1) + '. ' + r.part + ': ' + what + poPart + '. ' + r.actions.join(' '));
      });
    } else {
      L.push('No part is in excess or obsolete, and no open PO goes beyond the horizon\'s demand.');
    }
    if (questions.length) {
      L.push('');
      L.push('Questions before anything is scrapped, returned or canceled:');
      questions.forEach(function (q) { L.push('- ' + q.text); });
    }
    L.push('');
    L.push('Values use the unit cost in the stock table. Nothing has been scrapped, returned or canceled; every line is a proposal for the review.');
    return L.join('\n');
  }

  // The whole run. Returns { ok, errors, warnings, data, parts, ranked, totals, questions, note }.
  function run(input, label) {
    var r = readInputs(input);
    if (r.errors.length) return { ok: false, errors: r.errors, warnings: r.warnings };
    var D = r.data;
    var parts = review(D);
    var ranked = rank(parts);
    var t = totals(parts);
    var questions = [];
    ranked.forEach(function (p) { questions = questions.concat(p.questions); });
    parts.forEach(function (p) { if (ranked.indexOf(p) < 0) questions = questions.concat(p.questions); });
    return {
      ok: true, errors: [], warnings: r.warnings, data: D, parts: parts, ranked: ranked,
      totals: t, questions: questions, note: note(D, ranked, t, questions, label)
    };
  }

  return { run: run, readInputs: readInputs, dayNum: dayNum, isoOf: isoOf, addMonths: addMonths, money: money, qty: qty };
})();
