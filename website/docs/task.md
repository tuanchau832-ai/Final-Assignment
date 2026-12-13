Task: Update Appendix A and Appendix B — Hanoi WaterWatch
1. Read project resources before implementation (mandatory)
Before modifying any file, inspect the existing repository and read the relevant project resources. Locate and review:
- The README, assessment brief, marking rubric and submission requirements (if available).
- Existing website pages, especially the appendices page, appendix navigation, shared stylesheets, scripts and reusable components.
- Project documentation, research, presentation materials, group charter, meeting notes and any existing evidence of teamwork.
- Application README, architecture, frontend/backend code, data sources, testing documentation and deployment configuration to understand what was actually delivered.
- Existing Appendix A, Appendix B and subsequent appendices, including links and anchor IDs.
Use the repository and supplied resources as the source of truth for project details. Do not invent additional features, evidence, responsibilities or action completion. Where resources are unavailable, use the content below and report the missing resource; do not block unrelated implementation. Reconcile any conflicting project details with the source materials and report material discrepancies. Do not overwrite unrelated content or change application functionality.
2. Objective and implementation requirements
Separate the group charter and meeting records into two distinct appendices:
- Appendix A — Group Charter: working arrangements, goals, leadership and member commitments.
- Appendix B — Meeting and Attendance Records: three completed project coordination meetings.
Locate the existing appendices implementation (for example, appendices.html if applicable). Preserve existing material: if Appendix B is occupied, move the existing content and renumber subsequent appendices as necessary, updating all corresponding navigation labels, IDs and cross-references without breaking existing links. Follow the repository's conventions.

Match the website's existing green theme, typography, spacing, responsive layouts and heading hierarchy. Use clear section headings, question-and-answer blocks, signature and attendance tables, and separate meeting cards or sections. Reuse shared CSS and components; keep semantic HTML and accessible table headings. Do not introduce unnecessary dependencies.
Record handling
- The team has instructed that all three meetings be treated as completed and all six members were present and on time. Use these supplied assumptions for the attendance records (100% attendance, zero late or absent members).
- Dates use DD/MM/YYYY, with 2026 assumed from the project timeline. The third date supplied was 31/11, which does not exist; use 30 November 2026 as a provisional correction and flag it for confirmation in the implementation report. If resources establish the actual date, use that date instead.
- The supplied meeting topics and attendance assumptions are the basis for the records below. Discussion summaries, decisions and action items are reconstructed from project context: cross-check against available resources before presenting them as confirmed minutes. If not corroborated, label them as reconstructed summaries. Do not invent exact meeting times, durations, venues, chair/minute-taker assignments, named task owners or completed action statuses. Omit these fields if no evidence is available.
- A completed meeting does not automatically mean every action item was completed. Use verified project evidence for action statuses, or omit the status column.
3. Content to publish
Appendix A — Group Charter
Group name: Group One
Project: Hanoi WaterWatch
Group leader: Nguyen Gia Ngan
Number of members: 6
Our ground rules
Question	Agreed ground rule
Other than in class, when will we meet?	Every Thursday and Friday, within the 9:00 a.m.–2:00 p.m. time window.
On average, how long should our meetings be?	3–4 hours.
Where will our meetings take place?	Google Meet and the school library.
How do we inform each other when we cannot attend or are running late?	Through social media or by phone.
What does “on time” mean?	Arriving or completing an agreed activity at the scheduled time without being late.
How will we deal with lateness to meetings?	Start the meeting on time and continue without interrupting the discussion to recap for latecomers.
How do we deal with members who do not participate enough, participate too much, or distract the group?	Identify the root cause through a private conversation; assign specific roles, such as research or note-taking; use structured speaking turns so everyone can contribute; acknowledge contributions and redirect the discussion to other members when appropriate.
What will we do if a group member's work does not meet our standards?	Speak privately to understand their challenges and clarify expectations; offer guidance and support; reiterate the requirements and agree on the revisions needed.
How are we going to make decisions?	Establish clear objectives, gather relevant facts, consider the available options and choose the approach that best supports the group's goals.


