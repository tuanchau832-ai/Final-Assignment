import { LIFE } from '../content/data';

function initLifeCycle() {
  const tabList = document.getElementById('stageBtns');
  const details = document.getElementById('stage');
  if (!tabList || !details) return;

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

    tab.addEventListener('click', () => selectStage(index));
    tabs.push(tab);
    panels.push(panel);
  });

  function selectStage(index: number) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
  }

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

  selectStage(0);
  tabList.replaceChildren(...tabs);
  details.replaceChildren(...panels);
}

function initRiskTyping() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('has-typed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.35 });

  document.querySelectorAll('#implementation-risks .risk-reply').forEach((reply) => observer.observe(reply));
}

export function initImplementationRedesign(): void {
  initLifeCycle();
  initRiskTyping();
}
