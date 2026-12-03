function showSlide(carousel: HTMLElement, slides: HTMLElement[], index: number) {
  const current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== current; });
  const position = carousel.querySelector<HTMLElement>('.prototype-position');
  // the slide heading reads "P2 · Map app": show the name beside the position
  const name = slides[current].querySelector('h3')?.textContent?.split('·').pop()?.trim();
  if (position) position.textContent = `P${current + 1} of ${slides.length}${name ? ` · ${name}` : ''}`;
}

export function initDetailedDesignGlow() {
  const flow = document.querySelector('#solution-how .flow');
  if (!flow) return;

  const observer = new IntersectionObserver(([entry]) => {
    flow.classList.toggle('is-in-view', entry.intersectionRatio >= .01);
  }, { threshold: .01 });
  observer.observe(flow);
}

export function revealPrototypeContaining(target: Element | null) {
  const slide = target?.closest<HTMLElement>('.prototype-slide[hidden]');
  const carousel = slide?.closest<HTMLElement>('.prototype-carousel');
  if (!slide || !carousel) return;

  const slides = [...carousel.querySelectorAll<HTMLElement>('.prototype-slide')];
  showSlide(carousel, slides, slides.indexOf(slide));
}

export function initPrototypeCarousel() {
  const carousel = document.querySelector<HTMLElement>('.prototype-carousel');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll<HTMLElement>('.prototype-slide')];
  if (!slides.length) return;
  const currentIndex = () => slides.findIndex(slide => !slide.hidden);

  carousel.querySelectorAll<HTMLButtonElement>('[data-prototype-move]').forEach(button => {
    button.addEventListener('click', () => showSlide(carousel, slides, currentIndex() + Number(button.dataset.prototypeMove)));
  });
  carousel.addEventListener('keydown', event => {
    const current = currentIndex();
    const index = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: slides.length - 1,
    }[event.key];
    if (index === undefined || event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();
    const focusInSlide = slides[current].contains(document.activeElement);
    showSlide(carousel, slides, index);
    if (focusInSlide) carousel.querySelector<HTMLButtonElement>('[data-prototype-move="1"]')?.focus({ preventScroll: true });
  });
}

const PART_DURATION = 3200;

export function initStationTour(frame: HTMLIFrameElement | null) {
  const toggle = document.querySelector<HTMLButtonElement>('#stationTour');
  const parts = [...document.querySelectorAll<HTMLButtonElement>('#hotList button')];
  let selected: number | null = null;
  let nextPart = 0;
  let timer: number | undefined;
  let playing = false;

  function updateControl() {
    if (!toggle) return;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause tour' : nextPart === parts.length ? 'Replay tour' : 'Play tour');
  }

  function sendSelection() {
    if (selected !== null) frame?.contentWindow?.postMessage({ type: 'station-focus', part: selected }, location.origin);
  }

  function select(index: number, focusModel = true) {
    selected = index < 0 ? null : index;
    parts.forEach((part, i) => {
      part.classList.toggle('on', i === index);
      part.setAttribute('aria-pressed', String(i === index));
    });
    if (focusModel) sendSelection();
  }

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
    playing = false;
    updateControl();
  }

  function advance() {
    select(nextPart++);
    if (nextPart === parts.length) stop();
    else timer = window.setTimeout(advance, PART_DURATION);
  }

  function selectManually(index: number, focusModel: boolean) {
    if (!Number.isInteger(index) || (index !== -1 && !parts[index])) return;

    nextPart = 0;
    stop();
    select(index, focusModel);
  }

  toggle?.addEventListener('click', () => {
    if (!parts.length) return;
    if (playing) {
      stop();
      return;
    }
    if (nextPart === parts.length) nextPart = 0;
    playing = true;
    updateControl();
    if (nextPart === 0) advance();
    else timer = window.setTimeout(advance, PART_DURATION);
  });
  parts.forEach((part, i) => part.addEventListener('click', () => selectManually(i, true)));
  frame?.addEventListener('load', sendSelection);

  return {
    stopForNavigation() {
      if (!playing && nextPart === 0) return;
      nextPart = 0;
      stop(); // the current part stays selected
    },
    selectInModel(index: number) {
      selectManually(index, false);
    },
  };
}