Our goals
Our group aims to achieve a 4.0 GPA by completing the assessment to a high standard. 
Leadership
Question	Agreed response
Will we appoint a leader?	Yes.
Who?	Nguyen Gia Ngan.
What are their responsibilities?	Guide, coordinate and support the team in achieving its shared goals.


Our commitment to the charter
We, the members of Group One, agree with the answers in our charter and will try our best to uphold them.
Name	Signature (as supplied)
Nguyen Gia Ngan	Ngan
Nguyen Ngoc Anh Thu	Thu
Chau Hoang Tuan	Tuan
Huynh Lam Nguyen	Nguyen
Le Nguyen Ba Nguyen	Nguyen
Nguyen Tan Dat	Dat


Appendix B — Meeting and Attendance Records
Attendance overview: Three completed meetings; six members present and on time at each meeting (18 of 18 attendance instances, 100%). Attendance is based on the team’s supplied assumptions. Discussion summaries and follow-up actions are reconstructed from project context and should be checked against available project resources.
Meeting 01 — Website Planning and Development
Meeting information	Details
Purpose	Plan the public-facing Hanoi WaterWatch website.
Date	1 October 2026
Meeting status	Completed


Meeting agenda and discussion summary
1. Review assessment requirements, project objectives and intended audiences.
2. Define the website information architecture and navigation, including the project background, water pollution problem, proposed solution, testing and appendices.
3. Plan how to communicate the project's research, water-quality indicators and practical relevance to stakeholders.
4. Agree on visual consistency, accessibility, responsive design and the evidence needed to support claims.
5. Divide research, content preparation, design, development and review tasks; discuss integration and internal deadlines.
Reconstructed meeting outcomes
- A public-facing website that explains the Hanoi WaterWatch problem, solution and supporting evidence.
- A consistent visual identity and navigation structure across pages.
- A clear distinction between the informational website and the interactive monitoring application.
- Defined workstreams for content, development and quality review.
Follow-up action items
ID	Action	Suggested responsible workstream
W01	Finalise the sitemap, sections and navigation.	Website team
W02	Collect reliable research, references and supporting visuals.	Research/content team
W03	Build responsive pages and reusable UI components.	Website development team
W04	Review website content against assessment criteria.	All members / group leader


Attendance record
Member	Attendance	Punctuality
Nguyen Gia Ngan	Present	On time
Nguyen Ngoc Anh Thu	Present	On time
Chau Hoang Tuan	Present	On time
Huynh Lam Nguyen	Present	On time
Le Nguyen Ba Nguyen	Present	On time
Nguyen Tan Dat	Present	On time


Attendance summary: Present: 6/6 · On time: 6/6 · Late: 0 · Absent: 0 · Attendance rate: 100%.
Meeting 02 — Application Planning and Technical Design
Meeting information	Details
Purpose	Plan the interactive Hanoi WaterWatch monitoring application and its technical architecture.
Date	15 October 2026
Meeting status	Completed


Meeting agenda and discussion summary
1. Identify application users, monitoring requirements and essential prototype features.
2. Review water-quality measurements and available datasets, including CSV-based demonstration data.
3. Plan a React frontend and FastAPI backend, including ingestion, validation and storage of measurements.
4. Discuss the monitoring map, dashboard, time-series charts, water-quality status and alert functionality.
5. Plan a shared station-data snapshot or update stream to synchronise the map, dashboard and alerts.
6. Establish testing criteria, data limitations and responsibilities for frontend/backend integration.
Reconstructed meeting outcomes
- A defined MVP scope covering monitoring locations, water-quality visualisation and alerts.
- A proposed frontend/backend architecture and a consistent data format for measurements.
- A plan to replay or ingest CSV measurements for a demonstration that updates charts and other relevant views together.
- Clear disclosure of demonstration data and limitations; CSV playback must not be represented as verified live sensor readings.
Follow-up action items
ID	Action	Suggested responsible workstream
A01	Define measurement schema, units and validation rules.	Backend/data team
A02	Implement data ingestion and station update logic.	Backend/data team
A03	Develop map, dashboard, graphs and alert interfaces.	Frontend team
A04	Test synchronisation, invalid inputs and alert behaviour.	Application/testing team
A05	Document the prototype's data sources and limitations.	Documentation team


