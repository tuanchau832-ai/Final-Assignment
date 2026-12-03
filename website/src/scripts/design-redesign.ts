import { CRIT, OPTS } from '../content/data';

const svgNamespace = 'http://www.w3.org/2000/svg';
const chartCenter = 120;
const chartRadius = 116;

function svgNode<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string | number>) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

function textNode<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, className?: string) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function chartPoint(angle: number, radius: number) {
  return `${chartCenter + Math.cos(angle) * radius} ${chartCenter + Math.sin(angle) * radius}`;
}

function renderCriteria(layout: HTMLElement) {
  const chart = layout.querySelector<SVGSVGElement>('.criteria-chart');
  const key = layout.querySelector<HTMLOListElement>('.criteria-key');
  const leaders = layout.querySelector<SVGSVGElement>('.criteria-leaders');
  if (!chart || !key || !leaders) return;

  let startAngle = -Math.PI / 2;
  const segments = CRIT.map((criterion, index) => {
    const sweep = 2 * Math.PI * criterion.w / 100;
    const endAngle = startAngle + sweep;
    const midAngle = (startAngle + endAngle) / 2;
    const sector = svgNode('path', {
      d: `M ${chartCenter} ${chartCenter} L ${chartPoint(startAngle, chartRadius)} A ${chartRadius} ${chartRadius} 0 ${sweep > Math.PI ? 1 : 0} 1 ${chartPoint(endAngle, chartRadius)} Z`,
      fill: criterion.c,
    });
    const label = svgNode('text', {
      x: chartCenter + Math.cos(midAngle) * chartRadius * .7,
      y: chartCenter + Math.sin(midAngle) * chartRadius * .7,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
    });
    const x = chartCenter + Math.cos(midAngle) * chartRadius * .7;
    const num = svgNode('tspan', { x, dy: '-.55em', class: 'sector-num', 'data-nocount': '' });
    num.textContent = String(index + 1);
    const weight = svgNode('tspan', { x, dy: '1.35em', class: 'sector-weight' });
    weight.textContent = `${criterion.w}%`;
    label.append(num, weight);
    // the reveal runs clockwise from the top: sector n, its label and key entry n appear together
    const g = svgNode('g', { class: 'sector', style: `--i:${index}` });
    g.append(sector, label);
    chart.append(g);
    startAngle = endAngle;

    const item = document.createElement('li');
    const heading = document.createElement('h3');
    const marker = document.createElement('span');
    marker.className = 'criterion-marker';
    marker.style.backgroundColor = criterion.c;
    marker.setAttribute('aria-hidden', 'true'); // the ordered list already announces the number
    marker.dataset.n = String(index + 1);
    heading.append(marker, textNode('span', criterion.k), textNode('span', `${criterion.w}%`, 'criterion-weight'));
    const why = document.createElement('p');
    why.append(textNode('b', 'Why:'), ` ${criterion.why}`);
    const target = document.createElement('p');
    target.append(textNode('b', 'Target:'), ` ${criterion.t}`);
    item.append(heading, textNode('p', criterion.d), why, target);
    item.style.setProperty('--i', String(index));
    key.append(item);

    const leader = svgNode('path', {});
    leaders.append(leader);
    return { midAngle, marker, leader };
  });

  // start the clockwise sequence once the chart is on screen; play it once
  layout.classList.add('seq');
  const start = () => layout.classList.add('seq-on');
  if (!('IntersectionObserver' in window)) start();
  else new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { threshold: .35 }).observe(chart);

  const updateLeaders = () => {
    if (getComputedStyle(leaders).display === 'none') return;
    const frame = layout.getBoundingClientRect();
    const pie = chart.getBoundingClientRect();
    if (!frame.width || !pie.width) return;

    leaders.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
    const centerX = pie.left - frame.left + pie.width / 2;
    const centerY = pie.top - frame.top + pie.height / 2;
    const radius = pie.width * chartRadius / (chartCenter * 2);

    segments.forEach(({ midAngle, marker, leader }, index) => {
      const markerRect = marker.getBoundingClientRect();
      const x = markerRect.left - frame.left + markerRect.width / 2;
      const y = markerRect.top - frame.top + markerRect.height / 2;
      const left = x < centerX;
      const rayX = Math.cos(midAngle);
      const rayY = Math.sin(midAngle);
      // Reliable's sector exits down-left. Continue below the circle before going right.
      const elbowRadius = index === 2 ? (pie.height / 2 + 9) / rayY : radius + 11;
      const elbowY = centerY + rayY * elbowRadius;
      const railX = (left ? pie.left - 8 : pie.right + 8) - frame.left;
      const endX = x + (left ? 10 : -10);
      leader.setAttribute('d', `M ${centerX + rayX * radius} ${centerY + rayY * radius} L ${centerX + rayX * elbowRadius} ${elbowY} H ${railX} L ${endX} ${y} H ${x}`);
    });
  };

  const sizeObserver = new ResizeObserver(updateLeaders);
  sizeObserver.observe(layout);
  sizeObserver.observe(chart);
  for (const item of key.children) sizeObserver.observe(item);
  updateLeaders();
}

function renderScores(table: HTMLTableElement) {
  const columns = table.tHead?.rows[0];
  const body = table.tBodies[0];
  if (!columns || !body) return;

  for (const criterion of CRIT) {
    const header = textNode('th', criterion.k);
    header.scope = 'col';
    columns.append(header);
  }

  for (const option of OPTS) {
    const row = body.insertRow();
    const header = textNode('th', option.k);
    header.scope = 'row';
    row.append(header);
    option.s.forEach((score, index) => {
      const cell = row.insertCell();
      const stars = document.createElement('span');
      stars.className = 'score-stars';
      stars.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i++) {
        const star = svgNode('svg', { viewBox: '0 0 24 24', class: i < score ? 'earned' : 'unearned' });
        star.append(svgNode('path', { d: 'm12 2.5 2.93 5.94 6.55.95-4.74 4.62 1.12 6.52L12 17.45l-5.86 3.08 1.12-6.52-4.74-4.62 6.55-.95Z' }));
        stars.append(star);
      }
      cell.append(stars, textNode('b', `${score} out of 5`, 'score-value'), textNode('p', option.r[index]));
    });
  }
}

export function initDesignRedesign(): void {
  const layout = document.querySelector<HTMLElement>('#critGrid .criteria-layout');
  const scores = document.querySelector<HTMLTableElement>('#design-scores');
  if (layout) renderCriteria(layout);
  if (scores) renderScores(scores);
}
