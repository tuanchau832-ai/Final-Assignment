Hanoi WaterWatch report redesign tasks
Read [agents.md](agents.md) for codebase conventions and [design.md](design.md) for layouts and interaction details. Check items off as each redesign is implemented and verified.

## Approved accessibility and evidence follow-up

Implement the audit recommendations below in the existing website. The original redesign and verification record above remain the baseline. Keep the simulator's three-reading alert and recovery rules, existing figures, sources, scores, budget, and pilot caveats.

- [x] A1 · Home hero (new) — Lead with the wastewater early-warning purpose and show a mobile-visible simulation/pilot disclosure before the CTAs. Retain the full river breakdown in the summary. Use the approved desktop and mobile copy sizes.
- [x] A2 · Home evidence links (new) — Add a compact, labelled list of direct links to the problem, design selection, prototype testing, and four-month pilot budget near the summary heading. Preserve the pull quotes and cause/consequence pairs.
- [x] A3 · Figure 3 destination (D2 follow-through) — Group the weighted bars and caption in one figure. Land below both sticky bars with 12 px of clearance. Focus the comparison heading on keyboard activation, while preserving direct hashes and browser history.
- [x] A4 · Design criteria and score navigation (D1–D2 follow-through) — Match sectors and legend entries with numbers 1–6. Below 480 px use a 112 px Option stub, a visible scrolling hint, and 15 px / 1.45 rationale text. Preserve all weights, scores, and accessible labels.
- [x] A5 · Station and simulator controls (S3–S4 follow-through) — Put mobile tour controls and a visible part number/name beside the viewport. Give simulator presets and labelled numeric fields 44 px minimum targets and 16 px mobile input text. Preserve keyboard input, model/list synchronization, and the live phone demo.
- [x] A6 · Demo state clarity (new) — Add the slide name to the carousel position, retain native FAQ disclosure, and use dark text on the embedded coral alert badge.
- [x] A7 · Pilot cost order and evidence (I3 follow-through) — Lead the mobile cost section with the four-month total and scope, then link to Appendix E. Keep the desktop KPI row and calculation table. Add a visible table scroll cue.
- [x] A8 · Life-cycle feedback (I5 follow-through) — Keep the single scrollable stage row and underline. Add a scroll-edge cue that clears at the end and a visible stage number/name above the detail rows.
- [x] A9 · Team contribution links (new) — Use compact 112 px mobile portraits or initials beside the name and role. Give each contribution its own stable anchor and a named link. Keep the draft notice.
- [x] A10 · References and citations (new) — Add a persistent search label and apply the approved reading widths, type sizes, and mobile indent. Point report citations to their reference entries, with a separate Open source action for the full URL.
- [x] A11 · Appendix evidence (new) — Add shortcuts for decisions, tests/CSV, costs/Word, and AI evidence. Move key downloads to the top of their panels. Keep the Appendix E ledger scrollable with its Item column pinned.
- [x] A12 · Shared navigation and evidence headers (new) — At narrow widths show the current section and a Sections disclosure with keyboard focus return. Improve focus contrast on light surfaces and shorten the References and Appendices headers.
- [x] Follow-up verification — Run the production build and verify all seven routes, direct links and keyboard focus, distinct contribution/citation targets, scrolling at 320 and 390 px, desktop at 1440 px, light/dark themes, reduced motion, and representative simulator/phone/station interactions. Account for the recorded baseline simulator assertion. Verified 3 December at 320, 390, 1366 (dark) and 1440 px with reduced motion; tests/check-embedded-simulator.mjs now passes all 13 scenarios, so the recorded baseline failure no longer occurs. The 40-run P1 script was not rerun.
