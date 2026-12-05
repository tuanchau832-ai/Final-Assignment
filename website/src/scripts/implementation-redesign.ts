import { LIFE } from '../content/data';
import { pilotBudget } from '../content/four-month-budget';

function initBudgetChart() {
  const chart = document.querySelector('#planning-summary');
  if (!chart) return;

  const { setup, setupTotal, visitsTotal, servicesTotal, suppliesTotal, advertising, contingency, total } = pilotBudget;
  const setupAmount = (item: typeof setup[number]['item']) => setup.find(line => line.item === item)!.amount;
  const core = setupAmount('Q190 core equipment');
  const starter = setupAmount('One optional shared pH kit, included in this scenario') + setupAmount('Initial shared buffer and KCl stock');
  const enclosure = setupAmount('Protective tempered-glass enclosure');
  const amounts = new Map([
    ['capex', setupTotal],
    ['opex', visitsTotal + servicesTotal + suppliesTotal],
    ['outreach', advertising],
    ['reserve', contingency],
    ['core', core],
    ['starter', starter],
    ['enclosure', enclosure],
    ['otherSetup', setupTotal - core - starter - enclosure],
    ['visits', visitsTotal],
    ['services', servicesTotal],
    ['supplies', suppliesTotal],
  ]);
  const amountFormat = new Intl.NumberFormat('en-US');
  const shareFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
  for (const label of chart.querySelectorAll<HTMLElement>('[data-budget-value]')) {
    const amount = amounts.get(label.dataset.budgetValue!);
    if (amount !== undefined) label.textContent = `₫${amountFormat.format(amount)}`;
  }

  const segments = [...chart.querySelectorAll<HTMLElement>('[data-budget-segment]')];
  const controls = [...chart.querySelectorAll<HTMLButtonElement>('[data-budget-control]')];
  const details = [...chart.querySelectorAll<HTMLElement>('[data-budget-detail]')];
  const items = [...chart.querySelectorAll<HTMLElement>('[data-budget-part]')];
  const tick = 10_000_000;
  const highest = Math.max(...segments.map(segment => amounts.get(segment.dataset.budgetSegment!)!));
  const ceiling = Math.ceil(highest / tick) * tick;
  chart.querySelector<HTMLElement>('.budget-columns')?.style.setProperty('--budget-grid-step', `${100 * tick / ceiling}%`);
  const axis = chart.querySelector('.budget-axis');
  for (let value = ceiling; value >= 0; value -= tick) {
    const label = document.createElement('span');
    label.textContent = value ? `${value / 1_000_000}M` : '0';
    axis?.append(label);
  }
  let selected = 'capex';
  let selectedPart: string | undefined;

  function show(kind: string, part?: string) {
    for (const segment of segments) segment.classList.toggle('is-active', segment.dataset.budgetSegment === kind);
    for (const control of controls) control.classList.toggle('is-active', control.dataset.budgetControl === kind);
    for (const detail of details) detail.hidden = detail.dataset.budgetDetail !== kind;
    for (const item of items) item.classList.toggle('is-active', item.dataset.budgetPart === part);
  }

  function select(kind: string, part?: string) {
    selected = kind;
    selectedPart = part;
    for (const control of controls) control.setAttribute('aria-pressed', String(control.dataset.budgetControl === kind));
    show(kind, part);
  }

  const restoreSelection = () => show(selected, selectedPart);
  const itemAt = (event: Event) => (event.target as HTMLElement).dataset.budgetSlice;
  for (const segment of segments) {
    const kind = segment.dataset.budgetSegment!;
    const amount = amounts.get(kind)!;
    segment.style.setProperty('--budget-height', `${100 * amount / ceiling}%`);
    const label = segment.querySelector('[data-budget-column-label]');
    if (label) label.textContent = `₫${(amount / 1_000_000).toFixed(1)}M`;
    const stack = segment.querySelector('.budget-stack');
    const detail = details.find(panel => panel.dataset.budgetDetail === kind);
    for (const item of detail?.querySelectorAll<HTMLElement>('[data-budget-part]') ?? []) {
      const part = item.dataset.budgetPart!;
      const slice = document.createElement('span');
      slice.className = 'budget-slice';
      slice.dataset.budgetSlice = part;
      slice.style.flexGrow = String(amounts.get(part));
      slice.title = item.querySelector('dt')?.textContent?.trim() ?? '';
      stack?.append(slice);
    }
    segment.addEventListener('pointerover', event => { if (event.pointerType !== 'touch') show(kind, itemAt(event)); });
    segment.addEventListener('pointerleave', restoreSelection);
    segment.addEventListener('click', event => select(kind, itemAt(event)));
  }
  for (const control of controls) {
    const kind = control.dataset.budgetControl!;
    const share = control.querySelector('[data-budget-share]');
    if (share) share.textContent = shareFormat.format(amounts.get(kind)! / total);
    control.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(kind); });
    control.addEventListener('pointerleave', () => control.matches(':focus-visible') ? show(kind) : restoreSelection());
    control.addEventListener('focus', () => show(kind));
    control.addEventListener('blur', restoreSelection);
    control.addEventListener('click', () => select(kind));
  }
  select(selected);
}

