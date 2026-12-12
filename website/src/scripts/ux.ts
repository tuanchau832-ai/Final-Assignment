/**
 * Reading and interaction helpers layered on top of site.ts: skip link, theme switch, section bar,
 * live demo status, reference search and figure zoom.
 * Everything here is created outside the counted report text, so the word count is unaffected.
 * Call initUx() once, after initSite().
 */

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html) node.innerHTML = html;
  return node;
}

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const activePage = () => $('.page.on');
const isLiveView = () => document.body.classList.contains('livedemo');

/* ---------- skip link (the router owns the hash, so move focus by hand) ---------- */
function initSkipLink() {
  $('#skip')?.addEventListener('click', e => {
    e.preventDefault();
    const page = activePage();
    const target = (page && $('.phead + section, .hero + section', page)) || $('#main');
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'instant' });
  });
}

/* ---------- light / dark switch ---------- */
function initTheme() {
  const btn = $<HTMLButtonElement>('#themeBtn');
  if (!btn) return;
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
  const paint = () => {
    const label = isDark() ? 'Switch to light theme' : 'Switch to dark theme';
    btn.dataset.mode = isDark() ? 'dark' : 'light';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode: keep for this visit only */ }
    paint();
  });
  system.addEventListener('change', paint);
  paint();
}

/* ---------- sticky "on this page" bar, built from each page's .subnav ---------- */
function initSectionBar() {
  const bar = el('nav', 'secbar');
  bar.setAttribute('aria-label', 'Sections of this page');
  const track = el('div', 'secbar-track');
  track.id = 'secbarTrack';
  // narrow screens: the current section's name beside a "Sections" disclosure (see followup.css)
  const compact = el('div', 'secbar-compact');
  const now = el('span', 'secbar-now');
  const toggle = el('button', 'secbar-toggle', 'Sections');
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', track.id);
  compact.append(now, toggle);
  bar.append(compact, track);
  document.body.append(bar);
  let builtFor: HTMLElement | null = null;
  let current = '';

  const setOpen = (open: boolean) => {
    bar.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  setOpen(false);
  toggle.addEventListener('click', e => {
    const open = !bar.classList.contains('open');
    setOpen(open);
    if (open && e.detail === 0) ($('a[aria-current]', track) || $('a', track))?.focus(); // keyboard: step into the list
  });
  bar.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !bar.classList.contains('open')) return;
    e.stopPropagation();
    setOpen(false);
    toggle.focus();
  });
  track.addEventListener('click', e => { if ((e.target as Element).closest('a')) setOpen(false); });
  // leaving the bar by Tab or by clicking elsewhere closes the list; focus is never trapped
  bar.addEventListener('focusout', e => { if (e.relatedTarget && !bar.contains(e.relatedTarget as Node)) setOpen(false); });
  document.addEventListener('click', e => { if (!bar.contains(e.target as Node)) setOpen(false); });

  return () => {
    const page = activePage();
    if (page !== builtFor) {
      builtFor = page;
      current = '';
      track.replaceChildren(...(page ? $$<HTMLAnchorElement>('.subnav a', page) : []).map(a => a.cloneNode(true)));
      track.scrollLeft = 0;
      now.textContent = (page && $('h1', page)?.textContent) || '';
      setOpen(false);
    }
    const links = $$<HTMLAnchorElement>('a', track);
    const head = page && $('.phead', page);
    const show = !!links.length && !!head && !isLiveView() && head.getBoundingClientRect().bottom <= 80;
    bar.classList.toggle('show', show);
    if (!show) { if (bar.classList.contains('open')) setOpen(false); return; }

    // the current section is the last one whose top has passed the bar
    let next = '';
    for (const a of links) {
      const section = document.getElementById(a.hash.slice(1));
      if (section && section.getBoundingClientRect().top <= 220) next = a.hash;
    }
    if (next === current) return;
    current = next;
    now.textContent = links.find(a => a.hash === next)?.textContent || (page && $('h1', page)?.textContent) || '';
    for (const a of links) {
      const on = a.hash === next;
      if (on) {
        a.setAttribute('aria-current', 'location');
        track.scrollTo({ left: a.offsetLeft - (track.clientWidth - a.offsetWidth) / 2, behavior: reduce() ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    }
  };
}

/* clicking a link to the section already in the address bar does not fire hashchange: scroll anyway */
function initSameHashLinks() {
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.id === 'skip' || a.hash !== location.hash || !a.hash.includes('-')) return;
    document.getElementById(a.hash.slice(1))?.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    showFigure(false);
  });
}

