// Release pages: silent films that play while visible, and one 30 second preview at a time.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const films = [...document.querySelectorAll<HTMLElement>('[data-film]')];

function filmControl(box: HTMLElement) {
  const video = box.querySelector('video')!;
  const button = box.querySelector<HTMLButtonElement>('[data-toggle]')!;
  let stopped = calm; // the visitor's own choice is remembered while they scroll
  const label = () => (button.textContent = (video.paused ? button.dataset.play : button.dataset.pause) ?? '');
  const play = () => {
    if (!video.src) video.src = video.dataset.src!;
    video.muted = true;
    video.play().catch(() => {});
  };
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  button.addEventListener('click', () => {
    stopped = !video.paused;
    if (stopped) video.pause();
    else play();
  });
  new IntersectionObserver(
    ([entry]) => {
      if (entry!.isIntersecting) stopped || play();
      else video.pause();
    },
    { threshold: 0.25 },
  ).observe(box);
}
films.forEach(filmControl);

const player = document.querySelector<HTMLElement>('[data-player]');
if (player) {
  const audio = new Audio();
  audio.preload = 'none';
  const tracks = [...player.querySelectorAll<HTMLElement>('[data-track]')];
  const status = player.querySelector<HTMLElement>('[data-status]')!;
  let current: HTMLElement | null = null;

  const paint = () => {
    const done = audio.duration ? audio.currentTime / audio.duration : 0;
    for (const track of tracks) {
      const on = track === current;
      track.classList.toggle('on', on);
      track.style.setProperty('--done', `${on ? done * 100 : 0}%`);
      const word = track.querySelector<HTMLElement>('[data-word]')!;
      const text = on ? player.dataset.stop! : player.dataset.play!;
      if (word.textContent !== text) word.textContent = text;
      track.querySelector<HTMLElement>('[data-text]')?.toggleAttribute('hidden', !on);
    }
    if (current && !audio.paused) requestAnimationFrame(paint);
  };
  const stop = () => {
    audio.pause();
    current = null;
    paint();
  };

  tracks.forEach((track, n) => {
    track.querySelector('button')!.addEventListener('click', () => {
      status.textContent = '';
      if (track === current) return stop();
      current = track;
      audio.src = track.dataset.track!;
      if (films.length === tracks.length) films.forEach((film, f) => (film.hidden = f !== n));
      audio.play().then(paint, (problem: DOMException) => {
        if (problem.name === 'AbortError') return; // another track was chosen
        stop();
        status.textContent = player.dataset.problem!;
      });
      paint();
    });
  });
  audio.addEventListener('ended', stop);
}
