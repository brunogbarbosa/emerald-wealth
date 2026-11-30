import {
  activateConsent,
  consentCategories,
  denied,
  hasTracking,
  readConsent,
  saveConsent,
  track,
} from "./tracking";
import type { Consent } from "./tracking";

function setUpConsent() {
  const privacy = document.querySelector<HTMLElement>(".privacy");
  const settings = privacy?.querySelector<HTMLButtonElement>('[data-consent-action="settings"]');
  const panel = privacy?.querySelector<HTMLElement>(".consent-panel");
  const dialog = privacy?.querySelector<HTMLDialogElement>(".consent-dialog");
  if (!settings || !panel || !dialog) return;

  const analytics = dialog.querySelector<HTMLInputElement>('input[name="analytics"]');
  const marketing = dialog.querySelector<HTMLInputElement>('input[name="marketing"]');
  let choice = readConsent();

  if (choice) activateConsent(choice);
  settings.hidden = false;
  panel.hidden = Boolean(choice);

  const choose = (next: Consent) => {
    choice = next;
    saveConsent(next);
    panel.hidden = true;
    dialog.close();
  };

  const openSettings = () => {
    if (analytics) analytics.checked = choice?.analytics ?? false;
    if (marketing) marketing.checked = choice?.marketing ?? false;
    dialog.showModal();
  };

  settings.addEventListener("click", openSettings);
  panel.querySelector('[data-consent-action="custom"]')?.addEventListener("click", openSettings);
  panel
    .querySelector('[data-consent-action="deny"]')
    ?.addEventListener("click", () => choose(denied));
  panel
    .querySelector('[data-consent-action="accept"]')
    ?.addEventListener("click", () => choose(consentCategories));
  dialog
    .querySelector('[data-consent-action="save"]')
    ?.addEventListener("click", () =>
      choose({ analytics: analytics?.checked ?? false, marketing: marketing?.checked ?? false }),
    );
  dialog
    .querySelector('[data-consent-action="close"]')
    ?.addEventListener("click", () => dialog.close());
}

function setUpStickyContact() {
  const sticky = document.querySelector<HTMLElement>(".mobile-contact");
  const hero = document.querySelector('[data-whatsapp="hero"]');
  const closing = document.querySelector('[data-whatsapp="closing"]');
  if (!sticky || !hero || !closing || !("IntersectionObserver" in window)) return;

  let pastHero = false;
  let nearClosing = false;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === hero) {
          pastHero = entry.boundingClientRect.bottom <= 0;
        } else {
          nearClosing = entry.isIntersecting;
        }
      }
      sticky.hidden = !pastHero || nearClosing;
    },
    { rootMargin: "0px 0px 72px" },
  );
  observer.observe(hero);
  observer.observe(closing);
}

export function setUpLanding() {
  setUpStickyContact();
  if (!hasTracking) return;
  setUpConsent();

  function trackContact(event: MouseEvent) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const position =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-whatsapp]")?.dataset.whatsapp
        : undefined;
    if (position) track("whatsapp_click", { position }, "whatsapp:opening");
  }

  document.addEventListener("click", trackContact);
  document.addEventListener("auxclick", trackContact);
}