/* ---------- live demo: status readout and button states ---------- */
type Phase = 'normal' | 'checking' | 'alert' | 'clearing';
interface StationState { type: string; alert: number | boolean; cnt: number; streak?: number; okRun?: number; phase?: Phase; mode?: string }

/* The three steps of verification, as the reader sees them: suspect, confirm, clear. */
const STEP: Record<Phase, { cls: string; head: string; line: (n: number) => string }> = {
  normal: { cls: 'ok', head: 'Monitoring: water within limits', line: () => 'One reading every 2 seconds. 3 bad readings in a row confirm an alert.' },
  checking: { cls: 'warn', head: 'Checking a possible discharge', line: n => `${n} of 3 readings in a row outside limits. No alert yet.` },
  alert: { cls: 'bad', head: 'Alert raised and sent (simulated)', line: () => 'Residents keep seeing it until 3 readings in a row are clean.' },
  clearing: { cls: 'bad', head: 'Alert held: water recovering', line: n => `${n} of 3 clean readings in a row needed for the all clear.` },
};

function initStation() {
  const dots = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
  const status = el('div', 'status wait', `<span class="lamp" aria-hidden="true"></span><div><b role="status">Connecting to the station…</b><small>Waiting for the first reading</small></div>${dots}`);
  $('.ctrl .row')?.before(status);

  const all = () => $$<HTMLButtonElement>('#btnDischarge,#btnStop,#btnSpike,#btnReset,[data-proxy]');
  all().forEach(b => { b.disabled = true; });
  // a button is usable only when it makes sense: no second discharge while one runs, no spike during an event
  const setButtons = (d: StationState, phase: Phase) => {
    const spill = d.mode === 'spill';
    const allowed: Record<string, boolean> = { btnDischarge: !spill, btnStop: spill, btnSpike: !spill && phase === 'normal', btnReset: true };
    all().forEach(b => { const id = b.id || b.dataset.proxy || ''; b.disabled = !(allowed[id] ?? true); });
  };

  let last = '';
  addEventListener('message', e => {
    const frame = $<HTMLIFrameElement>('#simFrame');
    const d = e.data as StationState | null;
    if (!frame || e.source !== frame.contentWindow || d?.type !== 'station-state') return;
    const phase: Phase = d.phase && d.phase in STEP ? d.phase : d.alert ? 'alert' : d.cnt ? 'checking' : 'normal';
    const n = phase === 'clearing' ? d.okRun ?? 0 : Math.max(0, Math.min(3, d.streak ?? d.cnt));
    setButtons(d, phase);
    const key = `${phase}${n}`;
    if (key === last) return; // only touch the text when something changed, so screen readers are not flooded
    last = key;
    const step = STEP[phase];
    status.classList.remove('wait', 'ok', 'warn', 'bad');
    status.classList.add(step.cls);
    status.dataset.phase = phase;
    $('b', status)!.textContent = step.head;
    $('small', status)!.textContent = step.line(n);
    // the three dots count bad readings while checking, and clean readings while an alert is held
    $$('.dots i', status).forEach((dot, i) => {
      dot.className = phase === 'alert' ? 'on' : phase === 'clearing' ? (i < n ? 'clean' : 'on') : i < n ? 'on' : '';
    });
  });
}

