import posthog from 'posthog-js/dist/module.no-external';

const POSTHOG_KEY = 'phc_kuxmg4hW2Uhgskd5RXzaSUPDnhjrqjZiTu7TxRyPXUrQ';
const POSTHOG_HOST = 'https://eu.i.posthog.com';

posthog.init(POSTHOG_KEY, {
  api_host: POSTHOG_HOST,
  persistence: 'memory',
  disable_session_recording: true,
  disable_external_dependency_loading: true,
  advanced_disable_flags: true,
  opt_in_site_apps: false,
  respect_dnt: true,
  capture_pageview: true,
  autocapture: {
    // Default already requires an explicit opt-in; an empty list disables value capture entirely.
    capture_value_css_selector_allowlist: [],
    element_attribute_ignorelist: ['value', 'checked'],
  },
  person_profiles: 'identified_only',
});

document.addEventListener('astro:after-swap', () => {
  posthog.capture('$pageview');
});
