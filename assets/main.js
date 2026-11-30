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
        empty.textContent = "아직 남겨진 문장이 없습니다. 이 화를 덮기 전에, 한 줄만 두고 가세요.";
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
  }
})();