/* ---------- references: clickable links and a filter ---------- */
function initReferences() {
  const list = $('#p-references .refs');
  if (!list) return;
  const items = $$('p', list);

  for (const p of items) {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    for (const node of nodes) {
      const parts = node.data.split(/(https?:\/\/\S*[^\s.,;)])/);
      if (parts.length < 2) continue;
      node.replaceWith(...parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const a = el('a');
        a.href = a.textContent = part;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return a;
      }));
    }
  }

  const tools = el('div', 'reftools', `<label for="refSearch">Search sources</label><input id="refSearch" type="search" placeholder="Author, year or title" autocomplete="off"><span role="status">${items.length} sources</span>`);
  const empty = el('p', 'refempty', 'No source matches that search.');
  empty.hidden = true;
  // ignore case and Vietnamese accents, so "dai doan" finds "Đại Đoàn"
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  const text = items.map(p => fold(p.textContent || ''));

  // what kind of source each entry is, read from the entry itself
  const kindOf = (t: string) =>
    /doi\.org|journal|transactions|conferences|vestnik|evaluation in industry/i.test(t) ? 'Research'
    : /^(government|ministry|prime minister|nguyet)/i.test(t) ? 'Government'
    : /^(báo|dai doan|viet nam news|vnexpress|văn anh|ngọc thành|sơn bình)/i.test(t) ? 'News'
    : /\[product|pricing|price|giá|retrieved/i.test(t) ? 'Products and prices'
    : 'Project and web';
  const kinds: string[] = items.map(p => kindOf((p.textContent || '').trim()));
  items.forEach((p, i) => { p.dataset.kind = kinds[i]; });
  const names = ['Research', 'Government', 'News', 'Products and prices', 'Project and web'].filter(k => kinds.includes(k));
  const chips = el('div', 'refkinds', ['All', ...names].map(k =>
    `<button type="button" data-k="${k}" aria-pressed="${k === 'All'}"><span>${k}</span><b>${k === 'All' ? items.length : kinds.filter(x => x === k).length}</b></button>`).join(''));
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filter by type of source');

  // a letter heading before each run of authors
  const groups: { head: HTMLElement; members: number[] }[] = [];
  let last = '';
  items.forEach((p, i) => {
    const letter = text[i].trim().charAt(0).toUpperCase();
    if (letter !== last) {
      const head = el('div', 'ref-letter', letter);
      head.setAttribute('role', 'heading');
      head.setAttribute('aria-level', '2');
      p.before(head);
      groups.push({ head, members: [] });
      last = letter;
    }
    groups[groups.length - 1].members.push(i);
  });
  const side = el('div', 'refside');
  side.append(tools, chips);
  list.prepend(side);
  list.append(empty);
  side.style.gridRow = `1 / span ${items.length + groups.length + 1}`;

  const input = $<HTMLInputElement>('input', tools)!;
  let kind = 'All';
  const apply = () => {
    const words = fold(input.value).split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((p, i) => { p.hidden = !(words.every(w => text[i].includes(w)) && (kind === 'All' || kinds[i] === kind)); if (!p.hidden) n++; });
    groups.forEach(g => { g.head.hidden = g.members.every(i => items[i].hidden); });
    $('span', tools)!.textContent = words.length || kind !== 'All' ? `${n} of ${items.length} sources` : `${items.length} sources`;
    empty.hidden = n > 0;
  };
  input.addEventListener('input', apply);
  $$<HTMLButtonElement>('button', chips).forEach(b => b.addEventListener('click', () => {
    kind = b.dataset.k!;
    $$('button', chips).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  // a link to one entry clears any filter that would hide it
  addEventListener('hashchange', () => {
    const entry = location.hash.startsWith('#references-entry-') ? document.getElementById(location.hash.slice(1)) : null;
    if (entry?.hidden) { input.value = ''; $<HTMLButtonElement>('button[data-k="All"]', chips)!.click(); }
  });
}

/* ---------- appendices: what is still missing, and open or close everything ---------- */
function initAppendices() {
  const wrap = $('#p-appendices .acc');
  if (!wrap) return;
  const all = $$<HTMLDetailsElement>(':scope > details', wrap);
  for (const d of all) {
    const status = d.dataset.appendixStatus ?? 'Recorded';
    $('summary', d)!.append(el('span', d.hasAttribute('data-appendix-pending') ? 'ap-state open' : 'ap-state', status));
  }
  const toggle = $<HTMLButtonElement>('#apToggle', wrap);
  if (!toggle) return;
  const label = () => { toggle.textContent = all.every(d => d.open) ? 'Close all' : 'Open all'; };
  toggle.addEventListener('click', () => { const open = !all.every(d => d.open); all.forEach(d => { d.open = open; }); });
  all.forEach(d => d.addEventListener('toggle', label));
}

/* ---------- links in the text: "(Figure 3)" to the figure, "(Nguyen, 2019)" to the source ---------- */
const SKIP = 'a, script, style, svg, code, textarea, input, button, caption, .refs, .log, .phone, .crumbs, .subnav, [data-xlabel]';
function textNodes(root: Element): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) out.push(walker.currentNode as Text);
  return out;
}
/* Replaces each regex match in a text node with what make() returns (a node, or null to leave it as text). */
function linkify(node: Text, re: RegExp, make: (m: RegExpExecArray) => Node | null) {
  const s = node.data, parts: (string | Node)[] = [];
  let at = 0, m: RegExpExecArray | null;
  re.lastIndex = 0;
  while ((m = re.exec(s))) {
    const made = make(m);
    if (!made) continue;
    parts.push(s.slice(at, m.index), made);
    at = m.index + m[0].length;
  }
  if (!parts.length) return;
  parts.push(s.slice(at));
  node.replaceWith(...parts.filter(p => p !== ''));
}

/* Figure and table captions get ids (#design-figure-3, #home-table-1), and every mention links to them. */
function initFigureLinks() {
  const found = new Map<string, HTMLElement>();
  for (const cap of $$('.page p, .page figcaption, .page caption')) {
    const label = cap.tagName === 'CAPTION' ? cap : cap.firstElementChild as HTMLElement | null;
    const m = label && (cap.tagName === 'CAPTION' ? /^(Figure|Table) (\d+)\./ : /^(Figure|Table) (\d+)\.$/).exec(label.textContent?.trim() || '');
    const page = cap.closest<HTMLElement>('.page')?.dataset.page;
    if (!m || !page || (label !== cap && !/^(B|STRONG)$/.test(label!.tagName))) continue;
    const id = `${page}-${m[1].toLowerCase()}-${m[2]}`;
    if (found.has(id)) continue;
    // a figure grouped with its caption (class xfig) is itself the target
    const host = cap.closest<HTMLElement>('figure.xfig');
    if (host?.id !== id) cap.id = id;
    if (label !== cap) label!.dataset.xlabel = '';
    found.set(`${m[1].toLowerCase()} ${m[2]}`, host?.id === id ? host : cap);
  }
  const re = /\b(Figures?|Tables?) (\d+)(?:\s?[–-]\s?(\d+))?/g;
  for (const page of $$('.page')) for (const node of textNodes(page)) {
    linkify(node, re, m => {
      const cap = found.get(`${m[1].replace(/s$/, '').toLowerCase()} ${m[2]}`);
      if (!cap) return null;
      const a = el('a', 'xref');
      a.href = '#' + (cap.closest('figure.xfig') || cap).id;
      a.textContent = m[0];
      return a;
    });
  }
}
/* After the router has opened the page, put the figure itself (not just its caption) in view and flash it. */
let figureByKeyboard = false;
function showFigure(changedPage: boolean) {
  const hash = location.hash;
  const cap = /-(figure|table)-\d+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
  if (!cap) return;
  const byKeyboard = figureByKeyboard;
  figureByKeyboard = false;
  setTimeout(() => {
    if (location.hash !== hash) return;
    if (cap.classList.contains('xfig')) {
      // land the whole figure 12px below the header and the section bar
      const place = (behavior: ScrollBehavior) => {
        const above = ($('.nav')?.offsetHeight ?? 68) + ($('.secbar')?.offsetHeight ?? 0) + 12;
        scrollTo({ top: cap.getBoundingClientRect().top + scrollY - above, behavior });
      };
      place(changedPage || reduce() ? 'instant' : 'smooth');
      // On a page that was just opened, the router's own scroll and the section bar run in animation
      // frames that can be late on a slow device: queue behind them, then measure and place again.
      const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => { if (location.hash === hash) place('instant'); }));
      setTimeout(settle, changedPage || reduce() ? 200 : 800);
      if (byKeyboard) $('.matrix-title', cap)?.focus({ preventScroll: true });
      cap.classList.remove('xref-flash'); void cap.offsetWidth; cap.classList.add('xref-flash');
      return;
    }
    const before = cap.tagName === 'CAPTION' || cap.nextElementSibling; // a caption above its table or figure
    const prev = cap.previousElementSibling as HTMLElement | null;
    const target = cap.tagName === 'CAPTION' ? cap.closest<HTMLElement>('.tablewrap, table')!
      : before ? cap : prev && prev.offsetHeight < innerHeight * .8 ? prev : cap;
    target.classList.add('xref-target');
    target.scrollIntoView({ behavior: changedPage || reduce() ? 'instant' : 'smooth', block: before || target !== cap ? 'start' : 'end' });
    for (const x of new Set([target, cap])) { x.classList.remove('xref-flash'); void x.offsetWidth; x.classList.add('xref-flash'); }
  }, 80);
}

