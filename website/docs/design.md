Hanoi WaterWatch website follow-up design
Use the current report typography and theme tokens. Full width in this specification means the width of the section’s inner .wrap. Keep assessment figures, citations and numerical evidence in their current context.
Shared section bar
Centre the desktop link group within the sticky bar. For the active section link, use bold text, the theme-aware green text token such as --lime-ink, and a faint text glow. Clear the active pill fill, inset stroke and box shadow. Keep the sticky bar surface so links stay readable over page content. Focused links retain a clear focus indicator. Centre a fitting row, and make an overflowing row start at a reachable edge. Apply the same active-link treatment in the mobile section menu.
Home
Section	Desktop layout	Narrow-screen behavior
Why it matters	Four equal columns in the existing order Treatment, Economy, Budget, Downstream. Each reads top to bottom with a larger heading, prominent statistic, description and citation. Remove the donut, bar, river and wave graphics. Align the groups so the headings and values read across the row.	Move to two columns and then one. Allow longer values and headings to wrap where needed.
Background	Three columns. Put Rivers as open drains and the existing introduction in the first, 13 of 15 in the second, and Zn / Cr in the third. Keep the evidence descriptions and citations with their values.	Stack the introduction, basin evidence and metals evidence in that order.
Problems	Show the team’s main problem statement as a single full-width pull quote. Keep the decorative quotation marks in the flow of the text so the sentence reads continuously. Place the Ideal situation label and statement together in a full-width block immediately below, followed by Cause and Consequence.	Keep both blocks full width and let the quote wrap normally.


Design
Criteria
Retain the large centred pie and six callouts in Figure 1. Keep the existing sector numbers and colours. Replace each numbered callout marker with a plain colour dot. Remove visible percentages from the pie and the callout headings. The six sectors still use the existing proportional weights, and the weighted decision matrix still exposes the weights. Keep the criteria titles, descriptions, rationales and targets.

Shift the elbows or guide rails for the lines from sectors 1, 2 and 3 slightly left. The sectors and dots stay anchored. Tune the offsets against the rendered desktop layout so the lines stay clear of the labels, circle and neighbouring lines. Keep the small-screen chart-and-key layout.
Design selection
Centre the headings, row labels, rationale and star groups in the 3 × 6 rating table. Each group shows five stars with filled stars in soft yellow and the remaining stars outlined. Use a contrast-safe outline or theme-specific yellow so the stars stay legible on both themes. Show the rating visually through the five stars. Keep text such as “4 out of 5” accessible to screen readers. Keep the weighted bar chart and its totals above the rating table.
Solution
Detailed Design and station tour
Give each of the five step icons a slow lime border glow in sequence. Use a soft fade in and out so the sequence has a clear direction. A roughly 9–10-second cycle is a starting point. Repeat while the flow is visible, and pause rendering the effect when leaving the section or switching routes. With reduced motion, show a steady border.

Overlay a compact Play/Pause button inside the bottom-right corner of the interactive 3D frame. Use a triangle while stopped and pause bars while playing. Give the icon enough contrast over changing model colours and maintain a touch-friendly target. The accessible name reflects Play, Pause or Replay as appropriate. Remove the tour status line. The numbered list and model marker show the current part, and manual part selection remains available.
Testing
Replace the four test cards with open rows. Use a thin divider between scenarios. Set the scenario name and expected behavior in the left column. Use this order in the right column:
1. The existing observed result aligned left, with 10/10 passed aligned right.
2. A slim, fully rounded horizontal bar below, filled green to reflect all ten runs passing.
The bar shows pass count. Keep the actual observations, including 5.3–5.5 s for the discharge alert and 13.9–16 s for recovery, in the result text. On phones, stack the result area below the scenario. If its text and count cannot fit side by side, let the result line wrap while the count remains legible.

Follow the results with two open sections for Feedback and changes and Limitation. Use a simple top rule and distinct headings. A two-column layout can sit below the results on desktop, with a vertical stack on mobile. Keep their existing body text, lists and evidence.
Implementation
Operation, costs and journey
- Operation. Centre each of the four role columns, including its icon, heading and responsibility. Centre the Maintenance and repair heading, stat group and note below. Give 2, 2 weeks and 48 h larger type and a theme accent. Keep the maintenance copy and citation readable.
- Cost analysis. Remove the narrow prose-width cap from the paragraphs at the start of Cost analysis and under Four-month pilot budget. Align them to the same inner edges as the surrounding section content. Keep the cost summary and table hierarchy.
- Journey map. Remove the narrow lede cap from the scenario description so it shares the journey map’s inner width. Keep the existing caption and illustrative framing.
Risks and community reaction
Present the six sample exchanges as one chat transcript. User messages sit left and Admin messages sit right, repeating left → right → left down the page. Use compact bubbles with soft theme-aware fills, modest corner rounding and text speaker labels. Keep gaps within an exchange smaller than gaps between exchanges. Preserve likelihood and impact with the concern and citations with the response.

Reveal messages as they enter view using a short fade and slight lift, then keep them visible. Remove the typing-only cue so both speakers get the same scroll treatment. Keep reading order, show focusable content immediately on keyboard focus, and present the complete transcript with reduced motion. Maintain enough side inset on mobile to distinguish speakers while allowing wide message text.
Life cycle
Place a circular chart of six equal-length ring segments to the left. Keep the centre empty. The segments represent stages in sequence, with no quantitative scale implied. Arrange them clockwise from Materials through Assembly, Transport, Installation, Use and End of life. Emphasize the active segment with a stronger fill or outline while keeping the other segments readable.

### Implementation

- Below 720 px, lead Cost analysis with 64,727,247 VND at 32 px / 1.1, “One station · four months · includes the fixed reserve”, and an “Open Appendix E ledger” link before supporting prose and component costs. Keep the desktop row, Table 4, and its calculation columns. Put a visible horizontal-scroll hint before the table at narrow widths.
- Keep the single-row life-cycle selector and active underline. On narrow screens, show edge cues only while more options are available in that direction. Above the detail rows, print “Stage n of 6 · Name”. Preserve keyboard navigation with arrows, Home and End.

### Team, References, and Appendices

- On mobile, use 112 px portraits or initials tiles beside each member's name and role. Link each member to a unique declaration entry as “View [name]’s contribution”. Display the draft status above those records.
- References has a persistent “Search sources” label. Set bibliography type to 17 px / 1.6 and a 70ch measure on desktop, and 16 px / 1.6 with a 16 px hanging indent on mobile. A report citation jumps to the matching internal reference. Preserve the full APA text and URL, and provide a clearly named “Open source” action where an external URL exists.
- Add “Evidence quick links” above the Appendix accordions for decision notes (B), prototype results and CSV (D), cost ledger and Word file (E), and AI evidence (F). Put key downloads near the start of D and E. Keep Appendix E’s Item column pinned in its own scroll region. Keep existing appendix hashes working, and give the ledger a direct route-prefixed hash.

### Shared navigation

- Below 720 px, show the active section next to a “Sections” disclosure in the sticky section bar. Keyboard users can open it, enter its links, close it with Escape, and return focus to its control. Choose a section without trapping focus. Wide layouts retain the existing labelled links.
- Use #17606f for focus on light reading backgrounds, and bright teal for dark ones. Retain visible press, selected, and disabled states without changing the demo’s logic.
- Use compact evidence headers for References and Appendices, with headings sized 44 px / 1.1 on desktop and 36 px / 1.1 on mobile. Preserve the report's typefaces and visual identity.
