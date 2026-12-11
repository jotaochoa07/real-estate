for (const form of document.querySelectorAll('[data-lead-form]')) {
  const pageField = form.elements.namedItem('page');
  if (pageField) pageField.value = window.location.pathname;

  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
    const field = form.elements.namedItem(key);
    if (field) field.value = new URLSearchParams(window.location.search).get(key) ?? '';
  }

  const showValidatedState = () => {
    if (!form.reportValidity()) return;
    const status = form.querySelector('[data-form-status]');
    if (status) status.textContent = form.dataset.confirmation ?? 'Formulario validado. Escríbenos por WhatsApp para compartir tu perfil de inversión.';
    const pdf = form.dataset.dossierPdf;
    if (!pdf || !status) return;
    const link = document.createElement('a');
    link.href = pdf;
    link.className = 'text-link';
    link.setAttribute('data-dossier-download', '');
    link.textContent = form.dataset.dossierLabel || 'Download dossier';
    status.append(document.createTextNode(' '));
    status.append(link);
  };

  form.querySelector('[data-form-submit]')?.addEventListener('click', showValidatedState);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showValidatedState();
  });
}

const search = new URLSearchParams(window.location.search);
for (const link of document.querySelectorAll('[data-language-link]')) {
  const destination = new URL(link.href);
  for (const [key, value] of search) {
    if (key.startsWith('utm_')) destination.searchParams.set(key, value);
  }
  link.href = destination.toString();
}

(() => {
  const terraceVideos = [...document.querySelectorAll('[data-zen-terrace]')];
  if (!terraceVideos.length) return;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (!reducedMotion?.matches) return;
  for (const video of terraceVideos) {
    if (!(video instanceof HTMLVideoElement)) continue;
    video.pause();
    video.removeAttribute('autoplay');
    video.controls = true;
  }
})();

(() => {
  if (!document.body?.classList.contains('hotel-amarte')) return;
  const hero = document.querySelector('[data-scroll-expansion]');
  if (!(hero instanceof HTMLElement)) return;
  const stage = hero.querySelector('.hero__stage');
  const image = hero.querySelector('.hero__image');
  const content = hero.querySelector('.hero__content');
  if (!(stage instanceof HTMLElement) || !(image instanceof HTMLElement) || !(content instanceof HTMLElement)) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (reducedMotion?.matches || typeof window.requestAnimationFrame !== 'function') return;

  const clamp = (value) => Math.min(1, Math.max(0, value));
  let frame = 0;
  const update = () => {
    frame = 0;
    const availableScroll = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = clamp(-hero.getBoundingClientRect().top / availableScroll);
    const compact = window.matchMedia('(max-width: 480px)').matches;
    const interpolate = (start, end = 0) => `${(start * (1 - progress) + end * progress).toFixed(2)}%`;
    hero.style.setProperty('--hero-top', interpolate(compact ? 18 : 0));
    hero.style.setProperty('--hero-bottom', interpolate(0));
    hero.style.setProperty('--hero-side', interpolate(compact ? 0 : 11));
    hero.style.setProperty('--hero-left', interpolate(compact ? 0 : 57));
    hero.style.setProperty('--hero-video-position', interpolate(compact ? 50 : 84, 50));
    hero.style.setProperty('--hero-copy-opacity', String((1 - clamp((progress - 0.08) / 0.2)).toFixed(3)));
    hero.style.setProperty('--hero-copy-y', `${(-24 * clamp(progress / 0.28)).toFixed(1)}px`);
    hero.style.setProperty('--hero-label-opacity', String((1 - clamp(progress / 0.18)).toFixed(3)));
  };
  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  document.body.classList.add('has-scroll-expansion');
  requestUpdate();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
})();

(() => {
  if (!document.body?.classList.contains('hotel-amarte')) return;
  const hero = document.querySelector('[data-scroll-expansion]');
  const video = hero?.querySelector('[data-amarte-video]');
  const choices = [...(hero?.querySelectorAll('[data-amarte-scene]') ?? [])];
  if (!(video instanceof HTMLVideoElement) || choices.length !== 2) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const playVideo = () => {
    if (!reducedMotion?.matches) void video.play().catch(() => {});
  };

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const source = choice.dataset.videoSrc;
      const poster = choice.dataset.videoPoster;
      if (!source || !poster) return;
      video.pause();
      video.poster = poster;
      if (video.getAttribute('src') !== source) {
        video.src = source;
        video.load();
      }
      for (const option of choices) option.setAttribute('aria-pressed', String(option === choice));
      playVideo();
    });
  }

  if (reducedMotion?.matches) video.pause();
  else playVideo();
  reducedMotion?.addEventListener('change', (event) => {
    if (event.matches) video.pause();
    else playVideo();
  });
})();
