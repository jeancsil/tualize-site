(() => {
  const CONTACT_EMAIL = document.querySelector('meta[name="contact-email"]')?.content || '';
  const emailLink = document.querySelector('[data-contact-email]');
  if (emailLink) {
    emailLink.href = `mailto:${CONTACT_EMAIL}`;
    emailLink.textContent = CONTACT_EMAIL;
  }
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const subject = `Tualize enquiry from ${values.get('company')}`;
    const body = [
      `Name: ${values.get('name')}`,
      `Work email: ${values.get('email')}`,
      `Company: ${values.get('company')}`,
      '',
      'Message:',
      values.get('message')
    ].join('\n');
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.dispatchEvent(new Event('tualize:email-draft-requested'));
    window.location.href = href;
    if (status) status.textContent = `Your email app should open a draft addressed to ${CONTACT_EMAIL}. Review and send it there.`;
  });
  const submitButton = form?.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = false;
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mobileNav.hidden = isOpen;
  });
  mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mobileNav.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  }));
  const terminal = document.querySelector('[data-terminal-demo]');
  if (terminal) {
    const controls = terminal.querySelector('.terminal-modes');
    const buttons = [...controls.querySelectorAll('button')];
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const option of buttons) {
          const selected = option === button;
          option.setAttribute('aria-pressed', String(selected));
          document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
        }
      });
    }
    controls.hidden = false;
  }
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
