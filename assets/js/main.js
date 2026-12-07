(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var PAGE = window.PAGE || { slug: "", pages: [] };
  var KEY = "cehv-4cs-progress-v1";

  /* ---------- storage (safe) ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { done: [], last: "" }; }
    catch (e) { return { done: [], last: "" }; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  if (!Array.isArray(state.done)) state.done = [];

  var GATE = window.GATE || { isLocked: function () { return false; }, active: false };
  var track = window.track || function () {};
  var pageLocked = doc.classList.contains("gate-locked");
  var isLesson = PAGE.pages.indexOf(PAGE.slug) !== -1;
  if (isLesson && !pageLocked) { state.last = PAGE.slug; save(state); }

  function isDone(slug) { return state.done.indexOf(slug) !== -1; }
  function setDone(slug, on) {
    var i = state.done.indexOf(slug);
    if (on && i === -1) {
      state.done.push(slug);
      track("page_complete", { page: slug });
      if (window.COURSE_MODULES) {
        var mi = GATE.modIndex ? GATE.modIndex(slug) : -1;
        var m = window.COURSE_MODULES[mi];
        if (m && m.pages.every(function (p) { return p.slug === slug || state.done.indexOf(p.slug) !== -1; }))
          track("module_complete", { module: m.name });
      }
    }
    if (!on && i !== -1) state.done.splice(i, 1);
    save(state); paint();
  }

  function paint() {
    var total = PAGE.pages.length || 1;
    var n = PAGE.pages.filter(isDone).length;
    document.querySelectorAll(".pp-text").forEach(function (el) { el.textContent = n + "/" + total; });
    document.querySelectorAll(".progress-pill").forEach(function (el) { el.style.setProperty("--pp", n / total); });
    document.querySelectorAll("a[data-slug]").forEach(function (a) {
      var sl = a.getAttribute("data-slug");
      a.classList.toggle("is-done", isDone(sl));
      var locked = GATE.isLocked(sl, state.done);
      a.classList.toggle("is-locked", locked);
      if (locked) { a.setAttribute("aria-disabled", "true"); a.setAttribute("title", "Complete the earlier modules first"); }
      else { a.removeAttribute("aria-disabled"); a.removeAttribute("title"); }
    });
    var btn = document.querySelector(".done-btn");
    if (btn) {
      var d = isDone(PAGE.slug);
      btn.setAttribute("aria-pressed", d ? "true" : "false");
      btn.querySelector(".done-label").textContent = d ? "Completed" : "Mark as complete";
    }
    // resume buttons
    document.querySelectorAll(".js-begin").forEach(function (a) {
      if (state.last && PAGE.pages.indexOf(state.last) !== -1 && !GATE.isLocked(state.last, state.done)) a.setAttribute("href", state.last + ".html");
    });
  }

  var doneBtn = document.querySelector(".done-btn");
  if (doneBtn) doneBtn.addEventListener("click", function () { setDone(PAGE.slug, !isDone(PAGE.slug)); });
  // moving on with "Next" counts this page as complete
  var nextLink = document.querySelector("[data-next]");
  if (nextLink && PAGE.slug !== "4cs-quiz" && PAGE.slug !== "survey") {
    nextLink.addEventListener("click", function () { setDone(PAGE.slug, true); });
  }
  paint();

  /* ---------- module gate: locked links + locked page panel ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.is-locked");
    if (!a) return;
    e.preventDefault();
    a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake");
  });
  if (pageLocked && GATE.blocker) {
    var mi = GATE.modIndex(PAGE.slug);
    var bj = GATE.blocker(mi, state.done);
    var step = GATE.nextStep(bj, state.done);
    var main = document.querySelector(".main");
    if (main) {
      var panel = document.createElement("section");
      panel.className = "lock-panel";
      panel.innerHTML =
        '<span class="lock-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/><path d="M12 14.5v2"/></svg></span>' +
        '<p class="lock-k">' + GATE.modules[mi].name + '</p>' +
        '<h1 class="lock-title">This module is locked</h1>' +
        '<p class="lock-text">Please complete <strong>' + GATE.modules[bj].name + '</strong> before continuing. Modules open one at a time, in order.</p>' +
        '<a class="btn btn--red" href="' + step.slug + '.html">Continue with “' + step.label + '”<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
      main.insertBefore(panel, main.firstChild);
      document.title = "Locked · " + document.title;
    }
  }

  /* ---------- header + reading bar ---------- */
  var head = document.querySelector(".site-head");
  var bar = document.querySelector(".readbar span");
  function onScroll() {
    var y = window.scrollY || 0;
    if (head) head.classList.toggle("is-scrolled", y > 8);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--p", h > 0 ? Math.min(1, y / h) : 0);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- keep keyboard focus inside open dialogs ---------- */
  function trapFocus(container, e) {
    if (e.key !== "Tab") return;
    var f = Array.prototype.filter.call(container.querySelectorAll('a[href],button:not([disabled]),iframe,input,textarea,select,[tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- drawer ---------- */
  var drawer = document.getElementById("drawer");
  var menuBtn = document.querySelector(".menu-btn");
  function openDrawer() {
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add("is-open"); });
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    var cur = drawer.querySelector('[aria-current="page"]') || drawer.querySelector("a");
    if (cur) cur.focus({ preventScroll: false });
  }
  function closeDrawer() {
    drawer.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () { drawer.hidden = true; }, 380);
    menuBtn.focus();
  }
  if (drawer && menuBtn) {
    menuBtn.addEventListener("click", openDrawer);
    drawer.querySelectorAll("[data-close]").forEach(function (el) { el.addEventListener("click", closeDrawer); });
    document.addEventListener("keydown", function (e) {
      if (drawer.hidden) return;
      if (e.key === "Escape") closeDrawer(); else trapFocus(drawer.querySelector(".drawer-panel"), e);
    });
  }

  /* ---------- marquee pause (WCAG 2.2.2) ---------- */
  var mq = document.querySelector(".marquee"), mqBtn = mq && mq.querySelector(".mq-toggle");
  if (mqBtn) {
    var PAUSE = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
    var PLAY = '<path d="M8 5.5v13l10.5-6.5z"/>';
    var setMq = function (paused) {
      mq.classList.toggle("is-paused", paused);
      mqBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      mqBtn.querySelector(".mq-label").textContent = paused ? "Play animation" : "Pause animation";
      mqBtn.querySelector("svg").innerHTML = paused ? PLAY : PAUSE;
      try { localStorage.setItem("cehv-4cs-mq-paused", paused ? "1" : "0"); } catch (e) {}
    };
    var saved = null; try { saved = localStorage.getItem("cehv-4cs-mq-paused"); } catch (e) {}
    if (saved === "1") setMq(true);
    mqBtn.addEventListener("click", function () { setMq(!mq.classList.contains("is-paused")); });
  }

  /* ---------- reveal on scroll ---------- */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 4Cs chart hotspots ---------- */
  document.querySelectorAll(".chart").forEach(function (chart) {
    var spots = chart.querySelectorAll(".hs");
    function closeAll(except) {
      spots.forEach(function (s) {
        if (s !== except) { s.classList.remove("is-open"); s.querySelector(".hs-dot").setAttribute("aria-expanded", "false"); }
      });
    }
    spots.forEach(function (s) {
      var dot = s.querySelector(".hs-dot");
      dot.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !s.classList.contains("is-open");
        closeAll(s);
        s.classList.toggle("is-open", open);
        dot.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    document.addEventListener("click", function () { closeAll(null); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeAll(null); chart.classList.add("no-hover"); }
    });
    chart.addEventListener("pointerover", function (e) {
      var h = e.target.closest && e.target.closest(".hs");
      if (!h) chart.classList.remove("no-hover");
    });
    chart.addEventListener("focusin", function () { chart.classList.remove("no-hover"); });
    var t = chart.querySelector(".chart-toggle");
    t.addEventListener("click", function () {
      var list = chart.getAttribute("data-view") !== "list";
      chart.setAttribute("data-view", list ? "list" : "map");
      t.setAttribute("aria-pressed", list ? "true" : "false");
    });
  });

  /* ---------- survey ---------- */
  var form = document.querySelector(".survey-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.querySelector(".form-msg");
      var data = new FormData(form);
      if (!data.get("q1") || !data.get("q2")) {
        msg.textContent = "Please answer Questions 1 and 2.";
        return;
      }
      var endpoint = form.getAttribute("data-endpoint");
      var lines = [
        "Question 1 — On the whole, this course has prepared me to engage in civil discourse.: " + data.get("q1"),
        "Question 2 — I would recommend this course to people interested in civil discourse.: " + data.get("q2"),
        "Question 3 — Please provide any additional feedback here.: " + (data.get("q3") || "")
      ];
      function finish() {
        msg.textContent = "Thank you!";
        setDone("survey", true);
        track("survey_submit");
      }
      if (endpoint) {
        fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error(); finish(); })
          .catch(function () { msg.textContent = "Something went wrong. Please try again."; });
      } else {
        var to = form.getAttribute("data-mailto");
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent("4Cs of Civil Discourse — Survey") +
          "&body=" + encodeURIComponent(lines.join("\n\n"));
        finish();
      }
    });
  }

  /* ---------- PDF viewer ---------- */
  var pdfm = document.getElementById("pdfm");
  var lastFocus = null;
  function closePdf() {
    pdfm.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () { pdfm.hidden = true; pdfm.querySelector(".pdfm-frame").removeAttribute("src"); }, 350);
    if (lastFocus) lastFocus.focus();
  }
  var mobile = window.matchMedia("(max-width: 700px)");
  document.querySelectorAll("a.pdf-view").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!pdfm || mobile.matches) { a.setAttribute("target", "_blank"); return; } // phones: open in new tab
      e.preventDefault();
      lastFocus = a;
      var href = a.getAttribute("href");
      var names = { "4Cs_Verification.pdf": "4Cs Verification of Completion", "4Cs_revised_mark_flyer_24MAY2023.pdf": "The 4Cs" };
      pdfm.querySelector(".pdfm-title").textContent = names[href.split("/").pop()] || a.textContent.trim();
      pdfm.querySelector(".pdfm-dl").setAttribute("href", href);
      pdfm.querySelector(".pdfm-open").setAttribute("href", href);
      pdfm.querySelector(".pdfm-frame").setAttribute("src", href);
      pdfm.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(function () { pdfm.classList.add("is-open"); pdfm.querySelector("[data-pclose].icon-btn").focus(); });
    });
  });
  if (pdfm) {
    pdfm.querySelectorAll("[data-pclose]").forEach(function (el) { el.addEventListener("click", closePdf); });
    document.addEventListener("keydown", function (e) {
      if (pdfm.hidden) return;
      if (e.key === "Escape") closePdf(); else trapFocus(pdfm.querySelector(".pdfm-panel"), e);
    });
  }

  /* ---------- quiz ---------- */
  var qform = document.querySelector(".quiz-form");
  if (qform) {
    var KEYS = window.QUIZ_KEY || [];
    var need = parseFloat(qform.getAttribute("data-pass")) || KEYS.length;
    var res = qform.querySelector(".quiz-result");
    function showBest() {
      if (typeof state.quizBest === "number") {
        res.innerHTML = "Kept score (highest): <strong>" + state.quizBest + " out of " + KEYS.length + "</strong>";
      }
    }
    showBest();
    qform.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(qform), score = 0, answered = 0;
      KEYS.forEach(function (k, i) {
        var v = fd.get("q" + i);
        if (v !== null) answered++;
        if (String(v) === String(k)) score++;
      });
      if (answered < KEYS.length) {
        res.textContent = "Please answer all " + KEYS.length + " questions before submitting.";
        return;
      }
      state.quizBest = Math.max(score, state.quizBest || 0);
      save(state);
      var msg = "Score for this attempt: <strong>" + score + " out of " + KEYS.length + "</strong>";
      if (state.quizBest !== score) msg += " · Kept score (highest): " + state.quizBest + " out of " + KEYS.length;
      res.innerHTML = msg;
      res.classList.toggle("is-pass", score >= need);
      track("quiz_submit", { score: score });
      if (score >= need) setDone("4cs-quiz", true);
    });
  }

  /* ---------- YouTube players + watch time ---------- */
  var DKEY = "cehv-4cs-durations-v1";
  var durs = {};
  try { durs = JSON.parse(localStorage.getItem(DKEY)) || {}; } catch (e) {}
  var yts = Array.prototype.slice.call(document.querySelectorAll(".embed--yt"));
  function fmt(min) { return min < 1 ? "<1" : String(Math.round(min)); }
  function updateTime() {
    var el = document.querySelector(".pt-video");
    if (!el || !yts.length) return;
    var total = 0, known = 0;
    yts.forEach(function (f) {
      var id = f.getAttribute("data-yt"), st = +f.getAttribute("data-start") || 0;
      if (durs[id]) { known++; total += Math.max(0, durs[id] - st); }
    });
    var n = +el.getAttribute("data-n");
    if (known === yts.length && n === yts.length) {
      el.textContent = fmt(total / 60) + " min video";
      var r = +document.querySelector(".pt-read").getAttribute("data-min");
      var t = document.querySelector(".pt-total");
      t.hidden = false;
      t.textContent = "≈ " + Math.round(r + total / 60) + " min total";
    }
  }
  updateTime();
  var canEmbed = /^https?:$/.test(location.protocol);
  if (yts.length && canEmbed) {
    window.onYouTubeIframeAPIReady = function () {
      yts.forEach(function (f) {
        var frame = f.querySelector(".embed-frame");
        var facade = frame.querySelector(".yt-facade");
        var host = document.createElement("div");
        frame.appendChild(host);
        var id = f.getAttribute("data-yt");
        /* global YT */
        new YT.Player(host, {
          videoId: id,
          host: "https://www.youtube-nocookie.com",
          playerVars: { start: +f.getAttribute("data-start") || 0, rel: 0, playsinline: 1, modestbranding: 1, cc_load_policy: 1, cc_lang_pref: "en", hl: "en" },
          events: {
            onReady: function (ev) {
              facade.style.display = "none";
              try { ev.target.getIframe().setAttribute("title", facade.getAttribute("data-title") || "Video"); } catch (e) {}
              var d = ev.target.getDuration();
              if (d) { durs[id] = Math.round(d); try { localStorage.setItem(DKEY, JSON.stringify(durs)); } catch (e) {} updateTime(); }
            },
            onError: function () {
              var ifr = frame.querySelector("iframe"); if (ifr) ifr.remove();
              facade.style.display = "";
            }
          }
        });
      });
    };
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }
})();
