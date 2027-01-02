/* Timezone-gated, first-party event adapter. Never send filenames, image data or editor state. */
(() => {
  "use strict";
  const id = "G-WKCGRW1XXT";
  const key = "imageoverlay.analytics.v1";
  const disabled = "ga-disable-" + id;
  const allowed = new Set([
    "download_stable",
    "download_preview",
    "web_open",
    "web_used",
    "pip_started",
    "pip_failed",
    "page_split",
    "image_crop",
  ]);
  const preference = document.querySelector("[data-analytics-consent]");
  if (!(preference instanceof HTMLInputElement)) return;
  let enabled = false;
  let initialized = false;
  let pageSent = false;
  let storageFailed = false;
  function eligible() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Tokyo";
    } catch {
      return false;
    }
  }
  function refresh() {
    let optedIn = false;
    try {
      optedIn = !storageFailed && localStorage.getItem(key) !== "no";
    } catch {}
    apply(optedIn);
  }
  function track(name) {
    if (!eligible()) apply(false);
    if (!enabled || !allowed.has(name)) return;
    window.gtag("event", name);
  }
  function apply(value) {
    const japan = eligible();
    enabled = japan && value;
    preference.disabled = !japan;
    window[disabled] = !enabled;
    preference.checked = enabled;
    if (!enabled) return;
    if (!initialized) {
      initialized = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: location.origin + location.pathname,
        page_referrer: "",
        page_title: "ImageOverlay",
        cookie_path: "/imageoverlay-site/",
      });
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.append(script);
    }
    if (!pageSent) {
      pageSent = true;
      window.gtag("event", "page_view");
    }
  }
  preference.addEventListener("change", () => {
    try {
      localStorage.setItem(key, preference.checked ? "yes" : "no");
      storageFailed = false;
    } catch {
      storageFailed = true;
      apply(false);
      return;
    }
    refresh();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) refresh();
  });
  window.addEventListener("imageoverlay:analytics", (event) => {
    track(event.detail);
  });
  document.addEventListener(
    "click",
    (event) => {
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!anchor || anchor.origin !== location.origin) return;
      const path = anchor.pathname;
      if (
        /\/ImageOverlay-[0-9]+\.[0-9]+\.[0-9]+-preview-[0-9]+\.apk$/.test(path)
      ) {
        track("download_preview");
      } else if (/\/ImageOverlay-[0-9]+\.[0-9]+\.[0-9]+\.apk$/.test(path)) {
        track("download_stable");
      } else if (/\/web\/$/.test(path)) {
        track("web_open");
      }
    },
    true,
  );
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();
