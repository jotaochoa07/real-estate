const FINANCIALS_ENABLED = false;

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
    if (status) status.textContent = form.dataset.confirmation ?? 'Formulario validado. El destino de recepción está pendiente; no se enviaron datos.';
  };

  form.querySelector('[data-form-submit]')?.addEventListener('click', showValidatedState);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showValidatedState();
  });
}

if (FINANCIALS_ENABLED) {
  const template = document.querySelector('#financial-key');
  const target = document.querySelector('[data-financial-key-slot]');
  if (template instanceof HTMLTemplateElement && target) target.replaceChildren(template.content.cloneNode(true));
}

const search = new URLSearchParams(window.location.search);
for (const link of document.querySelectorAll('[data-language-link]')) {
  const destination = new URL(link.href);
  for (const [key, value] of search) {
    if (key.startsWith('utm_')) destination.searchParams.set(key, value);
  }
  link.href = destination.toString();
}
