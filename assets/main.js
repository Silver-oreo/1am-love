/* Between Us, After — shared behaviour */
(function () {
  "use strict";

  /* ---------- theme ---------- */
  var root = document.documentElement;
  function paintToggle() {
    var b = document.querySelector(".theme-toggle");
    if (!b) return;
    var paper = root.getAttribute("data-theme") === "paper";
    b.textContent = paper ? "☾" : "☀";
    b.setAttribute("aria-label", paper ? "밤 모드로 보기" : "종이 모드로 보기");
    b.setAttribute("title", paper ? "밤 모드" : "종이 모드");
  }
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    paintToggle();
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "paper" ? "night" : "paper";
      if (next === "night") root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", next);
      try { localStorage.setItem("1am-theme", next); } catch (e) {}
      paintToggle();
    });
  }

  /* ---------- reading progress ---------- */
  var bar = document.getElementById("progress");
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
      bar.style.width = Math.min(100, Math.max(0, p * 100)) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- table of contents drawer ---------- */
  var rootEl = document.documentElement;
  var menuBtn = document.querySelector(".menu-toggle");
  var drawer = document.getElementById("site-drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  if (menuBtn && drawer) {
    var setDrawer = function (on) {
      if (on) rootEl.classList.add("drawer-open");
      else rootEl.classList.remove("drawer-open");
      menuBtn.setAttribute("aria-expanded", on ? "true" : "false");
      drawer.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) {
        var c = drawer.querySelector(".drawer-close");
        if (c) try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); }
      } else if (document.activeElement && drawer.contains(document.activeElement)) {
        try { menuBtn.focus({ preventScroll: true }); } catch (e) { menuBtn.focus(); }
      }
    };
    menuBtn.addEventListener("click", function () {
      setDrawer(!rootEl.classList.contains("drawer-open"));
    });
    if (backdrop) backdrop.addEventListener("click", function () { setDrawer(false); });
    var closeBtn = drawer.querySelector(".drawer-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && rootEl.classList.contains("drawer-open")) setDrawer(false);
    });
    drawer.addEventListener("click", function (e) {
      var t = e.target;
      while (t && t !== drawer) {
        if (t.tagName === "A") { setDrawer(false); break; }
        t = t.parentNode;
      }
    });
    var openers = document.querySelectorAll("[data-menu-open]");
    for (var oi = 0; oi < openers.length; oi++) {
      openers[oi].addEventListener("click", function (e) {
        e.preventDefault();
        setDrawer(true);
      });
    }
  }

  /* ---------- one-line notes (browser only) ---------- */
  var form = document.getElementById("note-form");
  if (form) {
    var ep = form.getAttribute("data-ep") || "ep";
    var key = "1am-notes:" + ep;
    var list = document.getElementById("note-list");
    var nameEl = form.querySelector("input[name=who]");
    var textEl = form.querySelector("textarea[name=note]");

    function load() {
      try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
    }
    function save(items) {
      try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) {}
    }
    function fmt(iso) {
      var d = new Date(iso);
      if (isNaN(d)) return "";
      var mm = String(d.getMonth() + 1).padStart(2, "0");
      var dd = String(d.getDate()).padStart(2, "0");
      var hh = String(d.getHours()).padStart(2, "0");
      var mi = String(d.getMinutes()).padStart(2, "0");
      return mm + "." + dd + " " + hh + ":" + mi;
    }
    function render() {
      if (!list) return;
      var items = load();
      list.innerHTML = "";
      if (!items.length) {
        var empty = document.createElement("p");
        empty.className = "hint";
        empty.textContent = (document.documentElement.getAttribute("lang") === "ja")
          ? "まだ残された一文はありません。この話を閉じる前に、一行だけ置いていってください。"
          : "아직 남겨진 문장이 없습니다. 이 화를 덮기 전에, 한 줄만 두고 가세요.";
        list.appendChild(empty);
        return;
      }
      items.slice().reverse().forEach(function (it) {
        var d = document.createElement("div");
        d.className = "comment-item";
        var who = document.createElement("div");
        who.className = "who";
        who.textContent = it.who || "지나가던 밤";
        var txt = document.createElement("div");
        txt.className = "txt";
        txt.textContent = it.text;
        var when = document.createElement("div");
        when.className = "when";
        when.textContent = fmt(it.at);
        d.appendChild(who); d.appendChild(txt); d.appendChild(when);
        list.appendChild(d);
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = (textEl.value || "").trim();
      if (!text) { textEl.focus(); return; }
      var items = load();
      items.push({
        who: (nameEl.value || "").trim().slice(0, 20),
        text: text.slice(0, 300),
        at: new Date().toISOString()
      });
      save(items);
      textEl.value = "";
      render();
    });
    render();
    window.__buaNotesRender = render;
  }
})();

/* ---------- language: 한국어 / 日本語 ---------- */
(function () {
  var KEY = "1am-lang";
  var q = new URLSearchParams(location.search);
  var lang = q.get("lang");
  if (lang !== "ja" && lang !== "ko") {
    try { lang = localStorage.getItem(KEY); } catch (e) { lang = null; }
  }
  if (lang !== "ja") lang = "ko";
  /* pages without a language switch (Season 1, contact, privacy) stay Korean */
  if (!document.querySelector(".lang-switch") && !document.querySelector("[data-ja]")) lang = "ko";

  function applyJa(on) {
    document.documentElement.setAttribute("lang", on ? "ja" : "ko");
    var nodes = document.querySelectorAll("[data-ja]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], tag = el.tagName;
      if (tag === "META") {
        if (el.dataset.koContent === undefined) el.dataset.koContent = el.getAttribute("content") || "";
        el.setAttribute("content", on ? el.dataset.ja : el.dataset.koContent);
      } else if (tag === "TITLE") {
        if (el.dataset.koText === undefined) el.dataset.koText = el.textContent;
        el.textContent = on ? el.dataset.ja : el.dataset.koText;
      } else {
        if (el.dataset.koHtml === undefined) el.dataset.koHtml = el.innerHTML;
        el.innerHTML = on ? el.dataset.ja : el.dataset.koHtml;
      }
    }
    var ph = document.querySelectorAll("[data-ja-ph]");
    for (var j = 0; j < ph.length; j++) {
      var f = ph[j];
      if (f.dataset.koPh === undefined) f.dataset.koPh = f.getAttribute("placeholder") || "";
      f.setAttribute("placeholder", on ? f.dataset.jaPh : f.dataset.koPh);
    }
    var btns = document.querySelectorAll(".lang-switch button");
    for (var k = 0; k < btns.length; k++) {
      var b = btns[k], active = b.getAttribute("data-lang") === (on ? "ja" : "ko");
      if (active) b.classList.add("on"); else b.classList.remove("on");
      b.setAttribute("aria-pressed", active ? "true" : "false");
    }
    if (typeof window.__buaNotesRender === "function") window.__buaNotesRender();
  }

  function go(next) {
    try { localStorage.setItem(KEY, next); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (next === "ja") u.searchParams.set("lang", "ja");
      else u.searchParams.delete("lang");
      history.replaceState(null, "", u.toString());
    } catch (e) {}
    applyJa(next === "ja");
  }

  var sw = document.querySelectorAll(".lang-switch button");
  for (var i = 0; i < sw.length; i++) {
    sw[i].addEventListener("click", function () { go(this.getAttribute("data-lang")); });
  }
  applyJa(lang === "ja");
})();

