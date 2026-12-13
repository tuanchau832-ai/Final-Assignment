// @ts-nocheck  (ported from the design prototype; typed loosely on purpose)
/* Figures and lists behind the charts and cards: criteria, options, costs, life cycle, team. */
export const CRIT = [
  { k: 'Timely', w: 25, c: '#c8f169', d: 'Alerts within minutes of a breach, day or night.', why: 'Discharges happen at night; lab tests take five days.', t: 'Residents warned within 10 minutes of the third bad reading, day or night.' },
  { k: 'Traceable', w: 20, c: '#4a9fd8', d: 'Ties each reading to one outfall and time; a lab sample confirms before any fine.', why: 'Authorities need evidence that holds up.', t: 'Every reading stored with outfall ID, time and calibration date.' },
  { k: 'Reliable', w: 20, c: '#2f8f83', d: 'Rare false alarms; faulty or missing readings flagged.', why: 'Residents ignore alerts that are often wrong.', t: 'A single odd reading never alerts; each false alert is logged and reviewed.' },
  { k: 'Clear for residents', w: 15, c: '#f2a541', d: 'Vietnamese text, colour plus symbols, readable by older users.', why: 'The people most affected are often the least digital.', t: 'Testers, including older residents, read the alert and its advice correctly (Appendix D2).' },
  { k: 'Durable', w: 10, c: '#8ea6b8', d: 'Survives dirty water and floods; solar powered; stores data offline.', why: 'Outfalls flood in the rainy season.', t: 'Runs through the four-month pilot; no data lost when 4G drops.' },
  { k: 'Affordable', w: 10, c: '#ff9b8a', d: 'Cheap enough per site, upkeep included, to cover many outfalls.', why: 'The city budget is already stretched.', t: 'About ₫14 million of core equipment per station (Cost analysis).' }
];
export const OPTS = [
  { k: 'A · Sensor stations', s: [5, 5, 4, 4, 3, 3], r: ['Reads every 2 s; alerts in minutes', 'One station per outfall', 'Three-reading rule; probes can drift', 'Colour map plus SMS', 'Fouling and floods need care', 'About ₫13.9 million in parts per site, plus upkeep'] },
  { k: 'B · Test kits and app', s: [2, 2, 2, 4, 5, 4], r: ['Only when a volunteer tests', 'Tests river water, not outfalls', 'Kit accuracy and training vary', 'Residents take part directly', 'Kits are simple', 'Kits are cheap'] },
  { k: 'C · Manual sampling', s: [1, 3, 5, 2, 4, 2], r: ['Days between visits, plus lab time', 'Samples one outfall, if it is the right one', 'Laboratory accuracy', 'Results rarely reach residents', 'No equipment left on site', 'Staff time grows with every site'] }
];
/* Q190 chosen for proposed costing on 28 November 2026; USD units use the explicit
   historical 25,940 VND/USD assumption, rounded per unit. Not a purchase or installed budget. The pH kit is also the optional shared spare. */
