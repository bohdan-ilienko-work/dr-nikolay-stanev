import {
  CONSENT_COOKIE,
  CONSENT_REVISION,
  CONSENT_TTL,
  POLICY_VERSION,
  THEME_STORAGE_KEY,
  UI_VERSION,
} from "@/lib/consent/registry";

// Only the necessary consent cookie is examined before optional storage is read.
// The bootstrap runs before paint; all interpolated values are project constants.
export function ConsentThemeScript() {
  const script = `(function(){var theme='system';try{var raw=document.cookie.split(';').map(function(s){return s.trim()}).find(function(s){return s.indexOf('${CONSENT_COOKIE}=')===0});if(raw){var c=JSON.parse(decodeURIComponent(raw.slice('${CONSENT_COOKIE}='.length)));var stamp=Date.parse(c.lastConsentTimestamp||c.consentTimestamp);var now=Date.now();if(typeof c.consentId==='string'&&/^[a-f\\d]{8}-[a-f\\d]{4}-[1-8][a-f\\d]{3}-[89ab][a-f\\d]{3}-[a-f\\d]{12}$/i.test(c.consentId)&&c.revision===${CONSENT_REVISION}&&stamp<=now&&now-stamp<${CONSENT_TTL}&&Array.isArray(c.categories)&&c.categories.indexOf('necessary')!==-1&&c.categories.every(function(v){return ['necessary','preferences','analytics'].indexOf(v)!==-1})&&c.categories.indexOf('preferences')!==-1&&c.data&&c.data.logAcknowledged===true&&c.data.policyVersion==='${POLICY_VERSION}'&&c.data.uiVersion==='${UI_VERSION}'){var saved=JSON.parse(localStorage.getItem('${THEME_STORAGE_KEY}')||'null');if(saved&&['light','dark','system'].indexOf(saved.theme)!==-1&&saved.expiresAt>now&&saved.expiresAt<=now+${CONSENT_TTL}+1000)theme=saved.theme;else localStorage.removeItem('${THEME_STORAGE_KEY}');}}}catch(e){}var resolved=theme==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;document.documentElement.setAttribute('data-theme',resolved);document.documentElement.style.colorScheme=resolved;})();`;
  return (
    <script
      id="stanev-theme-bootstrap"
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
