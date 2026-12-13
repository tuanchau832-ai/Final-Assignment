# Hanoi WaterWatch Website — Report-Style Content Outline

This outline follows the active website from the top of the page to the footer. It summarizes each heading and the main content beneath it; it is not a verbatim transcript. The website is a single-page report: the main menu switches sections using hash routes, and in-page links jump to report anchors.

## Reading Order

```mermaid
flowchart TD
    H[Home<br/>Context and problem] --> D[Design<br/>Compare and select a solution]
    D --> S[Solution<br/>Station, demos and testing]
    S --> I[Implementation<br/>Pilot, costs and operation]
    I --> T[Team<br/>Members and contributions]
    T --> R[Resources]
    R --> REF[References<br/>Cited sources]
    R --> APP[Appendices<br/>Supporting evidence]
    REF --> CTA[Closing call to action and footer]
    APP --> CTA
```

## Shared Header

- **Hanoi WaterWatch identity:** the logo links back to Home; a theme control and responsive menu are provided.
- **Main menu:** Home, Design, Solution, Implementation, Team, Resources (References and Appendices), and an external Dashboard link.
- **Reading aids:** skip-to-content link, active-section navigation, page progress indicator, and back-to-top control.

## 1. Home

### Banner: Hanoi WaterWatch

Introduces the project as an early-warning concept for untreated wastewater at Hanoi river outfalls. The page labels the experience as a **simulated demo** and the hardware as a **proposed pilot**. Three headline rules are highlighted: readings every 2 seconds, three consecutive bad readings trigger an alert, and a laboratory check comes before any fine. The banner links to the summary and the external app.

### How Might We statement

Frames the design question: how to detect untreated wastewater discharges into Hanoi's rivers in real time.

### Executive summary: At a glance

Explains that night-time wastewater can be discovered days later, when tracing its source is difficult. The proposed solar sensor stations send alerts to the Department and nearby residents; an inspector and laboratory sample provide confirmation. The summary reports **40/40 simulated test runs passed** and links directly to Problem, Design selection, test results, and the four-month budget.

Project facts identify Group One and the proposed Hanoi Department of Agriculture and Environment client. Core equipment is about **₫14 million**; the one-station, four-month planning budget is about **₫64.7 million**. The demo has one entry per river: Tô Lịch replay, Kim Ngưu Wokwi, and Nhuệ planned without measurements.

### Why it matters: The cost of finding out too late

Four evidence points describe the wider impact: about **30%** of Hanoi's daily domestic wastewater is treated; water pollution could cost **3.5% of Vietnam's GDP annually by 2035**; **₫75,115 billion** was approved for Nhuệ River restoration; and **10–15** wastewater waves reach Hà Nam each year.

### Background: Rivers as open drains

Describes household and industrial wastewater entering the Tô Lịch, Kim Ngưu and Nhuệ rivers. It cites industrial discharge examples, notes that **13 of 15** heavily polluted monitoring points are in the Nhuệ–Đáy basin, and summarizes metal contamination found in urban river sediments.

### Stakeholders: Who lives with it, and why today's checks miss it

Table 1 covers factories and industrial clusters, wards and the drainage company, riverside residents, downstream farmers, and the Department. Their needs include lab-confirmed evidence, safe site access, Vietnamese warnings, and readings tied to an outfall and time. The section contrasts factory-outlet monitoring and periodic river sampling with the gap at small, often unmonitored outfalls.

### Problem: Four causes, four matching harms

The problem statement says residents and farmers need to know within minutes when untreated wastewater enters water they use. The ideal situation is continuous monitoring, rapid warnings, and evidence linked to one outfall and time. Four cause-and-consequence pairs cover slow periodic testing, missing industrial treatment, limited public data, and shared drains. The station can locate an abnormal outfall and time; it cannot identify the polluter without upstream inspection and laboratory evidence.

## 2. Design

### Design criteria: What a good solution must do

Figure 1 presents six stakeholder-derived criteria and proposed pilot targets:

| Criterion | Weight |
|---|---:|
| Timely | 25% |
| Traceable | 20% |
| Reliable | 20% |
| Clear for residents | 15% |
| Durable | 10% |
| Affordable | 10% |

### Solution options: Three ways to catch a discharge

Figure 2 compares automated sensor stations, resident test kits with an app, and more frequent manual sampling. Stations provide continuous, outfall-specific readings but require greater setup cost and probe maintenance. Test kits are accessible and community-led but intermittent; manual sampling is established and accurate but labour-heavy and slower.

### Design selection: Why sensor stations won

Figure 3 presents the weighted decision matrix and detailed option scores. Automated stations score **85/100**, resident test kits **56/100**, and manual sampling **55/100**. Option A leads on the two highest-weight criteria, timeliness and traceability. The design also retains resident photo reports from Option B and laboratory confirmation before enforcement from Option C.

