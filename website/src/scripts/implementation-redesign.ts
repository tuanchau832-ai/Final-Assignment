import { LIFE } from '../content/data';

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

function initRiskReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const reveal = (bubble: Element) => {
    bubble.classList.remove('risk-pending');
    observer.unobserve(bubble);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { threshold: 0.12 });

  document.querySelectorAll('#implementation-risks .risk-bubble').forEach((bubble) => {
    bubble.addEventListener('focusin', () => reveal(bubble), { once: true });
    bubble.classList.add('risk-pending');
    observer.observe(bubble);
  });
}

export function initImplementationRedesign(): void {
  initLifeCycle();
  initRiskReveal();
}
