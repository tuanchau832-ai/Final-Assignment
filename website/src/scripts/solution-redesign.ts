export function initDetailedDesignGlow() {
  const flow = document.querySelector('#solution-how .flow');
  if (!flow) return;

  const observer = new IntersectionObserver(([entry]) => {
    flow.classList.toggle('is-in-view', entry.intersectionRatio >= .01);
  }, { threshold: .01 });
  observer.observe(flow);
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
