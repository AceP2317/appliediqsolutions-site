// SAMPLE DATA. An invented electronics assembler's stockroom: twelve stocked parts, their planned
// demand and their open purchase orders. Every part number, quantity, unit cost and date is made
// up for this demo and describes no real plant.
// Plain script, no build. Loaded by index.html in a browser and by test.mjs in node.
var EXCESS_REVIEW_SAMPLE = {
  label: 'SAMPLE DATA',
  today: '2026-12-31',
  horizon: '12',
  dormant: '12',
  stock: [
    'part,on_hand,unit_cost,last_issue',
    'IC-7731,400,6.80,2026-12-20',
    'CON-118,5000,0.42,2026-11-30',
    'PCB-2210,1200,14.50,2026-12-18',
    'PCB-2205,640,13.90,2025-06-30',
    'XFMR-40,90,38.00,2026-10-02',
    'CAB-900,75,22.00,2024-11-15',
    'RES-10K,20000,0.004,2026-12-28',
    'HSG-310,0,4.10,',
    'LBL-55,3000,0,2026-12-01',
    'FAN-60,30,9.25,2026-12-15',
    'BRK-12,1500,1.15,2026-02-10',
    'SW-22,250,2.60,2026-12-10'
  ].join('\n'),
  demand: [
    'part,date,qty',
    'IC-7731,2027-01-15,250',
    'IC-7731,2027-03-15,250',
    'IC-7731,2027-06-15,250',
    'CON-118,2027-02-01,1000',
    'CON-118,2027-08-01,1000',
    'PCB-2210,2027-01-10,300',
    'PCB-2210,2027-02-10,300',
    'PCB-2210,2027-03-10,300',
    'PCB-2210C,2027-04-01,500',
    'CAB-900,2028-02-01,40',
    'RES-10K,2027-01-05,6000',
    'RES-10K,2027-04-05,6000',
    'RES-10K,2027-07-05,6000',
    'HSG-310,2027-02-15,500',
    'LBL-55,2027-01-31,1000',
    'FAN-60,2026-12-01,20',
    'FAN-60,2027-05-01,40',
    'SW-22,2027-01-20,100',
    'SW-22,2027-03-20,100'
  ].join('\n'),
  po: [
    'po,part,qty,due',
    'PO-4398,PCB-2205,200,2027-01-20',
    'PO-4410,IC-7731,600,2027-02-10',
    'PO-4415,FAN-60,30,2027-01-15',
    'PO-4420,HSG-310,500,2027-02-01',
    'PO-4422,SW-22,400,2027-02-28'
  ].join('\n')
};