Attendance record
Member	Attendance	Punctuality
Nguyen Gia Ngan	Present	On time
Nguyen Ngoc Anh Thu	Present	On time
Chau Hoang Tuan	Present	On time
Huynh Lam Nguyen	Present	On time
Le Nguyen Ba Nguyen	Present	On time
Nguyen Tan Dat	Present	On time


Attendance summary: Present: 6/6 · On time: 6/6 · Late: 0 · Absent: 0 · Attendance rate: 100%.
Meeting 03 — Project Integration and Final Assessment Review
Meeting information	Details
Purpose	Combine the website and application deliverables, review the complete project and prepare the final assessment submission.
Date	30 November 2026 (provisional correction)
Meeting status	Completed


Meeting agenda and discussion summary
1. Review the final website and monitoring application together and check consistency of project objectives, terminology and visual identity.
2. Check that website links and application access work, and verify the end-to-end monitoring demonstration.
3. Review testing evidence, references, appendices, documented limitations and the assessment rubric.
4. Evaluate remaining technical issues, missing content and inconsistencies; prioritise final corrections.
5. Review the presentation narrative, demonstration sequence and backup Q&A responsibilities.
6. Confirm submission requirements, final deliverables and readiness for assessment.
Reconstructed meeting outcomes
- A coherent final project consisting of an informational website and a complementary monitoring application.
- A consolidated final-review checklist covering functionality, evidence, content, presentation and submission.
- Assigned ownership of outstanding issues and final corrections.
- A shared understanding of the project's contribution, prototype limitations and final assessment requirements.
Follow-up action items
ID	Action	Suggested responsible workstream
F01	Verify website/application links and deployment access.	Development team
F02	Run end-to-end application and responsive website tests.	Testing team
F03	Cross-check research, citations, appendices and assessment requirements.	Documentation team / all members
F04	Finalise presentation, demonstration and backup Q&A.	All members
F05	Confirm outstanding corrections and submission readiness.	Group leader / all members


Attendance record
Member	Attendance	Punctuality
Nguyen Gia Ngan	Present	On time
Nguyen Ngoc Anh Thu	Present	On time
Chau Hoang Tuan	Present	On time
Huynh Lam Nguyen	Present	On time
Le Nguyen Ba Nguyen	Present	On time
Nguyen Tan Dat	Present	On time


Attendance summary: Present: 6/6 · On time: 6/6 · Late: 0 · Absent: 0 · Attendance rate: 100%.
4. Pre-publication and implementation checklist
- [ ] Read the relevant repository resources before editing and reconcile the project details against them.
- [ ] Appendix A contains only the group charter; Appendix B contains all three meeting and attendance records.
- [ ] All six names, supplied signatures, ground rules and group leader are preserved accurately.
- [ ] The three dates are correctly displayed; flag the provisional correction of 31 November to 30 November 2026 and verify it against any available records.
- [ ] Each meeting is marked completed with six members present and on time, as instructed by the team.
- [ ] Verify reconstructed discussion summaries and action items where source material exists; retain a reconstruction label where not corroborated.
- [ ] Do not claim individual action items are completed unless supported by project evidence.
- [ ] Team members consent to publication of names and signature text if the site is publicly accessible; do not expose private contact details.
- [ ] Verify desktop/mobile layout, appendix navigation, anchor links and cross-references, including any renumbered appendices.
- [ ] Preserve all unrelated content and application functionality.
- [ ] Report the resources read, files changed, any missing information or conflicting evidence, date assumption, and validation performed.