/* In-text citations jump to their entry in the reference list; the entry keeps the full APA text and URL
   and offers "Open source" for the publication itself. */
interface Ref { key: string; year: string; url: string; text: string; id: string }
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().trim();
const YEAR = String.raw`(?:\d{4}[a-z]?|n\.d\.(?:-[a-z])?)`;
function initCitationLinks() {
  const refs: Ref[] = [];
  $$('#p-references .refs > p:not(.refempty)').forEach((p, i) => {
    const text = (p.textContent || '').replace(/\s+/g, ' ').trim();
    const m = new RegExp(String.raw`^(.+?)\.?\s\((${YEAR})(?:,[^)]*)?\)`).exec(text);
    if (!m) return;
    // people are cited by the first surname ("Nguyen, D. D." -> nguyen), organisations by their full name
    const person = /^[^,]+, [A-ZĐ]/.test(m[1]);
    const key = fold(person ? m[1].split(',')[0] : m[1].replace(/\s*\[[^\]]*\]$/, ''));
    p.id ||= `references-entry-${i + 1}`;
    const url = p.querySelector<HTMLAnchorElement>('a[href^="http"]')?.href || '';
    refs.push({ key, year: m[2], url, text, id: p.id });
    if (!url) return;
    const open = el('a', 'ref-open', 'Open source <span aria-hidden="true">↗</span>');
    open.href = url;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.setAttribute('aria-label', `Open source: ${m[1]} (${m[2]}), opens in a new tab`);
    p.append(open);
  });
  const lookup = (author: string, year: string) => {
    const name = author.replace(/^(?:e\.g\.,?|see|cited in|citing)\s+/i, '');
    // an organisation is matched whole; for people, the first surname before "et al.", "&" or "and"
    const keys = [fold(name), fold(name.split(/\s+(?:et al\.?|&|and)\b/)[0].replace(/[,\s]+$/, ''))];
    return refs.find(r => r.year === year && keys.includes(r.key));
  };
  // A citation opens the original publication in a new tab (its full reference shows on hover);
  // a source without a URL jumps to its entry in the reference list instead.
  const point = (a: HTMLAnchorElement, r: Ref) => {
    a.classList.add('cite-link');
    a.title = r.text;
    if (r.url) {
      a.href = r.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    } else a.href = '#' + r.id;
  };
  const cite = (label: string, r: Ref) => {
    const a = el('a');
    a.textContent = label;
    point(a, r);
    return a;
  };
  // citations written as links to the reference list point at the source as well
  const part = new RegExp(String.raw`^(\s*)(.+?),\s*(${YEAR}(?:,\s*${YEAR})*)(\s*)$`);
  $$<HTMLAnchorElement>('.page a[href="#references"]').forEach(a => {
    const pm = part.exec(a.textContent || '');
    if (!pm) return;
    const years = pm[3].split(/,\s*/);
    const hits = years.map(y => lookup(pm[2], y));
    if (!hits.every(Boolean)) return;
    if (hits.length === 1) { point(a, hits[0]!); return; }
    // "DFRobot, n.d.-c, n.d.-d, 2026": one link per work
    const frag = document.createDocumentFragment();
    hits.forEach((r, k) => { if (k) frag.append(', '); frag.append(cite(k ? years[k] : `${pm[2]}, ${years[k]}`, r!)); });
    a.replaceWith(frag);
  });
  const paren = new RegExp(String.raw`\(([^()]*?${YEAR}[^()]*)\)`, 'g');
  const narrative = new RegExp(String.raw`((?:[\p{Lu}][\p{L}\p{M}.’'&-]*|et al\.)(?: (?:[\p{Lu}][\p{L}\p{M}.’'&-]*|et al\.|of|and|&))*) \((${YEAR})\)`, 'gu');
  for (const page of $$('.page:not(#p-references)')) for (const node of textNodes(page)) {
    linkify(node, paren, m => {
      // "(DFRobot, n.d.-b, n.d.-c; Pule et al., 2017)": one link per work, the rest stays text
      const frag = document.createDocumentFragment();
      let any = false;
      frag.append('(');
      m[1].split(';').forEach((seg, i) => {
        if (i) frag.append(';');
        const pm = part.exec(seg);
        const years = pm ? pm[3].split(/,\s*/) : [];
        const hits = pm ? years.map(y => lookup(pm[2], y)) : [];
        if (!pm || !hits.every(Boolean)) { frag.append(seg); return; }
        any = true;
        frag.append(pm[1]);
        hits.forEach((r, k) => { if (k) frag.append(', '); frag.append(cite(k ? years[k] : `${pm[2]}, ${years[k]}`, r!)); });
        frag.append(pm[4]);
      });
      frag.append(')');
      return any ? frag : null;
    });
  }
  // narrative citations: "VnExpress (2024)", "Báo Pháp Luật (2021)"
  for (const page of $$('.page:not(#p-references)')) for (const node of textNodes(page)) {
    linkify(node, narrative, m => {
      const words = m[1].split(' ');
      for (let k = 0; k < words.length; k++) { // the longest run of words before "(year)" that names a source
        const author = words.slice(k).join(' '), r = lookup(author, m[2]);
        if (!r) continue;
        const frag = document.createDocumentFragment();
        if (k) frag.append(words.slice(0, k).join(' ') + ' ');
        frag.append(cite(`${author} (${m[2]})`, r));
        return frag;
      }
      return null;
    });
  }
}

