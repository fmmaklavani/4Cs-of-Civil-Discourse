/* Module gating: a module opens only after every page of the earlier modules is complete.
   Runs in <head> so a locked page never flashes its content.
   Reviewers can unlock everything for the current browser tab by adding ?preview=all to any URL. */
(function () {
  var MODS = window.COURSE_MODULES || [];
  var KEY = "cehv-4cs-progress-v1";
  var cfg = window.SITE_CONFIG || {};
  var storageOK = true, preview = false;
  try {
    localStorage.setItem("cehv-4cs-test", "1"); localStorage.removeItem("cehv-4cs-test");
  } catch (e) { storageOK = false; }
  try {
    if (/[?&]preview=all\b/.test(location.search)) sessionStorage.setItem("cehv-4cs-preview", "1");
    if (/[?&]preview=off\b/.test(location.search)) sessionStorage.removeItem("cehv-4cs-preview");
    preview = sessionStorage.getItem("cehv-4cs-preview") === "1";
  } catch (e) {}
  // Without storage progress can't be remembered, so gating would trap people: switch it off.
  var active = cfg.SEQUENTIAL_MODULES !== false && storageOK && !preview;

  function readDone() {
    try { return (JSON.parse(localStorage.getItem(KEY)) || {}).done || []; } catch (e) { return []; }
  }
  function modIndex(slug) {
    for (var i = 0; i < MODS.length; i++)
      for (var j = 0; j < MODS[i].pages.length; j++) if (MODS[i].pages[j].slug === slug) return i;
    return -1;
  }
  function modDone(i, done) {
    return MODS[i].pages.every(function (p) { return done.indexOf(p.slug) !== -1; });
  }
  function blocker(i, done) {
    if (!active || i < 1) return -1;
    for (var j = 0; j < i; j++) if (!modDone(j, done)) return j;
    return -1;
  }
  function nextStep(j, done) {
    var pages = MODS[j].pages;
    for (var k = 0; k < pages.length; k++) if (done.indexOf(pages[k].slug) === -1) return pages[k];
    return pages[0];
  }
  window.GATE = {
    active: active, preview: preview, modules: MODS,
    modIndex: modIndex, blocker: blocker, nextStep: nextStep,
    isLocked: function (slug, done) { var i = modIndex(slug); return i > -1 && blocker(i, done) > -1; }
  };
  var slug = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
  if (window.GATE.isLocked(slug, readDone())) document.documentElement.classList.add("gate-locked");
})();
