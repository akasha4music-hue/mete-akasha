// Checks the form in the browser. Sending is added when the forms are connected.
document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const wrong = [...form.querySelectorAll<HTMLInputElement>('input, textarea')].filter((f) => {
      const bad = !f.closest('[hidden]') && !f.validity.valid;
      f.toggleAttribute('aria-invalid', false);
      if (bad) f.setAttribute('aria-invalid', 'true');
      return bad;
    });
    wrong[0]?.focus();
    status.textContent = (wrong.length ? status.dataset.bad : status.dataset.off) ?? '';
  });
});
