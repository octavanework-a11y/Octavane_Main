export function initContact() {
  /* Dynamic footer year */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Clipboard email copy */
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn && copyStatus) {
    const address = copyBtn.dataset.email || '';
    let resetTimer = 0;

    copyBtn.addEventListener('click', async () => {
      window.clearTimeout(resetTimer);
      try {
        await navigator.clipboard.writeText(address);
        copyStatus.textContent = 'Copied to clipboard.';
      } catch {
        copyStatus.textContent = `Copy unavailable. Email ${address}.`;
      }
      resetTimer = window.setTimeout(() => {
        copyStatus.textContent = '';
      }, 3200);
    });
  }

  /* Accessible enquiry form validation + mailto draft builder */
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const recipient = (form.dataset.recipient || '').trim();
  const endpoint = (form.dataset.endpoint || '').trim();
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-enquiry');
  const submitLabel = submitBtn?.querySelector('span');

  const messages = {
    name: 'Enter your name (at least 2 characters).',
    email: 'Enter a valid email address so we can reply.',
    message: 'Add a brief note about the project (at least 10 characters).'
  };

  const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
  const touched = new WeakSet();

  const validateField = (field) => {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    const value = field.value.trim();
    const min = Math.max(0, field.minLength || 0);
    const valid = field.checkValidity() && value.length >= min;

    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    if (errorEl) errorEl.textContent = valid ? '' : messages[field.name] || 'Please check this field.';
    return valid;
  };

  for (const field of fields) {
    field.addEventListener('blur', () => {
      touched.add(field);
      validateField(field);
    });

    field.addEventListener('input', () => {
      if (touched.has(field) && field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
      if (statusEl?.textContent) statusEl.textContent = '';
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let firstInvalid = null;

    for (const field of fields) {
      touched.add(field);
      if (!validateField(field) && !firstInvalid) {
        firstInvalid = field;
      }
    }

    if (firstInvalid) {
      if (statusEl) statusEl.textContent = 'Please check the highlighted fields above.';
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const topic = String(data.get('topic') || 'Studio enquiry');
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const studio = String(data.get('studio') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!endpoint) {
      const subject = `Octavane · ${topic}`;
      const lines = [
        `Name: ${name}`,
        `Email: ${email}`,
        studio ? `Studio / company: ${studio}` : null,
        `Topic: ${topic}`,
        '',
        message
      ].filter((line) => line !== null);

      const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      if (statusEl) {
        statusEl.textContent = `Opening your email draft. If nothing opens, write directly to ${recipient}.`;
      }
      window.location.href = mailto;
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending note';
    if (statusEl) statusEl.textContent = 'Sending your message.';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Request failed');
      if (statusEl) statusEl.textContent = 'Message sent. We will reply by email.';
      form.reset();
      for (const field of fields) {
        field.removeAttribute('aria-invalid');
        const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
        if (errorEl) errorEl.textContent = '';
      }
    } catch {
      if (statusEl) statusEl.textContent = `Could not send right now. Please email ${recipient}.`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Open email draft';
    }
  });
}
