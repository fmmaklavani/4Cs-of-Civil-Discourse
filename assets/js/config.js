/* Site settings — edit here. */
window.SITE_CONFIG = {
  // Google Analytics 4 Measurement ID, e.g. "G-ABC123XYZ9". Leave "" to turn analytics off.
  GA_MEASUREMENT_ID: "",
  // true = learners must finish each module before the next one opens.
  SEQUENTIAL_MODULES: true
};
(function () {
  var id = window.SITE_CONFIG.GA_MEASUREMENT_ID;
  window.track = function () {};
  if (!id) return;
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);
  window.track = function (name, params) { window.gtag("event", name, params || {}); };
})();
