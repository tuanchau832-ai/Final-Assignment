import type { ReportSection } from '../types';
export default {
 title:'Implementation',label:'Implementation',summary:'One proposed Tô Lịch hardware station for four months; the three-river software demo remains separate.',topics:[
  {id:'rollout',title:'Four-month pilot',paragraphs:[{text:'Before launch, select a Tô Lịch site, arrange access and train two technicians. Establish a two-week baseline and check reference readings, power and 4G recovery. Run the station for four months; record alerts, false alarms and downtime. At month four, assess the evidence and decide whether to keep, move or expand the station. Exact acceptance thresholds, location and dates are not yet confirmed.'}]},
  {id:'responsibilities',title:'Operation and maintenance',paragraphs:[{text:'The proposed plan budgets two service visits, in months 2 and 4, with cleaning and calibration during each. Manufacturer guidance may require more frequent care; unexpected work can draw on the fixed reserve. A 48-hour repair target is proposed, not contracted. Proposed operating and funding roles need agreement.'}]},
  {id:'rollout-cost-basis',title:'Cost basis',paragraphs:[{text:'The one-station four-month budget is 54,727,247 VND, including a 10,000,000 VND fixed contingency. See Cost Analysis and Appendix E for prices and assumptions.'}],documents:[{title:'Cost analysis',url:'/pages/cost-analysis'}]},
  {id:'risks',title:'Risks and contingencies',pending:'Document site access, safety and risks; the Nhuệ scenario applies after a possible future expansion.'},
 ]} satisfies ReportSection;
