Hanoi WaterWatch website agent guide
Scope and handoff
Work from the website/ directory of the final-assessment repository. This is the public Hanoi WaterWatch report website. Read [task.md](task.md) for acceptance criteria and [design.md](design.md) for the interface specification. Use the source files as the reference for report text, evidence and current behavior.

The report presents three software demo entries and proposes a separate four-month physical pilot at one Tô Lịch outfall. Preserve that distinction and the existing caveats about simulated data, pilot approval and funding.
Where to work
Area	Source and responsibility
Entry and page assembly	src/main.tsx loads CSS and mounts src/App.tsx. src/content/index.ts imports the header, seven page articles and footer as raw HTML.
Report pages	src/content/pages/{home,design,solution,implementation,team,references,appendices}.html. Use the first four for this redesign. Change related navigation, captions or evidence links where needed.
Shared layout	src/content/layout/header.html and footer.html. Retain the hash router and the existing report navigation.
Content and budget	src/content/data.ts provides CRIT, OPTS, LIFE, BUILD and PH_KIT. The active four-month summary is Table 4 in implementation.html, with supporting evidence in Appendix E and public/documents/. src/content/planning-budget.ts contains the earlier three-year scenario.
Interaction	src/scripts/site.ts renders data-driven sections and runs routing, reveals and the live demo. src/scripts/ux.ts handles the section bar, theme, citation links, figure links and image zoom.
Styling	src/styles/base.css defines tokens. Use sections.css, implementation.css, embeds.css and the relevant responsive rules. Read src/styles/index.css for import order and check ux.css for later overrides.
Embed and image assets	public/embed/simulator/Simulation.html, public/embed/station/ and public/img/. Preserve existing credits and simulated/concept labels when moving visuals.


Implementation rules
- Keep the existing React 19, TypeScript and Vite structure. Add behavior within the current DOM initialization, and check that both initSite() and initUx() complete on every route. Scope selectors and events to their sections. When replacing a generated element, update its render and listener together so a missing element cannot stop site initialization.
- Keep existing hash anchors and figure/table links working. Add #solution-faq after Testing. Verify src/scripts/ux.ts resolves caption links correctly when a target sits on an initially hidden prototype slide. Keep #solution-live, its return link and the report demo controls usable.
- Preserve the simulator as the source of truth. Keep #simFrame, #stationFrame, the station-state payload and the phone/live demo wiring. If the Alert Rules card classes change, update the .thr .card[data-k] selector and related hit styles together, and keep each metric’s data-k value and .live value element. Use the existing station-focus / station-part messages for the report’s station tour.
- Use semantic headings, tables, lists and controls. Give interactive controls visible focus and meaningful state. Provide keyboard access and reduced-motion behavior for the carousel, station tour, step highlights and chat typing. Check the light and dark themes and constrain any horizontal scroll to the relevant component.
- Work from a clean view of the current report sources. Keep edits in website/ and leave the separate HanoiWaterWatch/ application, firmware and deployment out of the redesign.
Verification
- Use Node 22.12+ and the existing npm setup. Run npm run dev and npm run build from website/ after implementation.
- Check the hash routes and direct section links, the existing demo plus simulator and phone sync, all new interactions, and visual reflow at desktop and narrow widths. Use the task checklist for exact regression checks.
- The pre-redesign baseline run of node tests/check-embedded-simulator.mjs reaches line 75 and fails with 3 !== 0 in “report above turbidity limit” after one normal reading. Recheck the assertion against the published latched recovery rule before treating this as a redesign regression. The browser scenario script tests/p1-four-scenarios.cjs requires Playwright.