export const PH_KIT = { n: 'Industrial pH probe kit', s: 'SEN0169-V2 · US$64.90 · DFRobot (n.d.-a)', p: 1683506 };
export const BUILD = [
  { n: 'Turbidity sensor', s: 'SEN0710 · US$229 · DFRobot (n.d.-c)', p: 5940260 },
  { n: 'Dissolved-oxygen sensor', s: 'SEN0680 · Hshop (n.d.-c)', p: 4428000 },
  PH_KIT,
  { n: 'Integrated ESP32/4G board', s: 'LILYGO Q190 R2 4MB · US$69.34 · LILYGO (n.d.)', p: 1798680 },
  { n: 'Temperature sensor', s: 'DS18B20, waterproof · Hshop (n.d.-b)', p: 35000 },
  { n: 'RS485 converter', s: 'TTL to RS485 · Hshop (n.d.-a)', p: 35000 },
  { n: 'Four cable glands', s: 'PG13.5, fit to be checked · Đại Hòa Phú (n.d.)', p: 4 * 3175 }
];
export const LIFE = [
  { k: 'Materials', imp: 'Electronics and the lead-acid battery use metals and plastics.', who: 'Component suppliers', act: 'RoHS-compliant parts, a stainless cage, a recyclable enclosure.' },
  { k: 'Assembly', imp: 'Energy, offcuts and packaging.', who: 'Project team, local workshops', act: 'Assemble in Hanoi to cut shipping.' },
  { k: 'Transport', imp: 'Short van trips; a station weighs a few kilograms.', who: 'Project team', act: 'Group installations by district.' },
  { k: 'Installation', imp: 'Work on embankments beside traffic and water.', who: 'Drainage company, wards, residents', act: 'Agree access, follow safety rules, notify residents first.' },
  { k: 'Use', imp: 'Service trips and calibration chemicals.', who: 'Inspectors, residents, factories', act: 'Collect used calibration fluid; plan visits by route.' },
  { k: 'End of life', imp: 'Boards become e-waste; AGM batteries need lead-acid collection.', who: 'Certified recycler, the Department', act: 'Recycle boards and batteries; reuse cages.' }
];
export const TEAM = [
  { n: 'Nguyễn Gia Ngân', ph: 'img/team/ngan-portrait.jpg', f: 'App, website and presentation slides', b: 'Researched how industrial wastewater affects water quality in Hanoi, from COD and BOD₅ in the Tô Lịch to metals in river sediments.', contribution: 'Redesigned the resident app for P2 version 2, refined the report website and checked it against the brief, prepared the presentation slides, and researched industrial wastewater for the Background.', evidence: '#appendices-ai-ngan' },
  { n: 'Huỳnh Lâm Nguyên', ph: 'img/team/lam-nguyen-portrait.jpg', f: 'App architecture and design', b: 'Focused on why discharges are recognised late, and on keeping readings reliable, traceable and clearly explained to the public.', contribution: 'Developed the P2 monitoring app’s architecture, interface, station map, dashboard, alerts and administration tools. Contributed to the report website by specifying refinements to navigation, responsive layouts and interactive features. Evaluated design options, hardware and costs.', evidence: '#appendices-ai-akai' },
  { n: 'Nguyễn Ngọc Anh Thư', ph: 'img/team/thu-portrait.jpg', f: '3D station model', b: 'Studied the causes behind the problem, from scarce monitoring and split responsibilities to the strain on Hanoi’s budget.', contribution: 'Built the interactive 3D station model (P3) shown in Inside a station.', evidence: '#appendices-ai-thu' },
  { n: 'Nguyễn Tấn Đạt', ph: 'img/team/dat-portrait.jpg', f: 'Report website and simulator', b: 'Examined the economic cost of late detection for households, farmers, fisheries and the agencies that clean up.', contribution: 'Responsible for building the report website and writing the report about it. Built the browser ESP32 simulator with Tuấn (P1) and joined it to the 3D station.', evidence: '#appendices-ai-dat' },
  { n: 'Lê Nguyễn Bá Nguyên', ph: 'img/team/ba-nguyen-portrait.jpg', f: 'Cost analysis', b: 'Investigated how incomplete drains in peri-urban areas and urban villages send greywater and plastics through unmonitored outfalls.', contribution: 'Researched equipment and service prices; recorded supplier links, screenshots and planning allowances; developed and checked the one-station, four-month budget, including operating costs, the protective enclosure, advertising and contingency; drafted the cost and affordability discussion; checked cost citations and consistency with Implementation; prepared appendix evidence, integration handovers and website QA records, with AI assistance.', evidence: '#appendices-ai-ba-nguyen' },
  { n: 'Châu Hoàng Tuấn', ph: 'img/team/tuan-portrait.jpg', f: 'Simulator testing, citations and editing', b: 'Worked on the embedded simulator, pilot planning and report integration.', contribution: 'Integrated and tested the browser simulator. Reviewed APA citations, assembled appendices and edited the group compilation with AI assistance.', evidence: '#appendices-ai' }
];
