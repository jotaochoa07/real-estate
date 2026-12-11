for (const form of document.querySelectorAll('[data-lead-form]')) {
  const pageField = form.elements.namedItem('page');
  if (pageField) pageField.value = window.location.pathname;

  const startedField = form.elements.namedItem('started_at');
  if (startedField) startedField.value = String(Date.now());

  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
    const field = form.elements.namedItem(key);
    if (field) field.value = new URLSearchParams(window.location.search).get(key) ?? '';
  }

  const statusOf = () => form.querySelector('[data-form-status]');

  const showError = () => {
    const status = statusOf();
    if (!status) return;
    status.classList.remove('is-success');
    status.classList.add('is-error');
    status.textContent = form.dataset.error || 'No pudimos registrar tu solicitud. Usa el WhatsApp de esta página para continuar.';
  };

  const showSuccess = () => {
    const status = statusOf();
    if (!status) return;
    status.classList.remove('is-error');
    status.classList.add('is-success');
    status.textContent = form.dataset.confirmation ?? 'Formulario validado. Escríbenos por WhatsApp para compartir tu perfil de inversión.';

    const nameField = form.elements.namedItem('name');
    const name = nameField && 'value' in nameField ? String(nameField.value).trim() : '';
    const propertyName = form.dataset.propertyName || '';
    const locale = form.dataset.locale === 'en' ? 'en' : 'es';
    const whatsappBase = form.dataset.whatsapp || '';
    if (whatsappBase) {
      const text = locale === 'en'
        ? `Hello, I am ${name}. I just requested the ${propertyName} dossier.`
        : `Hola, soy ${name}. Acabo de solicitar el dossier de ${propertyName}.`;
      const whatsapp = document.createElement('a');
      whatsapp.href = `${whatsappBase}?text=${encodeURIComponent(text)}`;
      whatsapp.className = 'form-result-link';
      whatsapp.target = '_blank';
      whatsapp.rel = 'noopener noreferrer';
      whatsapp.textContent = form.dataset.whatsappLabel || (locale === 'en' ? 'Message on WhatsApp' : 'Escribir por WhatsApp');
      status.append(document.createTextNode(' '));
      status.append(whatsapp);
    }

    const pdf = form.dataset.dossierPdf;
    if (!pdf) return;
    const link = document.createElement('a');
    link.href = pdf;
    link.className = 'form-result-link';
    link.setAttribute('data-dossier-download', '');
    link.textContent = form.dataset.dossierLabel || 'Download dossier';
    status.append(document.createTextNode(' '));
    status.append(link);
  };

  const submitLead = async () => {
    if (!form.reportValidity()) return;
    const button = form.querySelector('[data-form-submit]');
    if (!(button instanceof HTMLButtonElement) || button.disabled) return;
    button.disabled = true;
    const status = statusOf();
    if (status) {
      status.classList.remove('is-error', 'is-success');
      status.textContent = form.dataset.sending || 'Enviando solicitud...';
    }

    const payload = {};
    for (const [key, value] of new FormData(form).entries()) {
      if (typeof value === 'string') payload[key] = value;
    }
    const consent = form.elements.namedItem('consent');
    payload.consent = consent instanceof HTMLInputElement && consent.checked === true;

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        showError();
        button.disabled = false;
        return;
      }
      showSuccess();
    } catch {
      showError();
      button.disabled = false;
    }
  };

  form.querySelector('[data-form-submit]')?.addEventListener('click', () => {
    void submitLead();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitLead();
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
