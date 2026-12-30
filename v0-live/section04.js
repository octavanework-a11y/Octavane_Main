/* OCTAVANE SECTION 04 — working interactions, no external JS packages. */
(() => {
  'use strict';
  const root = document.querySelector('[data-oct-contact]');
  if (!root || root.dataset.initialized === 'true') return;
  root.dataset.initialized = 'true';
  const stage = root.querySelector('.oct-finale');
  const form = root.querySelector('#oct-enquiry');
  if (!stage || !form) return;
  const reducedMotion = {matches: window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-opt-in')};
  const config = Object.assign({email:'',endpoint:''},window.OCTAVANE_CONTACT_CONFIG || {});
  const recipient = form.querySelector('#oct-recipient');
  const copyButton = form.querySelector('#oct-copy-email');
  const status = form.querySelector('#oct-form-status');
  const submit = form.querySelector('#oct-submit');
  const email = String(config.email || form.dataset.recipient || '').trim();
  const endpoint = String(config.endpoint || form.dataset.endpoint || '').trim();
  const validRecipient = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !email.endsWith('.example');
  const note = form.querySelector('.oct-privacy-note');
  const submitLabel = submit.querySelector('span');
  submit.disabled = !validRecipient;
  submit.title = validRecipient ? '' : 'Enquiries are not available yet';
  if (endpoint && validRecipient) {
    submitLabel.textContent = 'SEND YOUR MESSAGE';
    note.textContent = '';
  } else if (!validRecipient) {
    note.textContent = 'Enquiries are not available yet.';
  }
  const year = root.querySelector('#oct-year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (validRecipient) {
    recipient.textContent = email;
    recipient.href = `mailto:${email}`;
    recipient.removeAttribute('tabindex');
    copyButton.disabled = false;
    copyButton.title = 'Copy the studio email';
  } else {
    recipient.textContent = 'Contact details coming soon';
    recipient.removeAttribute('href');
    recipient.tabIndex = -1;
    copyButton.disabled = true;
  }

  function revealOnEntry(element, threshold) {
    let timer;
    function show() {
      clearInterval(timer);
      element.classList.add('oct-visible');
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      element.removeEventListener('focusin', show);
    }
    function check() {
      if (document.hidden) return;
      const bounds = element.getBoundingClientRect();
      const visible = Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0);
      if (visible < Math.min(bounds.height, innerHeight) * threshold) return;
      show();
    }
    window.addEventListener('scroll', check, {passive:true});
    window.addEventListener('resize', check);
    element.addEventListener('focusin', show);
    timer = setInterval(check, 160);
    check();
  }
  if (reducedMotion.matches) stage.classList.add('oct-visible');
  else {
    revealOnEntry(stage, .035);
    const footer = root.querySelector('.oct-epilogue');
    if (footer) {
      footer.classList.add('footer-motion');
      revealOnEntry(footer, .08);
    }
  }

  root.querySelector('.oct-back-top')?.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'});
  });

  // Orbit: eased cursor tracking and opposing ring rotations. The animation stops at rest.
  const zone = root.querySelector('.oct-orbit-zone');
  const svg = root.querySelector('.oct-orbit-svg');
  if (zone && svg && !reducedMotion.matches && window.matchMedia('(pointer:fine)').matches) {
    const outer = svg.querySelector('.oct-orbit-outer');
    const inner = svg.querySelector('.oct-orbit-inner');
    let tx=0, ty=0, x=0, y=0, frame=0, interacting=false, formActive=false;
    function frameLoop(){
      frame = 0;
      x += (tx-x)*.105; y += (ty-y)*.105;
      outer.style.setProperty('--oct-outer-x', `${(x*13).toFixed(2)}px`);
      outer.style.setProperty('--oct-outer-y', `${(y*9).toFixed(2)}px`);
      outer.style.setProperty('--oct-outer-r', `${(x*7).toFixed(2)}deg`);
      inner.style.setProperty('--oct-inner-x', `${(-x*10).toFixed(2)}px`);
      inner.style.setProperty('--oct-inner-y', `${(-y*7).toFixed(2)}px`);
      inner.style.setProperty('--oct-inner-r', `${(-x*8).toFixed(2)}deg`);
      if (Math.abs(tx-x)>.003 || Math.abs(ty-y)>.003) frame=requestAnimationFrame(frameLoop);
    }
    const schedule=()=>{if (!frame && !document.hidden) frame=requestAnimationFrame(frameLoop);};
    zone.addEventListener('pointermove', e=>{
      if (formActive) return;
      const box=zone.getBoundingClientRect();
      tx=Math.max(-1,Math.min(1,(e.clientX-box.left)/box.width*2-1));
      ty=Math.max(-1,Math.min(1,(e.clientY-box.top)/box.height*2-1));
      interacting=true; schedule();
    },{passive:true});
    zone.addEventListener('pointerleave', ()=>{interacting=false;tx=0;ty=0;schedule();},{passive:true});
    form.addEventListener('focusin',()=>{formActive=true;tx=0;ty=0;schedule();});
    form.addEventListener('focusout',()=>{formActive=false;});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){tx=ty=0;if(frame){cancelAnimationFrame(frame);frame=0;}} else if(interacting) schedule();});
  }

  copyButton.addEventListener('click', async () => {
    if (!validRecipient) return;
    try {
      await navigator.clipboard.writeText(email);
      const previous = copyButton.innerHTML;
      copyButton.textContent = 'COPIED ✓';
      window.setTimeout(()=>{copyButton.innerHTML=previous;},1700);
    } catch (_error) {
      status.textContent = `Copy unavailable. Email us at ${email}.`;
    }
  });

  const messages = {
    name:'Please add your name (at least two characters).',
    email:'Enter a valid email address so we can reply.',
    subject:'Choose what your message is about.',
    message:'Tell us a little more (at least twelve characters).'
  };
  const fields = Array.from(form.querySelectorAll('input[name],select[name],textarea[name]'));
  const validate = field => {
    const error = form.querySelector(`[data-error-for="${field.name}"]`);
    const isValid = field.checkValidity() && field.value.trim().length >= Math.max(0, field.minLength || 0);
    field.setAttribute('aria-invalid', String(!isValid));
    field.closest('.oct-form-row')?.classList.toggle('oct-has-error', !isValid);
    if (error) error.textContent = isValid ? '' : messages[field.name];
    return isValid;
  };
  fields.forEach(field=>{
    field.addEventListener('blur',()=>validate(field));
    field.addEventListener(field.tagName==='SELECT'?'change':'input',()=>{
      if(field.getAttribute('aria-invalid')==='true') validate(field);
      if(status.textContent) status.textContent='';
    });
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const invalid=fields.filter(field=>!validate(field));
    if(invalid.length){status.textContent='Please complete the highlighted fields.';invalid[0].focus();return;}
    if(!validRecipient){
      status.textContent='Contact details are unavailable. No message has been sent.';return;
    }
    if(!endpoint){
      const data = new FormData(form);
      const subject = `Octavane enquiry: ${String(data.get('subject') || 'Project')}`;
      const message = String(data.get('message') || '').trim().replace(/\r?\n/g, '\r\n');
      const body = `Name: ${String(data.get('name') || '').trim()}\r\nEmail: ${String(data.get('email') || '').trim()}\r\n\r\n${message}`;
      status.textContent='Send the draft in your email app. If it doesn’t open, use the email address above.';
      window.location.href = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    if(!/^https?:\/\//.test(endpoint) && !endpoint.startsWith('/')){
      status.textContent='The submission endpoint is not configured correctly.';return;
    }
    submit.disabled=true;status.textContent='Sending your enquiry…';
    try {
      const response=await fetch(endpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
      if(!response.ok) throw new Error('Request failed');
      const result=await response.json();
      if(result.ok !== true) throw new Error('Submission not confirmed');
      status.textContent='Message sent. Thanks for reaching out. We’ll reply by email.';
      form.reset();fields.forEach(field=>{field.removeAttribute('aria-invalid');field.closest('.oct-form-row')?.classList.remove('oct-has-error');});
      form.querySelectorAll('.oct-field-error').forEach(el=>el.textContent='');
    } catch (_error) {
      status.textContent='Your message could not be sent. Please try again or contact us by email.';
    } finally {submit.disabled=false;}
  });
})();
