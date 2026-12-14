/* Wholesale catalogue (IN STOCK lists): search, category filter, sort, Windows-style views, photo viewer.
   Works only on the page itself: no data is sent anywhere, nothing is loaded from other sites. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (id) { return d.getElementById(id); };
  var store = {
    get: function (k) { try { return localStorage.getItem("wc." + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("wc." + k, v); } catch (e) { /* private mode */ } }
  };
  var VIEWS = ["xl", "l", "m", "s", "list", "det", "tile", "cont"];
  var SORTS = ["cat", "code-a", "code-d", "en-a", "en-d"];
  function pick(v, list, def) { return list.indexOf(v) >= 0 ? v : def; }

  /* search text: lower case, no accents / Arabic diacritics, one form of alef / ya / ta marbuta, Arabic digits -> 0-9 */
  function norm(s) {
    s = String(s || "").toLowerCase();
    if (s.normalize) s = s.normalize("NFKD");
    s = s.replace(/[̀-ًͯ-ٰٟـ]/g, "")
      .replace(/[آأإٱ]/g, "ا").replace(/ى/g, "ي")
      .replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x6f0); });
    return s.replace(/[^0-9a-z؀-ۿ]+/g, " ").trim();
  }

  var main = d.querySelector("main"), bar = d.querySelector(".bar");
  var flat = $("flat"), none = $("none"), cntEn = $("cnt-en"), cntAr = $("cnt-ar");

  /* ---- read the products from the page ---- */
  var sections = [], secByG = {};
  [].forEach.call(main.querySelectorAll("section"), function (sec) {
    var s = { el: sec, em: sec.querySelector("h2 em"), g: +sec.id.slice(1), n: 0 };
    sections.push(s); secByG[s.g] = s;
  });
  var cards = [], byEl = new Map();
  [].forEach.call(main.querySelectorAll("li.card"), function (li, i) {
    var t = function (sel) { var e = li.querySelector(sel); return e ? e.textContent.trim() : ""; };
    var a = li.querySelector("a.ph");
    var c = {
      el: li, i: i, g: +li.getAttribute("data-g"), home: li.parentNode,
      cd: t(".nm .cd"), en: t(".nm .en"), cen: t(".ct .ce"), car: t(".ct .ca"),
      img: a.getAttribute("href"), a: a, ok: true
    };
    c.key = norm(c.cd + " " + c.cd.replace(/-/g, "") + " " + c.en + " " + c.cen + " " + c.car);
    cards.push(c); byEl.set(li, c);
  });
  var TOTAL = cards.length;
  var fmt = function (n) { return n.toLocaleString("en-US"); };

  var col = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  var CMP = {
    "code-a": function (a, b) { return col.compare(a.cd, b.cd) || a.i - b.i; },
    "code-d": function (a, b) { return col.compare(b.cd, a.cd) || a.i - b.i; },
    "en-a": function (a, b) { return col.compare(a.en, b.en) || col.compare(a.cd, b.cd); },
    "en-d": function (a, b) { return col.compare(b.en, a.en) || col.compare(a.cd, b.cd); }
  };

  var st = { q: "", g: 0, sort: pick(store.get("sort2"), SORTS, "cat"), view: pick(store.get("view"), VIEWS, "l") };
  var hm = /^#g(\d+)$/.exec(location.hash);
  if (hm && secByG[+hm[1]]) st.g = +hm[1];

  /* ---- layout helpers ---- */
  function barH() { return bar.offsetHeight; }
  function setBarVar() { root.style.setProperty("--bar", barH() + "px"); }
  function jump(y) {
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = "";
  }
  function mainTop() { return main.getBoundingClientRect().top + window.pageYOffset - barH() - 4; }
  function toTopOfList() { var y = mainTop(); if (window.pageYOffset > y) jump(y); }
  function scrollToCard(c) { jump(c.el.getBoundingClientRect().top + window.pageYOffset - barH() - 10); }
  function firstVisibleCard() {
    var top = barH();
    for (var k = 0; k < seq.length; k++) if (seq[k].el.getBoundingClientRect().bottom > top) return seq[k];
    return null;
  }

  /* ---- filter + sort + draw ---- */
  var seq = [], grouped = true;
  function render() {
    var terms = norm(st.q).split(" ").filter(Boolean), shown = 0;
    cards.forEach(function (c) {
      var ok = !st.g || c.g === st.g;
      for (var k = 0; ok && k < terms.length; k++) ok = c.key.indexOf(terms[k]) >= 0;
      c.ok = ok;
      if (ok) shown++;
    });
    if (st.sort === "cat") {
      if (!grouped) { cards.forEach(function (c) { c.home.appendChild(c.el); }); grouped = true; }
      flat.hidden = true;
      sections.forEach(function (s) { s.n = 0; });
      cards.forEach(function (c) { c.el.hidden = !c.ok; if (c.ok) secByG[c.g].n++; });
      sections.forEach(function (s) { s.el.hidden = !s.n; s.em.textContent = fmt(s.n); });
      seq = cards.filter(function (c) { return c.ok; });
    } else {
      var list = cards.slice().sort(CMP[st.sort]), frag = d.createDocumentFragment();
      list.forEach(function (c) { c.el.hidden = !c.ok; frag.appendChild(c.el); });
      flat.appendChild(frag);
      grouped = false;
      flat.hidden = false;
      sections.forEach(function (s) { s.el.hidden = true; });
      seq = list.filter(function (c) { return c.ok; });
    }
    none.hidden = shown > 0;
    if (shown === TOTAL) { cntEn.textContent = fmt(TOTAL) + " products"; cntAr.textContent = TOTAL + " منتج"; }
    else { cntEn.textContent = "Showing " + fmt(shown) + " of " + fmt(TOTAL); cntAr.textContent = "عرض " + shown + " من " + TOTAL; }
  }

  /* ---- category chips (filter) ---- */
  var chipsWrap = d.querySelector(".chips .wrap");
  var allChip = d.createElement("a");
  allChip.href = "#";
  allChip.className = "all";
  var s1 = d.createElement("span"); s1.textContent = "All";
  var s2 = d.createElement("span"); s2.lang = "ar"; s2.textContent = "الكل";
  allChip.appendChild(s1); allChip.appendChild(s2);
  chipsWrap.insertBefore(allChip, chipsWrap.firstChild);
  var chips = [].slice.call(chipsWrap.querySelectorAll("a"));
  chips.forEach(function (a) { a.setAttribute("data-g", a === allChip ? "0" : a.getAttribute("href").slice(2)); });
  function markChips(center) {
    chips.forEach(function (a) {
      var on = +a.getAttribute("data-g") === st.g;
      a.classList.toggle("on", on);
      if (on) {
        a.setAttribute("aria-current", "true");
        if (center) chipsWrap.scrollLeft = a.offsetLeft - (chipsWrap.clientWidth - a.offsetWidth) / 2;
      } else a.removeAttribute("aria-current");
    });
  }
  chipsWrap.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    st.g = +a.getAttribute("data-g");
    try { history.replaceState(history.state, "", st.g ? "#g" + st.g : location.pathname + location.search); } catch (err) { /* ignore */ }
    markChips(true); render(); toTopOfList();
  });

  /* ---- search ---- */
  var q = $("q"), qx = $("qx"), tmr = 0;
  function runSearch() { st.q = q.value; render(); toTopOfList(); }
  q.addEventListener("input", function () {
    qx.hidden = !q.value;
    clearTimeout(tmr);
    tmr = setTimeout(runSearch, 150);
  });
  q.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { clearTimeout(tmr); runSearch(); q.blur(); }
    else if (e.key === "Escape" && q.value) { e.preventDefault(); q.value = ""; qx.hidden = true; runSearch(); }
  });
  qx.addEventListener("click", function () { q.value = ""; qx.hidden = true; runSearch(); q.focus(); });
  $("none-clear").addEventListener("click", function () {
    q.value = ""; qx.hidden = true; st.q = ""; st.g = 0;
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch (err) { /* ignore */ }
    markChips(true); render(); toTopOfList();
  });

  /* ---- sort (menu + Details column headings) ---- */
  var sortSel = $("sort"), dhead = $("dhead");
  function markHead() {
    [].forEach.call(dhead.querySelectorAll("button[data-col]"), function (b) {
      var c = b.getAttribute("data-col"), dir = "";
      if (c === "cat") dir = st.sort === "cat" ? "asc" : "";
      else dir = st.sort === c + "-a" ? "asc" : st.sort === c + "-d" ? "desc" : "";
      b.setAttribute("data-dir", dir);
    });
  }
  function setSort(v) {
    st.sort = v; sortSel.value = v; store.set("sort2", v);
    markHead(); render(); toTopOfList();
  }
  sortSel.addEventListener("change", function () { setSort(sortSel.value); });
  dhead.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-col]");
    if (!b) return;
    var c = b.getAttribute("data-col");
    setSort(c === "cat" ? "cat" : (st.sort === c + "-a" ? c + "-d" : c + "-a"));
  });

  /* ---- view menu (Windows-style) ---- */
  var vbtn = $("vbtn"), vmenu = $("vmenu"), vicon = $("vicon");
  var vitems = [].slice.call(vmenu.querySelectorAll("button[data-view]"));
  function setView(v, keep) {
    var anchor = keep && window.pageYOffset > mainTop() ? firstVisibleCard() : null;
    st.view = v; body.setAttribute("data-view", v); store.set("view", v);
    vitems.forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-view") === v ? "true" : "false"); });
    var src = vmenu.querySelector('button[data-view="' + v + '"] svg');
    while (vicon.firstChild) vicon.removeChild(vicon.firstChild);
    if (src) vicon.appendChild(src.cloneNode(true));
    if (anchor) scrollToCard(anchor);
  }
  function openMenu() {
    vmenu.hidden = false; vbtn.setAttribute("aria-expanded", "true");
    (vmenu.querySelector('button[data-view][aria-checked="true"]') || vitems[0]).focus();
  }
  function closeMenu(focusBtn) {
    if (vmenu.hidden) return;
    vmenu.hidden = true; vbtn.setAttribute("aria-expanded", "false");
    if (focusBtn) vbtn.focus();
  }
  vbtn.addEventListener("click", function () { if (vmenu.hidden) openMenu(); else closeMenu(false); });
  vmenu.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-view]");
    if (!b) return;
    setView(b.getAttribute("data-view"), true);
    closeMenu(true);
  });
  vmenu.addEventListener("keydown", function (e) {
    var i = vitems.indexOf(d.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); vitems[(i + 1) % vitems.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); vitems[(i - 1 + vitems.length) % vitems.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); vitems[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); vitems[vitems.length - 1].focus(); }
    else if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
    else if (e.key === "Tab") closeMenu(false);
  });
  d.addEventListener("click", function (e) { if (!vmenu.hidden && !e.target.closest(".vw")) closeMenu(false); });

  /* ---- photo viewer (large photo) ---- */
  var lb = $("lb"), lbFig = $("lbfig"), lbImg = $("lbimg"), lbCd = $("lbcd"), lbEn = $("lben"), lbCt = $("lbct"),
    lbN = $("lbn"), lbPrev = $("lbprev"), lbNext = $("lbnext"), lbClose = $("lbx");
  var cur = -1, lastFocus = null, pushed = false;
  function showLB() {
    var c = seq[cur];
    lbImg.src = c.img; lbImg.alt = c.cd + " " + c.en;
    lbCd.textContent = c.cd; lbEn.textContent = c.en;
    lbCt.textContent = c.cen + " · " + c.car;
    lbN.textContent = fmt(cur + 1) + " / " + fmt(seq.length);
    lbPrev.disabled = cur <= 0; lbNext.disabled = cur >= seq.length - 1;
    [cur - 1, cur + 1].forEach(function (k) { if (seq[k]) (new Image()).src = seq[k].img; });
  }
  function openLB(c) {
    cur = seq.indexOf(c);
    if (cur < 0) return;
    lastFocus = c.a;
    showLB();
    lb.hidden = false; root.classList.add("lbopen");
    if (!pushed) { try { history.pushState({ lb: 1 }, ""); pushed = true; } catch (err) { /* ignore */ } }
    lbClose.focus();
  }
  function closeLB(fromHistory) {
    if (lb.hidden) return;
    lb.hidden = true; root.classList.remove("lbopen");
    if (pushed) { pushed = false; if (!fromHistory) history.back(); }
    var c = seq[cur];
    if (c) {
      var r = c.el.getBoundingClientRect();
      if (r.top < barH() || r.bottom > window.innerHeight) scrollToCard(c);
    }
    if (lastFocus) { try { lastFocus.focus({ preventScroll: true }); } catch (err) { lastFocus.focus(); } }
  }
  function step(k) { var n = cur + k; if (n < 0 || n >= seq.length) return; cur = n; showLB(); }
  window.addEventListener("popstate", function () { if (pushed) { pushed = false; closeLB(true); } });
  main.addEventListener("click", function (e) {
    var li = e.target.closest("li.card");
    if (!li || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openLB(byEl.get(li));
  });
  lbClose.addEventListener("click", function () { closeLB(false); });
  lbPrev.addEventListener("click", function () { step(-1); });
  lbNext.addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbFig) closeLB(false); });
  var x0 = null, y0 = 0;
  lbFig.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
  lbFig.addEventListener("pointercancel", function () { x0 = null; });
  lbFig.addEventListener("pointerup", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });

  /* ---- keyboard ---- */
  d.addEventListener("keydown", function (e) {
    if (!lb.hidden) {
      if (e.key === "Escape") { e.preventDefault(); closeLB(false); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "Tab") {
        var f = [lbClose, lbPrev, lbNext].filter(function (b) { return !b.disabled; });
        var i = f.indexOf(d.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    var tag = (d.activeElement && d.activeElement.tagName) || "";
    if (e.key === "/" && !/^(INPUT|SELECT|TEXTAREA)$/.test(tag)) { e.preventDefault(); q.focus(); }
  });

  /* ---- back to top ---- */
  var tt = $("totop"), ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; tt.classList.toggle("show", window.pageYOffset > 900); });
  }, { passive: true });
  tt.addEventListener("click", function () { window.scrollTo(0, 0); });

  /* ---- start ---- */
  root.classList.add("js");
  window.addEventListener("resize", setBarVar);
  setView(st.view, false);
  sortSel.value = st.sort;
  markHead();
  markChips(true);
  render();
  setBarVar();
})();