function createLifeSegment(index: number, label: string, panelId: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'life-segment';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', panelId);

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const radius = 37;
  const fullTurn = 2 * Math.PI;
  const span = fullTurn / LIFE.length;
  const centerAngle = -Math.PI / 2 + index * span;
  const halfArc = (span - fullTurn / 45) / 2;
  const point = (angle: number) => `${50 + radius * Math.cos(angle)} ${50 + radius * Math.sin(angle)}`;
  const arc = document.createElementNS(svgNS, 'path');
  arc.setAttribute('d', `M ${point(centerAngle - halfArc)} A ${radius} ${radius} 0 0 1 ${point(centerAngle + halfArc)}`);

  const outline = arc.cloneNode() as SVGPathElement;
  outline.setAttribute('class', 'life-segment-outline');
  arc.setAttribute('class', 'life-segment-arc');
  svg.append(outline, arc);
  button.append(svg);
  return button;
}

function initLifeCycle() {
  const chart = document.querySelector('.life-chart');
  const tabList = document.getElementById('stageBtns');
  const details = document.getElementById('stage');
  if (!chart || !tabList || !details) return;

  const segments: HTMLButtonElement[] = [];
  const tabs: HTMLButtonElement[] = [];
  const panels: HTMLElement[] = [];

  LIFE.forEach(({ k, imp, who, act }, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `life-tab-${index}`;
    tab.textContent = k;
    tab.setAttribute('role', 'tab');

    const panel = document.createElement('div');
    panel.id = `life-panel-${index}`;
    panel.tabIndex = 0;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.setAttribute('aria-controls', panel.id);

    const list = document.createElement('dl');
    for (const [label, text] of [['Impact', imp], ['Stakeholders', who], ['Response', act]]) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = text;
      row.append(term, description);
      list.append(row);
    }
    panel.append(list);

    const segment = createLifeSegment(index, k, panel.id);
    segment.addEventListener('click', () => selectStage(index));
    tab.addEventListener('click', () => selectStage(index));
    segments.push(segment);
    tabs.push(tab);
    panels.push(panel);
  });

  function selectStage(index: number) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      segments[position].setAttribute('aria-pressed', String(selected));
      panels[position].hidden = !selected;
    });
    current.textContent = `Stage ${index + 1} of ${tabs.length} · ${LIFE[index].k}`;
    // keep the chosen tab inside the single scrollable row (never scrolls the page)
    const tab = tabs[index], row = tabList!;
    if (tab.offsetLeft < row.scrollLeft || tab.offsetLeft + tab.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    }
  }

  // edge cues appear only while there are more stages in that direction
  const scroller = document.createElement('div');
  scroller.className = 'life-scroller';
  tabList.replaceWith(scroller);
  scroller.append(tabList);
  const current = document.createElement('p');
  current.className = 'life-current';
  current.setAttribute('aria-live', 'polite');
  current.dataset.nocount = '';
  details.before(current);
  const cues = () => {
    const max = tabList.scrollWidth - tabList.clientWidth;
    scroller.classList.toggle('more-left', tabList.scrollLeft > 4);
    scroller.classList.toggle('more-right', tabList.scrollLeft < max - 4);
  };
  tabList.addEventListener('scroll', cues, { passive: true });
  new ResizeObserver(cues).observe(tabList);

  tabList.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const current = tabs.indexOf(event.target);
    if (current === -1) return;

    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (current + 1) % tabs.length; break;
      case 'ArrowLeft': next = (current + tabs.length - 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }

    event.preventDefault();
    selectStage(next);
    tabs[next].focus();
  });

  chart.replaceChildren(...segments);
  tabList.replaceChildren(...tabs);
  details.replaceChildren(...panels);
  selectStage(0);
  cues();
}

export function initImplementationRedesign(): void {
  initLifeCycle();
  initBudgetChart();
}
