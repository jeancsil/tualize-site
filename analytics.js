(() => {
  const measurementId = document.querySelector('meta[name="ga4-measurement-id"]')?.content.trim();
  const productionHosts = new Set(['tualize.com', 'www.tualize.com']);
  if (!/^G-[A-Z0-9]+$/.test(measurementId ?? '') || !productionHosts.has(location.hostname)) return;

  const panel = document.getElementById('analytics-panel');
  const settings = document.getElementById('analytics-settings');
  const preferenceKey = 'tualize-analytics-v1';
  const disableFlag = `ga-disable-${measurementId}`;
  let allowed = false;
  let initialized = false;
  let returnFocus;

  function setPreference(preference) {
    try {
      localStorage.setItem(preferenceKey, preference);
    } catch {
      // The preference still applies to the current page.
    }
  }

  function analyticsEvent(name, parameters) {
    if (allowed) window.gtag('event', name, parameters);
  }

  function pageParameters() {
    const params = {
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ''
    };
    const query = new URLSearchParams(location.search);
    for (const [utm, name] of [
      ['utm_source', 'campaign_source'],
      ['utm_medium', 'campaign_medium'],
      ['utm_campaign', 'campaign_name']
    ]) {
      const value = query.get(utm);
      if (value && /^[a-z0-9._-]{1,80}$/i.test(value)) params[name] = value;
    }
    return params;
  }

  function enable() {
    if (allowed) return;
    allowed = true;
    window[disableFlag] = false;
    if (!initialized) {
      initialized = true;
      window.dataLayer ||= [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      window.gtag('config', measurementId, {
        send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
      const loader = document.createElement('script');
      loader.async = true;
      loader.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(loader);
    } else {
      window.gtag('consent', 'update', {analytics_storage: 'granted'});
    }
    analyticsEvent('page_view', pageParameters());
  }

  function disable() {
    allowed = false;
    window[disableFlag] = true;
    if (!initialized) return;
    window.gtag('consent', 'update', {analytics_storage: 'denied'});
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=', 1)[0].trim();
      if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; Path=/; Secure`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=tualize.com; Secure`;
    }
  }

  function choose(preference) {
    setPreference(preference);
    if (preference === 'allow') enable();
    else disable();
    panel.hidden = true;
    returnFocus?.focus();
  }

  settings.hidden = false;
  settings.addEventListener('click', () => {
    returnFocus = settings;
    panel.hidden = false;
    document.getElementById('analytics-decline').focus();
  });
  document.getElementById('analytics-allow').addEventListener('click', () => choose('allow'));
  document.getElementById('analytics-decline').addEventListener('click', () => choose('decline'));

  let preference;
  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Ask again on a future page load when storage is unavailable.
  }
  if (preference === 'allow') enable();
  else if (preference !== 'decline') panel.hidden = false;

  document.querySelectorAll('[data-pilot-cta]').forEach(link => {
    link.addEventListener('click', () => analyticsEvent('pilot_cta_clicked'));
  });
  document.querySelector('[data-contact-email]').addEventListener('click', () => {
    analyticsEvent('contact_email_clicked');
  });
  document.addEventListener('tualize:email-draft-requested', () => {
    analyticsEvent('email_draft_requested');
  });
})();