/* ---------- click a figure to enlarge it ---------- */
function initZoom() {
  if (!('showModal' in HTMLDialogElement.prototype)) return;
  const dialog = el('dialog', 'zoom', '<button type="button" aria-label="Close enlarged figure">✕</button><img alt="">');
  document.body.append(dialog);
  const big = $<HTMLImageElement>('img', dialog)!;
  dialog.addEventListener('click', () => dialog.close()); // image, button or backdrop
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  $$<HTMLImageElement>('.figframe img').forEach(img => {
    const open = el('button', 'zoomable');
    open.type = 'button';
    open.setAttribute('aria-label', 'Enlarge figure');
    img.replaceWith(open);
    open.append(img);
    open.addEventListener('click', () => {
      big.src = img.src;
      big.alt = img.alt;
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
    });
  });
}

let started = false;
export function initUx(): void {
  if (started) return;
  started = true;

  initSkipLink();
  initTheme();
  // remember keyboard activation (click without a pointer) of a link to a grouped figure
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (a && /-figure-\d+$/.test(a.hash)) figureByKeyboard = e.detail === 0;
  }, true);
  initSameHashLinks();
  initReferences();
  initAppendices();
  initFigureLinks();
  initCitationLinks();
  initZoom();
  const updateBar = initSectionBar();
  initStation();

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; updateBar(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  let shown = activePage();
  addEventListener('hashchange', () => {
    // runs after the router in site.ts, which was registered first
    const page = activePage();
    showFigure(page !== shown);
    if (page !== shown) {
      shown = page;
      // tell keyboard and screen-reader users that a new page opened
      const h1 = page && $('h1', page);
      if (h1 && location.hash.slice(1) === page.dataset.page) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    }
    onScroll();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isLiveView() && !document.querySelector('dialog[open]')) location.hash = 'solution-demo';
  });
  // leaving the phone layout with the menu open would otherwise keep the page scroll locked
  matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches && $('#menu.open')) $('#burger')?.click(); });

  showFigure(true);
  onScroll();
}
