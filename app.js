/* Wholesale catalogue (IN STOCK lists): search, category filter, sort, Windows-style views, photo viewer,
   pages of 50 / 100 / 200 products (v5: the product list comes from data.js, only one page is drawn at a time).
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
  var listEl = $("list"), none = $("none"), cntEn = $("cnt-en"), cntAr = $("cnt-ar"), pgTop = $("pg-top"), pgBot = $("pg-bot");
  var P = main.getAttribute("data-p") || "";            /* "../" on a salesman's page */

  /* ---- the products (data.js) ---- */
  var DATA = window.WC_DATA || { groups: [], items: [] }, GROUPS = DATA.groups;
  /* v9: a low price item is [.., Low Price Items, w, h, its own category]: it sits in the Low Price section (g), its card
     names its own category (g2), and that category's chip finds it too */
  var cards = DATA.items.map(function (r, i) {
    var g2 = r[6] || r[3], gn = GROUPS[g2 - 1] || ["", ""], gl = GROUPS[r[3] - 1] || ["", ""], fn = ("000" + r[0]).slice(-4) + ".webp";
    var c = { n: r[0], i: i, g: r[3], g2: g2, lp: !!r[6], cd: r[1], en: r[2], cen: gn[0], car: gn[1], w: r[4], h: r[5],
      img: P + "i/" + fn, th: P + "t/" + fn, el: null, a: null, ok: true };
    c.key = norm(c.cd + " " + c.cd.replace(/-/g, "") + " " + c.en + " " + c.cen + " " + c.car + (c.lp ? " " + gl[0] + " " + gl[1] : ""));
    return c;
  });
  var byEl = new Map();
  function esc(t) { return String(t).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  /* v8 prices: admin page only, after the password (admin.js hands them over); { n: [item no., price, unit, pcs] } */
  var PR = null, PRV = 1;
  /* v9: low price items show a price only from a prices file that has the low price lists (v2), never an older price */
  function priceOf(c) { var p = PR && PR[c.n]; if (c.lp && PRV < 2) return null; return p && p[0] === c.cd ? p : null; }
  function priceHtml(c) {
    var p = priceOf(c);
    return p ? '<p class="pr" dir="ltr"><span class="pp"><b>' + esc(p[1]) + '</b> / ' + esc(p[2]) + '</span><span class="pq">PCS ' +
      esc(p[3]) + '</span></p>' : "";
  }
  function cardEl(c) {                                   /* a card is made the first time its page is shown */
    if (c.el) return c.el;
    var li = d.createElement("li");
    li.className = "card"; li.setAttribute("data-n", c.n); li.setAttribute("data-g", c.g);
    li.innerHTML = '<a class="ph" href="' + esc(c.img) + '"><img src="' + esc(c.th) + '" width="' + c.w + '" height="' + c.h +
      '" loading="lazy" decoding="async" alt="' + esc(c.cd + " " + c.en) + '"></a><div class="nm"><p class="cd">' + esc(c.cd) +
      '</p><p class="en">' + esc(c.en) + '</p>' + priceHtml(c) + '<p class="ct"><span class="ce">' + esc(c.cen) + '</span><span class="sep"> \u00b7 </span>' +
      '<span class="ca" lang="ar" dir="rtl">' + esc(c.car) + '</span></p></div>';
    c.el = li; c.a = li.firstChild; byEl.set(li, c);
    return li;
  }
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
  if (hm && GROUPS[+hm[1] - 1]) st.g = +hm[1];
  var PERS = [50, 100, 200], per = +(store.get("per") || 50), page = 1;
  if (PERS.indexOf(per) < 0) per = 50;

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
    var top = barH(), from = (page - 1) * per, to = Math.min(seq.length, from + per);
    for (var k = from; k < to; k++) if (seq[k].el && seq[k].el.getBoundingClientRect().bottom > top) return seq[k];
    return null;
  }

  /* ---- filter + sort + draw ---- */
  var seq = [], counts = {};
  function pages() { return Math.max(1, Math.ceil(seq.length / per)); }
  /* filter + sort the whole list, then show page 1 */
  function render() {
    var terms = norm(st.q).split(" ").filter(Boolean);
    var list = st.sort === "cat" ? cards : cards.slice().sort(CMP[st.sort]);
    counts = {};
    seq = list.filter(function (c) {
      var ok = !st.g || c.g === st.g || c.g2 === st.g;
      for (var k = 0; ok && k < terms.length; k++) ok = c.key.indexOf(terms[k]) >= 0;
      c.ok = ok;
      if (ok) counts[c.g] = (counts[c.g] || 0) + 1;
      return ok;
    });
    page = 1;
    draw();
  }
  /* draw the current page only */
  function draw() {
    var np = pages();
    if (page > np) page = np;
    if (page < 1) page = 1;
    var from = (page - 1) * per, part = seq.slice(from, from + per), frag = d.createDocumentFragment();
    if (st.sort === "cat") {                             /* category headings inside the page */
      var ul = null, g = -1;
      part.forEach(function (c) {
        if (c.g !== g) {
          g = c.g;
          var gn = GROUPS[g - 1] || ["", ""], sec = d.createElement("section");
          sec.innerHTML = '<h2><span class="en">' + esc(gn[0]) + '</span><span class="ar" lang="ar" dir="rtl">' + esc(gn[1]) +
            '</span><em>' + fmt(counts[g] || 0) + '</em></h2><ul class="grid"></ul>';
          ul = sec.lastChild;
          frag.appendChild(sec);
        }
        ul.appendChild(cardEl(c));
      });
    } else {
      var flat = d.createElement("ul");
      flat.className = "grid"; flat.id = "flat";
      part.forEach(function (c) { flat.appendChild(cardEl(c)); });
      frag.appendChild(flat);
    }
    listEl.textContent = "";
    listEl.appendChild(frag);
    var shown = seq.length;
    none.hidden = shown > 0;
    var range = shown ? fmt(from + 1) + "\u2013" + fmt(from + part.length) : "0";
    if (shown === TOTAL) { cntEn.textContent = range + " of " + fmt(TOTAL) + " products"; cntAr.textContent = "\u2066" + range + "\u2069 من " + TOTAL + " منتج"; }
    else { cntEn.textContent = range + " of " + fmt(shown) + " found (" + fmt(TOTAL) + " products)"; cntAr.textContent = "\u2066" + range + "\u2069 من " + shown + " نتيجة"; }
    pager(pgTop, true);
    pager(pgBot, false);
  }
  /* page buttons: Previous 1 ... 4 5 [6] 7 8 ... 99 Next  (phone: Previous  Page 6 of 99  Next) */
  function pager(el, top) {
    var np = pages(), h = "";
    if (!seq.length) { el.innerHTML = ""; return; }
    if (top) {
      h += '<div class="per" role="group" aria-label="Products per page"><span class="pl"><span>Per page</span><span lang="ar">لكل صفحة</span></span>';
      PERS.forEach(function (k) { h += '<button type="button" data-per="' + k + '" aria-pressed="' + (k === per) + '">' + k + '</button>'; });
      h += '</div>';
    }
    if (np > 1) {
      var b = function (v, label, cls, dis, aria) {
        return '<button type="button" class="' + cls + '" data-pg="' + v + '"' + (dis ? " disabled" : "") + (aria ? ' aria-label="' + aria + '"' : "") +
          (v === page ? ' aria-current="page"' : "") + '>' + label + '</button>';
      };
      h += '<nav class="pnav" aria-label="Pages">' + b("prev", "\u2039 Prev", "prev", page <= 1, "Previous page");
      var last = 0;
      for (var k = 1; k <= np; k++) {
        if (k === 1 || k === np || Math.abs(k - page) <= 2) {
          if (last && k - last > 1) h += '<span class="gap">\u2026</span>';
          h += b(k, fmt(k), "num", false, "Page " + k);
          last = k;
        }
      }
      h += '<span class="pinfo" aria-hidden="true">' + fmt(page) + ' / ' + fmt(np) + '</span>';
      h += b("next", "Next \u203a", "next", page >= np, "Next page") + '</nav>';
    }
    el.innerHTML = h;
  }
  function onPager(e) {
    var btn = e.target.closest("button");
    if (!btn || btn.disabled) return;
    var where = this, k = btn.getAttribute("data-per"), v = btn.getAttribute("data-pg"), again = k ? '[data-per="' + k + '"]' : '[data-pg="' + v + '"]';
    if (k) {
      var first = (page - 1) * per;                      /* keep the first product of this page on the new page */
      per = +k; store.set("per", k);
      page = Math.floor(first / per) + 1;
    } else if (v === "prev") page--;
    else if (v === "next") page++;
    else page = +v;
    draw();
    toTopOfList();
    var f = where.querySelector(again + ":not(:disabled)");
    if (f) { try { f.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
  }
  pgTop.addEventListener("click", onPager);
  pgBot.addEventListener("click", onPager);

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
    lbN = $("lbn"), lbPrev = $("lbprev"), lbNext = $("lbnext"), lbClose = $("lbx"), lbWa = $("lbwa"), lbPr = $("lbpr");
  var WA = lbWa ? lbWa.getAttribute("data-wa") : "";
  var cur = -1, lastFocus = null, pushed = false;
  function showLB() {
    var c = seq[cur];
    lbImg.src = c.img; lbImg.alt = c.cd + " " + c.en;
    lbCd.textContent = c.cd; lbEn.textContent = c.en;
    lbCt.textContent = c.cen + " · " + c.car;
    if (lbPr) { var p = priceOf(c); lbPr.hidden = !p; lbPr.textContent = p ? p[1] + " / " + p[2] + "  ·  PCS " + p[3] : ""; }
    lbN.textContent = fmt(cur + 1) + " / " + fmt(seq.length);
    lbPrev.disabled = cur <= 0; lbNext.disabled = cur >= seq.length - 1;
    /* v5: WhatsApp message names the item shown */
    if (lbWa && WA) lbWa.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello, I am interested in item " + c.cd + " - " + c.en +
      " (wholesale catalogue).\n\u0645\u0631\u062d\u0628\u0627\u060c \u0623\u0631\u063a\u0628 \u0641\u064a \u0627\u0644\u0635\u0646\u0641 \u0631\u0642\u0645 " + c.cd + " \u0645\u0646 \u0643\u062a\u0627\u0644\u0648\u062c \u0627\u0644\u062c\u0645\u0644\u0629.");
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
      var want = Math.floor(cur / per) + 1;              /* the viewer may have moved on to another page */
      if (want !== page) { page = want; draw(); }
      var r = c.el.getBoundingClientRect();
      if (r.top < barH() || r.bottom > window.innerHeight) scrollToCard(c);
      lastFocus = c.a;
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
        var f = [lbClose, lbPrev, lbNext, lbWa].filter(function (b) { return b && !b.disabled; });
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

  /* ---- prices (admin page): admin.js calls this after the right password; the cards are made again with the price ---- */
  window.WC_PRICES_SET = function (map, v) {
    PR = map || null; PRV = +v || 1;
    cards.forEach(function (c) { if (c.el) { byEl.delete(c.el); c.el = null; c.a = null; } });
    body.classList.toggle("pon", !!PR);
    draw();
    if (!lb.hidden && seq[cur]) showLB();
  };

  /* ---- start ---- */
  /* the viewer adds a history step (Back closes it); the browser must not jump back to an old scroll spot when it goes */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (err) { /* ignore */ }
  root.classList.add("js");
  window.addEventListener("resize", setBarVar);
  setView(st.view, false);
  sortSel.value = st.sort;
  markHead();
  markChips(true);
  render();
  setBarVar();
})();
