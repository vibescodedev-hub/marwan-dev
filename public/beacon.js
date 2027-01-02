(() => {
  try {
    const payload = JSON.stringify({
      site: location.hostname || "marwanruagadi.pages.dev",
      path: location.pathname,
      query: location.search || "",
      referer: document.referrer || "",
      webdriver: Boolean(navigator.webdriver),
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/beacon", new Blob([payload], { type: "application/json" }));
    } else {
      fetch("/api/beacon", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Never affect the portfolio UI.
  }
})();
