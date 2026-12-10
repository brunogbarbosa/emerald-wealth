import { cleanCampaign } from "../shared/lead";

export type Consent = { analytics: boolean; marketing: boolean };
type EventName =
  | "cta_click"
  | "objective_selected"
  | "form_start"
  | "form_validation_error"
  | "form_completed"
  | "whatsapp_click"
  | "testimonial_open"
  | "faq_open";
type EventPosition =
  | "header"
  | "mobile_bar"
  | "process"
  | "closing"
  | "goal_card"
  | "hero_form"
  | "contact_direct"
  | "form_whatsapp"
  | "testimonials"
  | "faq";
type GoogleTag = (...args: unknown[]) => void;
type Pixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  push?: Pixel;
  queue: unknown[][];
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GoogleTag;
    fbq?: Pixel;
    _fbq?: Pixel;
  }
}

function validId(value: string | undefined, format: RegExp) {
  return value && format.test(value) ? value : "";
}

const gtm = validId(import.meta.env.VITE_GTM_ID, /^GTM-[A-Z0-9]+$/);
const ga4 = validId(import.meta.env.VITE_GA4_ID, /^G-[A-Z0-9]+$/);
const ads = validId(import.meta.env.VITE_GOOGLE_ADS_ID, /^AW-\d+$/);
const pixelId = validId(import.meta.env.VITE_META_PIXEL_ID, /^\d{5,22}$/);

const privacyReviewed =
  import.meta.env.VITE_TRACKING_PRIVACY_REVIEWED === "true" &&
  import.meta.env.VITE_VERCEL_ENV !== "preview";

export const consentCategories = {
  analytics: privacyReviewed && Boolean(gtm || ga4),
  marketing: privacyReviewed && Boolean(gtm || ads || pixelId),
};
export const hasTracking = consentCategories.analytics || consentCategories.marketing;
export const denied = { analytics: false, marketing: false };

const consentKey = "lc-privacy-v1";
const campaignKey = "lc-campaign-v1";
let consent: Consent = denied;
let campaign: Record<string, string> = {};
let googleConsentInitialized = false;
let googleLoaded = false;
let containerLoaded = false;
let containerAnalyticsPageSent = false;
let containerMarketingPageSent = false;
let gaPageSent = false;
let adsConfigured = false;
let pixelLoaded = false;
const recentEvents = new Map<string, number>();

export function readConsent(): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(consentKey) ?? "null");
    return saved && typeof saved.analytics === "boolean" && typeof saved.marketing === "boolean"
      ? saved
      : null;
  } catch {
    return null;
  }
}

function rememberCampaign() {
  const params = new URLSearchParams(window.location.search);
  const current = cleanCampaign((key) => params.get(key));
  campaign = current;
  try {
    if (Object.keys(current).length) sessionStorage.setItem(campaignKey, JSON.stringify(current));
    else {
      const saved = JSON.parse(sessionStorage.getItem(campaignKey) ?? "{}");
      campaign = cleanCampaign((key) => saved?.[key]);
    }
  } catch {
    // Attribution stays in memory when the browser blocks session storage.
  }
}

function pageLocation() {
  const url = new URL(window.location.origin + window.location.pathname);
  for (const [key, value] of Object.entries(campaign)) url.searchParams.set(key, value);
  if (consent.marketing) {
    const query = new URLSearchParams(window.location.search);
    for (const key of ["gclid", "gbraid", "wbraid", "dclid"]) {
      const value = query.get(key);
      if (value && /^[\w-]{1,160}$/.test(value)) url.searchParams.set(key, value);
    }
  }
  return url.href;
}

function loadScript(src: string) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.append(script);
}

function updateGoogleConsent() {
  window.gtag?.("consent", "update", {
    analytics_storage: consent.analytics ? "granted" : "denied",
    ad_storage: consent.marketing ? "granted" : "denied",
    ad_user_data: consent.marketing ? "granted" : "denied",
    ad_personalization: "denied",
  });
}

function publishContainerConsent() {
  window.dataLayer?.push({ event: "lp_consent_update", ...consentFields() });
}