## 3. Solution

### Detailed design: From the outfall to a phone in seconds

Figure 4 describes five steps: **Sense** (probes sample every 2 seconds), **Check** (three consecutive readings outside limits trigger an alert), **Send** (4G transmits readings with time and place), **Alert** (the app/dashboard and nearby residents are notified), and **Confirm** (an inspector's sample goes to a lab before any fine).

### Inside a station: Built for a dirty, flooding outfall

Figure 5 is an interactive 3D station. Its listed components are a 20 W solar panel and battery; an ESP32/4G control box with offline storage; pH, dissolved-oxygen, turbidity and temperature probes in a manually cleaned cage; a locked enclosure above the flood line; and an outfall ID/QR plate.

### Alert rules: When a station raises the alarm

Table 2 cites QCVN 08:2023/BTNMT: pH outside **6.0–8.5**, dissolved oxygen below **4 mg/L**, and turbidity rising **50% above the site's baseline**. Temperature is logged to help correct pH and oxygen readings. The site baseline is proposed to be established over two weeks. The embedded ESP32 simulator is for the Kim Ngưu demo station HWW-KNG-001; it is not a live Wokwi feed.

### Live demo: Make the river dirty

The phone/map simulation responds to clean water, polluted water, a single spike, and reset controls. Three bad readings in a row confirm an alert; one isolated spike is ignored. The alert stays active until three clean readings arrive. Example values are simulated, not field measurements.

### Prototyping: Three prototypes, one working chain

- **P1 · Sensor station:** browser ESP32 simulator plus Wokwi firmware; samples every 2 seconds and drives the alert flow.
- **P2 · Map app:** bilingual map and monitoring application; version 2 is shown as deployed on 3 December 2026. The screenshot caption notes that simulated readings were not being sent when it was captured.
- **P3 · Station model:** interactive Three.js station on a Hanoi embankment, showing the control box, probe reach and proposed equipment placement.

### Testing: Does it catch a discharge, and only a real one?

Table 3 reports four P1 scenarios with ten runs each, all **10/10 passed** on 2 December 2026: normal water produced no alert; a sudden discharge produced a phone alert in **5.3–5.5 seconds**; a single spike reset without alerting; and recovery completed **13.9–16 seconds** after discharge stopped. Total: **40/40** simulated runs.

Feedback records three changes: a site baseline addresses turbidity limits on already polluted rivers; P2 was redesigned with clearer pages and logo colours; P3 uses numbered markers because labels obscured the model. The limitation is explicit: simulation tests alert logic, not sensor accuracy in real water. Fouling, floods, calibration and source tracing need field work and lab samples.

### FAQ

Answers explain the three-reading rule and lab check, state that readings do not require a resident account, and mention SMS/loudspeakers for older residents and a locked enclosure for theft/flood concerns.

## 4. Implementation

### 1 · Rollout plan: One Tô Lịch hardware pilot

Separates the three-entry software demo from the physical proposal: one Tô Lịch station for four months, with site and start date unconfirmed. The sequence is survey and prepare, establish a two-week baseline, operate with visits in months 2 and 4, then decide whether to keep, move or expand.

### 2 · Operation: Who runs it and keeps it working

Proposed roles are the Department (station/data owner, alerts and inspectors), a system operator, an accredited lab, and wards/residents. Written agreements are still needed. The maintenance plan lists **two service visits**, a **two-week baseline**, and a proposed **48-hour repair target**; visits include cleaning, calibration and a test alert.

### 3 · Cost analysis: One-station pilot budget

The planning total is **₫64,727,247** for one station over four months, including a fixed **₫10,000,000 reserve**. Core equipment is **₫13,933,146**; the spare pH kit is **₫1,683,506**. Table 4 breaks the total into setup (**₫42,023,247**), advertising (**₫5,000,000**), two service visits (**₫3,000,000**), cloud/SIM/software/messages (**₫4,004,000**), additional supplies (**₫700,000**), and reserve (**₫10,000,000**). These are planning amounts, not supplier quotations; there is no claimed funding commitment. The page proposes city or institutional funding, with no household charge.

### 4 · Risks and community reaction

Sample exchanges cover inaccurate readings, sensor fouling and drift, alert fatigue, theft/flooding, factory pushback, and digital access. Responses include checking against reference instruments, manual cleaning, site baselines, protected mounting, lab confirmation before fines, and SMS/loudspeakers.

### 5 · Life cycle: A water sensor should not become water pollution

Figure 10 follows materials, assembly, transport, installation, use, and end of life. Proposed actions include local assembly, grouped installation trips, safe access, collection of calibration fluids, and recycling electronics and batteries.

### 6 · Journey map: What a working station changes

Figure 11 is a hypothetical future scenario about Mrs Lan, a downstream fish farmer on the Nhuệ: discharge at 02:00, detection at 02:01, SMS warning at 02:02, pond gates closed by 06:00, then lab confirmation and upstream inspection on day 2. It assumes future commissioning; the Nhuệ demo currently has no readings.

### 7 · Recommendations: What should happen next

The report recommends confirming quotes/operator/payer; field-testing one station; agreeing the legal role of alerts and lab results; testing with older residents; considering ammonium sensing; and sharing quality-labelled data with existing city river stations.

## 5. Team

The page introduces six members and their declared project roles/contributions:

- **Nguyễn Gia Ngân:** industrial wastewater research; P2 interface redesign and Home background.
- **Huỳnh Lâm Nguyên:** P2 architecture, interface, station map, dashboard, alerts and administration.
- **Nguyễn Ngọc Anh Thư:** policy/budget research and the interactive P3 station model.
- **Nguyễn Tấn Đạt:** economic-impact research, report website, and P1 simulator integration with Tuấn.
- **Lê Nguyễn Bá Nguyên:** drains/outfalls research and the evidence-based four-month cost model.
- **Châu Hoàng Tuấn:** report editing, simulator integration/testing, references and appendices.

The teamwork declaration is marked **draft**; each member must confirm their entry before the group signs.

## 6. References

The References page lists sources in APA 7 style, including research papers, Vietnamese government standards and policies, news reports, product pages, service-price evidence and project-planning documents. In-text citations link back to this list.

## 7. Appendices

The appendices are supporting evidence outside the 4,000-word report limit. Quick links open the corresponding appendix from A to G.

- **Appendix A · Group charter:** Group One’s ground rules, academic goal, leadership responsibilities and commitments, with supplied signature text for all six members. The original signed Week 2 charter is still needed.
- **Appendix B · Meeting and attendance records:** three completed meetings on website planning, application architecture and integration review. Attendance is based on the team’s assumptions (18 of 18), and the 30 November 2026 date remains provisional. A dated follow-up connects the reconstructed minutes and actions to project milestones from 18 November to 4 December.
- **Appendix C · Survey and interviews:** voluntary anonymous survey and 10–15-minute resident interview guide for the three rivers. Each question has an illustrative answer from a fictional resident.
- **Appendix D · Prototype test data:** downloadable current P1 CSV and **40/40** results from 2 December; also records 13 software simulator scenarios. An earlier 29 November run scored **39/40** under the previous alert rule. P2 usability and P3 model feedback protocols are present, but their results remain pending.
- **Appendix E · Four-month cost ledger and evidence:** detailed one-station Tô Lịch pilot ledger totalling **₫64,727,247**, including reserve. It is a proposal, not demo expenditure or a supplier quotation; a former three-year scenario is historical.
- **Appendix F · Use of generative AI and prompt log:** AI-use statements and supporting evidence for contributors, including Tuấn’s original simulator exchange and written pilot-review exchanges. Đạt’s website examples include prompt and output summaries and screenshots from testing. Original conversation screenshots for Ngân’s examples remain unavailable.
- **Appendix G · Project decisions and team workflow:** design matrix scores (85/100, 56/100, 55/100), dated project decisions, demo and pilot scope, team contributions and GitHub workflow. The original scoring-session record is still needed.

## Closing Call to Action and Footer

The closing banner reads “Every discharge, visible.” and links to the app and Team. The footer groups shortcuts under Report, Project and Course, including Live demo, Prototypes, Considerations, Recommendations, Team, References, Appendices and the AI statement. It also identifies the work as a Group One student design project and shows a dynamic main-report word count.

## Scope and Evidence Caveats

- The software demo has one station entry per river: Tô Lịch replay, Kim Ngưu Wokwi, and Nhuệ planned without measurements. The proposed physical pilot is one Tô Lịch station for four months; no field commissioning is claimed.
- The **40/40** current result and earlier **39/40** run are simulated tests, not field measurements. Appendix F notes that the 40-run test was not repeated after later 3 December website changes; the 13 software scenarios are a separate check.
- The **₫64,727,247** figure is a four-month planning total that includes setup, communications, service visits and contingency. It is not simply a hardware purchase total, and the page states that amounts are not supplier quotations.
- The station can flag when and where readings at an outfall are abnormal; it does not identify a polluter without upstream inspection and laboratory evidence.

## Source Files Reviewed

- `website/src/content/index.ts`: page assembly order.
- `website/src/content/layout/header.html` and `website/src/content/layout/footer.html`: navigation and closing links.
- `website/src/content/pages/*.html`: page and section order.
- `website/src/content/data.ts`: criteria, option scores, costs, life-cycle stages and team records.
- `website/src/scripts/site.ts`: navigation, interactions, rendered data and demo wiring.
