Hanoi WaterWatch report redesign specification
Current visual system
The assessment is a hash-routed report with an animated 3D river map on Home, animated river headers on report pages, full-width reading bands and a content width of up to 1,240 px. Match the existing typography and tokens in src/styles/base.css. Use Oswald for headings, Source Serif 4 for reading, Public Sans for interface text and IBM Plex Mono for instrument readouts. The base palette uses deep river blue #0b2238, light reading ground #f2f5f8, lime #c8f169, coral #ff6b57 and teal #7fd6e8. Use the theme-aware text and line tokens for contrast.

The new layouts use open spacing, section rules and clear type hierarchy wherever the requested redesign removes cards. Chart categories, alert states and selected controls also need readable text or shape cues. Keep figures and assessment evidence near the content they support.
Homepage
Problem statements. Give the needs statement and the ideal-situation statement their own pull-quote block, with a large decorative quotation mark, a short accent rule and larger serif text. Keep Ideal situation as a distinct label and retain the inline emphasis in the needs statement. Mark decoration as hidden from assistive technology. Keep the statements presented as the team’s framing.

Cause and consequence. Use two equal desktop columns with a thin vertical rule down the middle. Make both headings visibly larger and bold. Align each cause with its matching consequence and use row spacing or horizontal rules to make the four pairings easy to scan. On small screens each pair reads Cause followed by Consequence, with both labels available.
Design
Design criteria. Figure 1 becomes one centered circular chart. Draw six sectors clockwise from the top, with external leader lines ending at their corresponding text. Include the criterion name, percentage, description, rationale and proposed target. Distribute callouts around the chart and route lines without crossings. On narrow screens, put a compact chart above a text key ordered to match the sectors.
Criterion	Weight	Existing colour
Timely	25%	#c8f169
Traceable	20%	#4a9fd8
Reliable	20%	#2f8f83
Clear for residents	15%	#f2a541
Durable	10%	#8ea6b8
Affordable	10%	#ff9b8a


Scores behind each total. Place the table under “See the scores behind each total,” spanning the report column so all six criteria fit. The table has three body rows and six score columns, plus a row-header stub for the options. Each score shows five stars, with filled stars for the points earned and outlined stars for the remainder. A cell with four filled stars reads “4 out of 5” to assistive technology. Keep the existing score reasons accessible by keyboard and touch, for example in concise cell text. At narrow widths, keep the 3 × 6 relationship in a labelled, horizontally scrollable table.
Option	Timely	Traceable	Reliable	Clear for residents	Durable	Affordable
A · Sensor stations	5	5	4	4	3	3
B · Test kits and app	2	2	2	4	5	4
C · Manual sampling	1	3	5	2	4	2


Keep Figure 3’s bars as the weighted summary. The table shows the raw ratings behind those bars.
Solution
Section	Layout and behavior
Detailed Design	Keep the five steps and Figure 4 on the dark river band. As the flow enters view, illuminate the border around each step’s icon in sequence. Use the existing lime accent, keep all descriptions visible and let reduced motion show a static flow. The effect is an explanation of the process.
Inside a station	Match the left model viewport to the full right column at desktop widths. Let the model fill its wrapper without distorting it, and use a bounded aspect ratio when stacked. Put Play tour beside the numbered parts and switch the control to Pause tour during playback. Start on demand, move through parts 1–5 once, stop on the final part and offer replay. Manual selection stops playback and selects the requested part. Keep the active marker, model camera and description in sync.
Alert Rules	Put the rule introduction and Table 2 heading on the left and the pH, dissolved oxygen, turbidity and temperature metrics on the right, two per row. Each metric has a distinct two-tone fill-and-outline icon, label, live value, threshold and explanation. Use open spacing with no surrounding card frame. Keep recognizable text or styling for a breached metric. Stack the columns as needed and keep the simulator below.
Prototyping	Show one open slide at a time, with a single image, caption, editorial text and relevant links. Use Previous/Next controls and “P1 of 3” style position feedback or a prototype label. Keep swipe optional and provide working buttons and keyboard controls. Keep rotation manual, and reveal the appropriate slide if a figure deep link points to it.
FAQ	Place FAQ immediately after Testing as the final Solution section. Use a simple vertical list of expandable question headings. Reuse the existing answers about false alarms, access to readings without an account, alerts for older residents, and theft or floods. Link from Solution navigation to #solution-faq.


Prototype images. Use a screenshot of the browser simulator for P1 and a screenshot of the actual 3D embed for P3. Neither screenshot is currently in public/img/. Use public/img/app-v2.jpg for P2, retaining Figure 9 and its simulated-data/historical screenshot caption. Figure 8’s credited AI-assisted concept belongs with its Appendix F evidence if it moves out of the carousel. Keep its caption and attribution with the image and check links to both figures. Remove the version-change summaries from the carousel.
Implementation
Rollout plan. Use a continuous horizontal line with four nodes and the existing dates, headings and notes. Read left to right from Before launch / Survey and prepare through Weeks 1–2 / Baseline and test, Months 1–4 / Operate, and Month 4 / Decide. At mobile widths the same order runs down a vertical line.

Operation. Lay out the Department of Agriculture and Environment, system operator, accredited laboratory, and wards and residents as four open columns on desktop. Place a visually related icon above each role heading and its responsibilities below. Show the maintenance figures and supporting note as open content beneath the roles. Use readable columns or a single stack at smaller widths.

Cost analysis. Put the three headline numbers in a desktop row. Each item reads heading, large value, then a short description.
Headline	Value	Supporting description
Core equipment	13,933,146 VND	Listed core components for one station.
Spare pH kit	1,683,506 VND	One shared spare included in setup.
Four-month total	54,727,247 VND	Planning budget for one station, including a fixed 10,000,000 VND reserve.


Keep Table 4’s Item, VND, How calculated and Type columns with roomier rows and right-aligned values. Render CAPEX, OPEX and Reserve as text tags with restrained colour. Give the total row a stronger top rule, a light theme-aware tint and bold value. Below the table, show Who pays? and After the pilot in two open columns with a narrow-screen stack. Use a decorative ₫ marker for each funding bullet and keep the proposed payer, households’ zero payment, month-four decision and funding alternatives clear.

Risks and community reaction. Use an illustrative exchange between User and Admin. Align the speaker bubbles on opposite sides and distinguish speakers by text labels and bubble framing. Each concern keeps its likelihood and impact and each reply keeps the corresponding response and source. Give replies a short typing cue as their exchange enters view, then show the full text. Keep the transcript in reading order and use a static display with reduced motion.

Life cycle. Use a horizontal selector in place of the wheel-and-cards arrangement. Order the stages Materials, Assembly, Transport, Installation, Use and End of life. Keep the controls on one line and underline the selected stage. At narrow widths, scroll the selector locally so the full labels remain usable. Below it, present Impact, Stakeholders and Response as three labelled rows, with optional horizontal rules between them. Keep Figure 10’s caption associated with the selector and details.

Recommendations. Display the six recommendations as a three-column, two-row grid on desktop, with two columns or one column as width decreases. Give each section a single top rule, heading and explanation. Use the current recommendation order and remove the numbered card framing.