function configureGoogle() {
  window.dataLayer ??= [];
  if (!window.gtag) {
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params -- Google tag queues an Arguments object.
      window.dataLayer?.push(arguments);
    };
  }
  if (!googleConsentInitialized) {
    googleConsentInitialized = true;
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("set", "ads_data_redaction", true);
  }

  updateGoogleConsent();

  if (gtm) {
    if (!containerLoaded) {
      containerLoaded = true;
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js", ...consentFields() });
      loadScript("https://www.googletagmanager.com/gtm.js?id=" + gtm);
    }
    publishContainerConsent();
    const analyticsPage = consent.analytics && !containerAnalyticsPageSent;
    const marketingPage = consent.marketing && !containerMarketingPageSent;
    if (analyticsPage || marketingPage) {
      containerAnalyticsPageSent ||= analyticsPage;
      containerMarketingPageSent ||= marketingPage;
      window.dataLayer?.push({
        event: "lp_page_view",
        page_location: pageLocation(),
        ...campaign,
        analytics_allowed: analyticsPage,
        marketing_allowed: marketingPage,
      });
    }
    return;
  }

  if (!googleLoaded) {
    googleLoaded = true;
    window.gtag("js", new Date());
    loadScript(
      "https://www.googletagmanager.com/gtag/js?id=" + (consent.analytics && ga4 ? ga4 : ads),
    );
  }
  if (consent.analytics && ga4 && !gaPageSent) {
    gaPageSent = true;
    window.gtag("config", ga4, {
      page_location: pageLocation(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    window.gtag("event", "page_view", { send_to: ga4, page_location: pageLocation() });
  }
  if (consent.marketing && ads && !adsConfigured) {
    adsConfigured = true;
    window.gtag("config", ads, {
      page_location: pageLocation(),
      allow_ad_personalization_signals: false,
    });
  }
}

function configureMeta() {
  if (!consent.marketing || !pixelId || pixelLoaded) return;

  pixelLoaded = true;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Pixel;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = window._fbq = fbq;
  fbq("consent", "grant");
  fbq("set", "autoConfig", false, pixelId);
  fbq("init", pixelId);
  fbq("track", "PageView");
  loadScript("https://connect.facebook.net/en_US/fbevents.js");
}

function consentFields() {
  return { analytics_allowed: consent.analytics, marketing_allowed: consent.marketing };
}

export function activateConsent(choice: Consent) {
  consent = {
    analytics: consentCategories.analytics && choice.analytics,
    marketing: consentCategories.marketing && choice.marketing,
  };
  if (!consent.analytics && !consent.marketing) return;
  rememberCampaign();

  if (gtm || (consent.analytics && ga4) || (consent.marketing && ads)) configureGoogle();
  if (!gtm) configureMeta();
}

function removeCookies(pattern: RegExp) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = [
    "",
    ...parts.slice(0, -1).map((_, index) => ";domain=" + parts.slice(index).join(".")),
  ];
  for (const pair of document.cookie.split(";")) {
    const key = pair.trim().split("=")[0];
    if (!pattern.test(key)) continue;
    for (const domain of domains) document.cookie = key + "=;Max-Age=0;path=/" + domain;
  }
}

export function saveConsent(choice: Consent) {
  const removedAnalytics = consent.analytics && !choice.analytics;
  const removedMarketing = consent.marketing && !choice.marketing;
  let persisted = false;
  try {
    localStorage.setItem(consentKey, JSON.stringify(choice));
    persisted = true;
  } catch {
    // The preference still applies during this page visit.
  }

  if (removedAnalytics || removedMarketing) {
    consent = choice;
    if (removedAnalytics) removeCookies(/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/);
    if (removedMarketing) {
      window.fbq?.("consent", "revoke");
      removeCookies(/^(_fbp$|_fbc$|_gcl_|_gac_)/);
    }
    if (!choice.analytics && !choice.marketing) {
      campaign = {};
      try {
        sessionStorage.removeItem(campaignKey);
      } catch {
        /* Storage is optional. */
      }
    }
    updateGoogleConsent();
    if (containerLoaded) publishContainerConsent();
    if (persisted) window.location.reload();
    return;
  }
  activateConsent(choice);
}

export function track(event: EventName, position: EventPosition) {
  if (!consent.analytics && !consent.marketing) return;

  const key = event + ":" + position;
  const now = Date.now();
  if (now - (recentEvents.get(key) ?? 0) < 2000) return;
  recentEvents.set(key, now);

  const id = crypto.randomUUID();
  const params = { position, ...campaign, event_id: id };
  if (gtm) {
    window.dataLayer?.push({ event, ...params, ...consentFields() });
    return;
  }

  if (consent.analytics && ga4) {
    window.gtag?.("event", event, { ...params, page_location: pageLocation(), send_to: ga4 });
  }
  if (consent.marketing && event === "whatsapp_click" && pixelId) {
    window.fbq?.("trackCustom", "WhatsAppClick", { position }, { eventID: id });
  }
}
