/* Wholesale catalogue page (v10 - a page of the Arwa Wholesale website): search, category chips, sort, 8 views, pages of
   50 / 100 / 200, photo viewer (zoom, swipe, keyboard, Back closes it), quote list buttons, selling price + VAT on every page (v14),
   the cost on the admin page. v15 (owner 22 Dec 2026): quantity + Add on every card (like the medical site), "Ask Price" for a
   product with no price yet, the size printed on the supplier's photo.
   The product list comes from data.js; only one page of cards is drawn at a time. Nothing is sent from this file (site.js sends). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, body = d.body, S = window.SITE;
  var $ = function (id) { return d.getElementById(id); };
  if (!S || !$("list")) return;
  var t = S.t, norm = S.norm, fmt = S.num;
  var store = {
    get: function (k) { try { return localStorage.getItem("wc." + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("wc." + k, v); } catch (e) { /* private mode */ } }
  };
  /* v25 (owner 30 Dec 2026: "date filter ... uploaded items date wise", "default is last uploaded"): "new" = Last Uploaded, first + default */
  var VIEWS = ["xl", "l", "m", "s", "list", "det", "tile", "cont"], SORTS = ["new", "cat", "code-a", "code-d", "en-a", "en-d"];
  function pick(v, list, def) { return list.indexOf(v) >= 0 ? v : def; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  var main = d.querySelector("main"), bar = $("bar"), listEl = $("list"), none = $("none"), cnt = $("cnt"), pgTop = $("pg-top"), pgBot = $("pg-bot");
  var P = main.getAttribute("data-p") || "";
  var QUOTE = S.quote && S.quote.on;
  var IC_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var IC_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var IC_RULER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 16.5 16.5 3.5l4 4-13 13z"/><path d="m7.5 12.5 2 2M10.5 9.5l2 2M13.5 6.5l2 2"/></svg>';
  var ASK = !!S.ask;

  /* ---- the products ---- */
  /* sections after the categories: LPG = Low Price Items, NAG = New Arrivals (v12); row = [n, item no., name, section, w, h(, own
     category(, 1 = new arrival that is also a low price item))] */
  var DATA = window.WC_DATA || { groups: [], items: [] }, GROUPS = DATA.groups, LPG = DATA.lp || GROUPS.length, NAG = DATA.na || 0;
  /* v14 (owner 22 Dec 2026): selling price before VAT - sp in the same order as the items (0 = no price yet), su = the products
     priced per DOZ (all others per PCS) */
  var SP = DATA.sp || [], SU = {};
  /* v15: the size printed on the supplier's photo {n: "10×18 cm · 300 ml"} (none printed = no entry) */
  var SZ = DATA.sz || {}, SZ_AR = { cm: "سم", mm: "مم", m: "م", ml: "مل", L: "لتر", g: "جم", kg: "كجم", in: "إنش", lights: "ضوء", yd: "ياردة", mic: "ميكرون", oz: "أونصة" };
  // Arabic: units in Arabic, and each number group kept left to right (14.5×7 stays 14.5×7, not 7×14.5)
  function szText(s) { return S.lang() === "ar" ? s.replace(/\b(cm|mm|ml|kg|g|m|L|in|lights|yd|mic|oz)\b/g, function (u) { return SZ_AR[u]; })
    .replace(/\d[\d.×\/–-]*\d|\d/g, function (d) { return "\u2066" + d + "\u2069"; }) : s; }
  Object.keys(DATA.su || {}).forEach(function (u) { DATA.su[u].forEach(function (n) { SU[n] = u; }); });
  /* v17 (owner 23 Dec 2026: "only carton purchase ... each image has how many pieces in one carton, show that"): pieces in one
     carton in the same order as the items (0 = not known); the carton price = the list price x the list units in a carton */
  var PC = DATA.pc || [];
  /* v25: upload day of every product: dd = the days (YYYY-MM-DD, newest first), di = index into dd in the same order as the items */
  var DD = DATA.dd || [], DI = DATA.di || [];
  function dayText(k) {
    var s = DD[k];
    if (!s) return "";
    var p = s.split("-"), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    try { return dt.toLocaleDateString(S.lang() === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
    catch (e) { return s; }
  }
  function lt(s) { return "\u2066" + s + "\u2069"; }
  function unitPcs(c) { return c.su === "DOZ" ? 12 : 1; }
  function ctnPrice(c) { return c.sp && c.pc ? Math.round(c.sp * c.pc / unitPcs(c) * 100 + 1e-6) / 100 : 0; }
  function money2(v) { return Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pkText(c) { return t("pkCard", { n: lt(fmt(c.pc)) }); }
  var cards = DATA.items.map(function (r, i) {
    var g2 = r[6] || r[3], gn = GROUPS[g2 - 1] || ["", ""], gl = GROUPS[r[3] - 1] || ["", ""], gp = GROUPS[LPG - 1] || ["", ""], fn = ("000" + r[0]).slice(-4) + ".webp";
    var c = { n: r[0], i: i, g: r[3], g2: g2, lp: r[3] === LPG || r[7] === 1, na: r[3] === NAG, cd: r[1], en: r[2], cen: gn[0], car: gn[1], w: r[4], h: r[5],
      img: P + "i/" + fn, th: P + "t/" + fn, el: null, a: null, sp: +SP[i] || 0, su: SU[r[0]] || "PCS", sz: SZ[r[0]] || "", pc: +PC[i] || 0,
      di: DI[i] == null ? DD.length : +DI[i] };
    c.key = norm(c.cd + " " + c.cd.replace(/-/g, "") + " " + c.en + " " + c.cen + " " + c.car + (r[6] ? " " + gl[0] + " " + gl[1] : "") +
      (r[7] === 1 ? " " + gp[0] + " " + gp[1] : ""));
    return c;
  });
  var byN = {};
  cards.forEach(function (c) { byN[c.n] = c; });
  var byEl = new Map(), TOTAL = cards.length;
  /* prices (admin page only, after the password): { n: [item no., price, unit, pcs] }; low price items need prices file v2,
     new arrivals v3 (their 2026-12-20 prices) */
  var PR = null, PRV = 1;
  function priceOf(c) { var p = PR && PR[c.n]; if ((c.lp && PRV < 2) || (c.na && PRV < 3)) return null; return p && p[0] === c.cd ? p : null; }
  function priceHtml(c) {
    var p = priceOf(c);
    return p ? '<p class="pr" dir="ltr"><span class="pp">Cost <b>' + esc(p[1]) + '</b> / ' + esc(p[2]) + '</span><span class="pq">PCS ' + esc(p[3]) + '</span></p>' : "";
  }
  function spInner(c) { var m = S.money(c.sp, c.su); return '<b dir="ltr">' + esc(m.a) + '</b> <span>' + esc(m.t) + '</span>'; }
  /* no price yet: "Ask Price" where the page can send (else an empty cell, so the Details columns stay in line) */
  /* pieces in one carton, under the price ("1 CTN = 144 PCS") */
  function pkHtml(c) { return c.pc ? '<em class="pk">' + esc(pkText(c)) + '</em>' : ""; }
  function spHtml(c) {
    if (c.sp) return '<p class="sp">' + spInner(c) + pkHtml(c) + '</p>';
    return ASK ? '<p class="sp ask"><button type="button" class="askp">' + esc(t("askP")) + '</button>' + pkHtml(c) + '</p>' : '<p class="sp">' + pkHtml(c) + '</p>';
  }
  /* the viewer: the carton (pieces, dozens when priced per dozen) and the carton price */
  function lbPkHtml(c) {
    var h = "";
    if (c.pc) {
      var dz = c.su === "DOZ" && c.pc % 12 === 0 ? ' <i>(' + esc(t("pkD", { k: lt(fmt(c.pc / 12)) })) + ')</i>' : "", cp = ctnPrice(c);
      h = '<p><span>' + esc(t("pkL")) + '</span><b>' + esc(t("pkV", { n: lt(fmt(c.pc)) })) + '</b>' + dz + '</p>';
      if (cp) h += '<p><span>' + esc(t("pkP")) + '</span><b dir="ltr">' + esc(money2(cp)) + '</b> <i>' + esc(t("sar") + " " + t("vat")) + '</i></p>';
    }
    return h + '<p class="only">' + esc(t("ctnOnly")) + '</p>';
  }
  function szHtml(c) { return c.sz ? '<p class="sz">' + IC_RULER + '<span dir="auto">' + esc(szText(c.sz)) + '</span></p>' : '<p class="sz"></p>'; }
  /* quantity + Add (always cartons - v17) */
  function footHtml() {
    return '<div class="cf"><div class="cq"><button type="button" class="cqb" data-d="-1" aria-label="\u2212">\u2212</button>' +
      '<input type="number" min="1" max="99999" value="1" inputmode="numeric" aria-label="' + esc(t("qtyL")) + '"><span class="cu"></span>' +
      '<button type="button" class="cqb" data-d="1" aria-label="+">+</button></div>' +
      '<button type="button" class="cadd" aria-pressed="false">' + IC_PLUS + IC_OK + '<span></span></button></div>';
  }
  var terms = [];
  function hl(text) {
    var s = esc(text);
    if (!terms.length) return s;
    var ws = terms.filter(function (w) { return /^[0-9a-z]+$/.test(w) && w.length > 1; });
    if (!ws.length) return s;
    var re = new RegExp("(" + ws.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "ig");
    return s.replace(re, "<mark>$1</mark>");
  }
  function qaState(c) {
    if (!c.el || !QUOTE) return;
    var b = c.el.querySelector(".qa"), a = c.el.querySelector(".cadd"), on = S.quote.has(c.n), lab = (on ? t("inList") : t("addShort")) + " " + c.cd;
    [b, a].forEach(function (x) {
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on ? "true" : "false");
      x.setAttribute("aria-label", lab);
      x.title = on ? t("inList") : t("addShort");
    });
    a.lastChild.textContent = t(on ? "inListS" : "add");
    if (on) c.el.querySelector(".cq input").value = S.quote.qty(c.n);
    c.el.querySelector(".cu").textContent = t("u_" + (on ? S.quote.unit(c.n) : "ctn") + "S");
  }
  function cardEl(c) {
    if (c.el) return c.el;
    var li = d.createElement("li");
    li.className = "card spot" + (c.lp ? " lp" : "") + (c.na ? " na" : "");
    li.setAttribute("data-n", c.n);
    li.innerHTML = '<a class="ph" href="' + esc(c.img) + '"><img src="' + esc(c.th) + '" width="' + c.w + '" height="' + c.h +
      '" loading="lazy" decoding="async" alt="' + esc(c.cd + " " + c.en) + '"></a>' + (c.na ? '<span class="lpb nab">' + esc(t("naBadge")) + '</span>' : c.lp ? '<span class="lpb">' + esc(t("lpBadge")) + '</span>' : "") +
      '<div class="nm"><p class="cd">' + esc(c.cd) + '</p><p class="en">' + esc(c.en) + '</p>' + szHtml(c) + spHtml(c) + priceHtml(c) +
      '<p class="cc"><span class="le">' + esc(c.cen) + '</span><span class="la" lang="ar">' + esc(c.car) + '</span></p></div>' +
      (QUOTE ? '<button type="button" class="qa" aria-pressed="false">' + IC_PLUS + '</button>' + footHtml() : "");
    var img = li.querySelector("img");
    if (img.complete && img.naturalWidth) li.classList.add("ld");
    else {
      img.addEventListener("load", function () { li.classList.add("ld"); }, { once: true });
      img.addEventListener("error", function () { li.classList.add("ld"); }, { once: true });
    }
    c.el = li; c.a = li.firstChild; byEl.set(li, c);
    qaState(c);
    return li;
  }

  var col = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  var CMP = {
    "new": function (a, b) { return a.di - b.di || a.i - b.i; },
    "code-a": function (a, b) { return col.compare(a.cd, b.cd) || a.i - b.i; },
    "code-d": function (a, b) { return col.compare(b.cd, a.cd) || a.i - b.i; },
    "en-a": function (a, b) { return col.compare(a.en, b.en) || col.compare(a.cd, b.cd); },
    "en-d": function (a, b) { return col.compare(b.en, a.en) || col.compare(a.cd, b.cd); }
  };
  var params = new URLSearchParams(location.search);
  /* v25: a new storage key, so every visitor starts on Last Uploaded (the owner's default); d = the upload day filter ("" = all) */
  var st = { q: params.get("q") || "", g: 0, sort: pick(store.get("sort3"), SORTS, "new"), view: pick(store.get("view"), VIEWS, "l"),
    d: Math.max(-1, DD.indexOf(params.get("d") || "")) };
  function hashG() { var m = /^#g(\d+)$/.exec(location.hash); return m && GROUPS[+m[1] - 1] ? +m[1] : 0; }
  st.g = hashG();
  var PERS = [50, 100, 200], per = +(store.get("per") || 50), page = 1;
  if (PERS.indexOf(per) < 0) per = 50;

  /* ---- layout helpers ---- */
  function barH() { var r = bar.getBoundingClientRect(); return Math.max(0, r.bottom); }
  function jump(y) { window.scrollTo({ top: Math.max(0, y), behavior: "auto" }); }
  function listTop() { return listEl.getBoundingClientRect().top + window.pageYOffset; }
  function toTopOfList() {
    var y = d.querySelector(".lw2").getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight - 4;
    if (window.pageYOffset > y) { root.classList.remove("hdr-up"); jump(y - (parseFloat(getComputedStyle(root).getPropertyValue("--hh")) || 0)); }
  }
  function scrollToCard(c) { jump(c.el.getBoundingClientRect().top + window.pageYOffset - barH() - 12); }
  function firstVisibleCard() {
    var top = barH(), from = (page - 1) * per, to = Math.min(seq.length, from + per);
    for (var k = from; k < to; k++) if (seq[k].el && seq[k].el.getBoundingClientRect().bottom > top) return seq[k];
    return null;
  }
  /* smooth swap of the list (View Transitions API where supported) */
  function swap(fn) {
    if (!d.startViewTransition || S.reduce) { fn(); return; }
    root.classList.add("vt-list");
    var tr = d.startViewTransition(fn);
    tr.finished.then(function () { root.classList.remove("vt-list"); }, function () { root.classList.remove("vt-list"); });
  }

  /* ---- filter + sort + draw ---- */
  var seq = [], counts = {}, dcounts = {}, dall = {}, quickNext = false;
  function pages() { return Math.max(1, Math.ceil(seq.length / per)); }
  function render() {
    terms = norm(st.q).split(" ").filter(Boolean);
    var list = st.sort === "cat" ? cards : cards.slice().sort(CMP[st.sort]);
    counts = {}; dcounts = {}; dall = {};
    seq = list.filter(function (c) {
      var ok = !st.g || c.g === st.g || c.g2 === st.g || (st.g === LPG && c.lp);
      for (var k = 0; ok && k < terms.length; k++) ok = c.key.indexOf(terms[k]) >= 0;
      if (ok) dall[c.di] = (dall[c.di] || 0) + 1;          /* v25: per day, before the day filter (the numbers in the date menu) */
      if (ok && st.d >= 0) ok = c.di === st.d;
      if (ok) { counts[c.g] = (counts[c.g] || 0) + 1; dcounts[c.di] = (dcounts[c.di] || 0) + 1; }
      return ok;
    });
    dateOptions();
    page = 1;
    draw();
  }
  function draw() {
    if (!quickNext) listEl.classList.remove("quick");
    quickNext = false;
    var np = pages();
    if (page > np) page = np;
    if (page < 1) page = 1;
    var from = (page - 1) * per, part = seq.slice(from, from + per), frag = d.createDocumentFragment(), k = 0;
    function add(ul, c) {
      var li = cardEl(c);
      li.style.setProperty("--i", String(Math.min(k++, 24)));
      var en = li.querySelector(".en");
      if (en) en.innerHTML = hl(c.en);
      ul.appendChild(li);
    }
    if (st.sort === "new") {
      /* v25: a heading per upload day, newest first */
      var dul = null, dk = -1;
      part.forEach(function (c) {
        if (c.di !== dk) {
          dk = c.di;
          var dsec = d.createElement("section");
          dsec.className = "sec dts";
          dsec.innerHTML = '<h2><span>' + esc(t("upOn", { d: dayText(dk) })) + '</span><em>' + fmt(dcounts[dk] || 0) + '</em></h2><ul class="grid"></ul>';
          dul = dsec.lastChild;
          frag.appendChild(dsec);
        }
        add(dul, c);
      });
    } else if (st.sort === "cat") {
      var ul = null, g = -1;
      part.forEach(function (c) {
        if (c.g !== g) {
          g = c.g;
          var gn = GROUPS[g - 1] || ["", ""], sec = d.createElement("section");
          sec.className = "sec" + (g === LPG ? " lps" : g === NAG ? " nas" : "");
          sec.innerHTML = '<h2><span class="le">' + esc(gn[0]) + '</span><span class="la" lang="ar">' + esc(gn[1]) + '</span><em>' + fmt(counts[g] || 0) + '</em></h2><ul class="grid"></ul>';
          ul = sec.lastChild;
          frag.appendChild(sec);
        }
        add(ul, c);
      });
    } else {
      var flat = d.createElement("ul");
      flat.className = "grid";
      part.forEach(function (c) { add(flat, c); });
      frag.appendChild(flat);
    }
    listEl.textContent = "";
    listEl.appendChild(frag);
    none.hidden = seq.length > 0;
    countText();
    pager(pgTop, true);
    pager(pgBot, false);
  }
  function countText() {
    var shown = seq.length, from = (page - 1) * per, to = Math.min(shown, from + per);
    if (!shown) { cnt.textContent = t("cnt0"); return; }
    var a = "\u2066" + fmt(from + 1) + "\u2069", b = "\u2066" + fmt(to) + "\u2069";
    cnt.textContent = shown === TOTAL ? t("cnt", { a: a, b: b, n: "\u2066" + fmt(TOTAL) + "\u2069" }) : t("cntF", { a: a, b: b, k: "\u2066" + fmt(shown) + "\u2069" });
  }
  function pager(el, top) {
    var np = pages(), h = "";
    if (!seq.length) { el.innerHTML = ""; return; }
    if (top) {
      h += '<div class="per" role="group" aria-label="' + esc(t("perPage")) + '"><span class="pl"><span>' + esc(t("perPage")) + '</span></span>';
      PERS.forEach(function (k) { h += '<button type="button" data-per="' + k + '" aria-pressed="' + (k === per) + '">' + k + '</button>'; });
      h += '</div>';
    }
    if (np > 1) {
      var b = function (v, label, cls, dis, aria) {
        return '<button type="button" class="' + cls + '" data-pg="' + v + '"' + (dis ? " disabled" : "") + (aria ? ' aria-label="' + esc(aria) + '"' : "") +
          (v === page ? ' aria-current="page"' : "") + '>' + label + '</button>';
      };
      var pv = '<svg viewBox="0 0 24 24" aria-hidden="true" class="arr" width="16" height="16"><path d="M15 6l-6 6 6 6"/></svg>';
      var nx = '<svg viewBox="0 0 24 24" aria-hidden="true" class="arr" width="16" height="16"><path d="M9 6l6 6-6 6"/></svg>';
      h += '<nav class="pnav" aria-label="Pages">' + b("prev", pv, "prev", page <= 1, t("prev"));
      var last = 0;
      for (var k = 1; k <= np; k++) {
        if (k === 1 || k === np || Math.abs(k - page) <= 2) {
          if (last && k - last > 1) h += '<span class="gap">\u2026</span>';
          h += b(k, fmt(k), "num", false, t("page") + " " + k);
          last = k;
        }
      }
      h += '<span class="pinfo" aria-hidden="true">' + fmt(page) + ' / ' + fmt(np) + '</span>';
      h += b("next", nx, "next", page >= np, t("next")) + '</nav>';
    }
    el.innerHTML = h;
  }
  function onPager(e) {
    var btn = e.target.closest("button");
    if (!btn || btn.disabled) return;
    var where = this, k = btn.getAttribute("data-per"), v = btn.getAttribute("data-pg"), again = k ? '[data-per="' + k + '"]' : '[data-pg="' + v + '"]';
    swap(function () {
      if (k) { var first = (page - 1) * per; per = +k; store.set("per", k); page = Math.floor(first / per) + 1; }
      else if (v === "prev") page--;
      else if (v === "next") page++;
      else page = +v;
      draw();
    });
    toTopOfList();
    var f = where.querySelector(again + ":not(:disabled)");
    if (f) { try { f.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
  }
  pgTop.addEventListener("click", onPager);
  pgBot.addEventListener("click", onPager);

  /* ---- category chips ---- */
  var chipsNav = d.querySelector(".chips"), chipsWrap = $("chips"), chips = [].slice.call(chipsWrap.querySelectorAll("a"));
  function markChips(center) {
    chips.forEach(function (a) {
      var on = +a.getAttribute("data-g") === st.g;
      a.classList.toggle("on", on);
      if (on) {
        a.setAttribute("aria-current", "true");
        if (center) {
          var r = a.getBoundingClientRect(), w = chipsWrap.getBoundingClientRect();
          chipsWrap.scrollLeft += (r.left + r.width / 2) - (w.left + w.width / 2);
        }
      } else a.removeAttribute("aria-current");
    });
  }
  function chipEnds() {
    var max = chipsWrap.scrollWidth - chipsWrap.clientWidth, x = Math.abs(chipsWrap.scrollLeft);
    chipsNav.classList.toggle("more-s", x > 4);
    chipsNav.classList.toggle("more-e", x < max - 4);
  }
  chipsWrap.addEventListener("scroll", chipEnds, { passive: true });
  [].forEach.call(d.querySelectorAll(".cs"), function (b) {
    b.addEventListener("click", function () {
      var dir = b.classList.contains("cs-n") ? 1 : -1;
      if (root.dir === "rtl") dir = -dir;
      chipsWrap.scrollBy({ left: dir * chipsWrap.clientWidth * 0.7, behavior: S.reduce ? "auto" : "smooth" });
    });
  });
  function setGroup(g, push) {
    st.g = g;
    try { history.replaceState(history.state, "", (location.search || location.pathname) + (g ? "#g" + g : "")); } catch (err) { /* ignore */ }
    swap(function () { markChips(true); render(); });
    toTopOfList();
  }
  chipsWrap.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    setGroup(+a.getAttribute("data-g"));
  });
  window.addEventListener("hashchange", function () { var g = hashG(); if (g !== st.g) { st.g = g; markChips(true); render(); toTopOfList(); } });

  /* ---- search ---- */
  var q = $("q"), qx = $("qx"), tmr = 0, utmr = 0;
  function urlQ() {
    clearTimeout(utmr);
    utmr = setTimeout(function () {
      var p = new URLSearchParams(location.search);
      if (st.q) p.set("q", st.q); else p.delete("q");
      if (st.d >= 0) p.set("d", DD[st.d]); else p.delete("d");
      p.delete("item");
      var s = p.toString();
      try { history.replaceState(history.state, "", location.pathname + (s ? "?" + s : "") + location.hash); } catch (err) { /* ignore */ }
    }, 400);
  }
  function runSearch() { st.q = q.value; listEl.classList.add("quick"); quickNext = true; render(); toTopOfList(); urlQ(); }
  q.value = st.q; qx.hidden = !st.q;
  q.addEventListener("input", function () { qx.hidden = !q.value; clearTimeout(tmr); tmr = setTimeout(runSearch, 140); });
  q.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { clearTimeout(tmr); runSearch(); q.blur(); }
    else if (e.key === "Escape" && q.value) { e.preventDefault(); q.value = ""; qx.hidden = true; runSearch(); }
  });
  qx.addEventListener("click", function () { q.value = ""; qx.hidden = true; runSearch(); q.focus(); });
  $("none-clear").addEventListener("click", function () {
    q.value = ""; qx.hidden = true; st.q = ""; st.g = 0; st.d = -1; urlQ();
    try { history.replaceState(history.state, "", location.pathname); } catch (err) { /* ignore */ }
    markChips(true); render(); toTopOfList();
  });

  /* ---- sort ---- */
  var sortSel = $("sort"), dhead = $("dhead");
  function sortOptions() {
    sortSel.textContent = "";
    SORTS.forEach(function (k) { var o = d.createElement("option"); o.value = k; o.textContent = t("sort_" + k.replace("-", "_")); sortSel.appendChild(o); });
    sortSel.value = st.sort;
  }
  function markHead() {
    [].forEach.call(dhead.querySelectorAll("button[data-col]"), function (b) {
      var c = b.getAttribute("data-col"), dir = "";
      if (c === "cat") dir = st.sort === "cat" ? "asc" : "";
      else dir = st.sort === c + "-a" ? "asc" : st.sort === c + "-d" ? "desc" : "";
      b.setAttribute("data-dir", dir);
    });
  }
  function setSort(v) { st.sort = v; sortSel.value = v; store.set("sort3", v); markHead(); swap(render); toTopOfList(); }

  /* ---- v25: upload date filter ---- */
  var dSel = $("dsel"), dLab = $("dlab");
  function dateOptions() {
    if (!dSel) return;
    dSel.textContent = "";
    var tot = 0;
    Object.keys(dall).forEach(function (k) { tot += dall[k]; });
    var o = d.createElement("option");
    o.value = "-1"; o.textContent = t("allDates") + " (" + fmt(tot) + ")";
    dSel.appendChild(o);
    DD.forEach(function (s, k) {
      if (!dall[k] && k !== st.d) return;
      var x = d.createElement("option");
      x.value = String(k); x.textContent = dayText(k) + " (" + fmt(dall[k] || 0) + ")";
      dSel.appendChild(x);
    });
    dSel.value = String(st.d);
    if (dLab) { dLab.classList.toggle("on", st.d >= 0); dLab.title = st.d >= 0 ? t("upOn", { d: dayText(st.d) }) : t("dateF"); }
  }
  if (dSel) dSel.addEventListener("change", function () { st.d = +dSel.value; urlQ(); swap(render); toTopOfList(); });
  sortSel.addEventListener("change", function () { setSort(sortSel.value); });
  dhead.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-col]");
    if (!b) return;
    var c = b.getAttribute("data-col");
    setSort(c === "cat" ? "cat" : (st.sort === c + "-a" ? c + "-d" : c + "-a"));
  });

  /* ---- view menu (popover; positioned under its button) ---- */
  var vbtn = $("vbtn"), vmenu = $("vmenu"), vicon = $("vicon"), POP = typeof vmenu.showPopover === "function";
  var vitems = [].slice.call(vmenu.querySelectorAll("button[data-view]"));
  if (!POP) vmenu.removeAttribute("popover");
  function setView(v, keep) {
    var anchor = keep && window.pageYOffset > listTop() - 200 ? firstVisibleCard() : null;
    st.view = v; store.set("view", v);
    if (keep) swap(function () { body.setAttribute("data-view", v); }); else body.setAttribute("data-view", v);
    vitems.forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-view") === v ? "true" : "false"); });
    vicon.className = "vi vi-" + v;
    if (anchor) requestAnimationFrame(function () { scrollToCard(anchor); });
  }
  function place() {
    var r = vbtn.getBoundingClientRect(), w = vmenu.offsetWidth || 250;
    var left = root.dir === "rtl" ? r.left : r.right - w;
    vmenu.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, left)) + "px";
    vmenu.style.top = (r.bottom + 8) + "px";
  }
  function isOpen() { return POP ? vmenu.matches(":popover-open") : vmenu.classList.contains("open"); }
  function openMenu() {
    place();
    if (POP) vmenu.showPopover(); else vmenu.classList.add("open");
    vbtn.setAttribute("aria-expanded", "true");
    place();
    (vmenu.querySelector('button[aria-checked="true"]') || vitems[0]).focus();
  }
  function closeMenu(focusBtn) {
    if (!isOpen()) return;
    if (POP) vmenu.hidePopover(); else vmenu.classList.remove("open");
    vbtn.setAttribute("aria-expanded", "false");
    if (focusBtn) vbtn.focus();
  }
  if (POP) vmenu.addEventListener("toggle", function (e) { if (e.newState === "closed") vbtn.setAttribute("aria-expanded", "false"); });
  vbtn.addEventListener("click", function () { if (isOpen()) closeMenu(false); else openMenu(); });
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
  d.addEventListener("click", function (e) { if (!POP && isOpen() && !e.target.closest(".vw")) closeMenu(false); });
  window.addEventListener("resize", function () { if (isOpen()) place(); chipEnds(); });
  window.addEventListener("scroll", function () { if (isOpen()) closeMenu(false); }, { passive: true });

  /* ---- photo viewer (dialog) ---- */
  var lb = $("lb"), lbFig = $("lbfig"), lbImg = $("lbimg"), lbCdT = $("lbcdt"), lbCd = $("lbcd"), lbEn = $("lben"), lbCt = $("lbct"), lbLp = $("lblp"), lbNa = $("lbna"),
    lbN = $("lbn"), lbPrev = $("lbprev"), lbNext = $("lbnext"), lbClose = $("lbx"), lbWa = $("lbwa"), lbPr = $("lbpr"), lbSp = $("lbsp"), lbAdd = $("lbadd"), lbQty = $("lbqty"),
    lbSz = $("lbsz"), lbPk = $("lbpk"), lbDt = $("lbdt");
  var cur = -1, pushed = false, zoomed = false;
  function setZoom(on, x, y) {
    zoomed = on;
    lbFig.classList.toggle("zoom", on);
    if (x != null) { lbFig.style.setProperty("--zx", x + "%"); lbFig.style.setProperty("--zy", y + "%"); }
  }
  function lbBtn() {
    if (!lbAdd) return;
    var c = seq[cur], inq = c && S.quote.has(c.n);
    lbAdd.querySelector("span").textContent = inq ? t("inList") + " \u00b7 " + S.quote.qty(c.n) + " " + S.quote.word(S.quote.unit(c.n), S.quote.qty(c.n)) : t("addQ");
    lbAdd.classList.toggle("ghost", !!inq);
    lbAdd.classList.toggle("hot", !inq);
  }
  function showLB() {
    var c = seq[cur];
    setZoom(false);
    lbImg.src = c.th;                                   /* the small photo is already loaded: show it at once, then the large one */
    var big = new Image();
    big.onload = function () { if (seq[cur] === c) lbImg.src = c.img; };
    big.src = c.img;
    lbImg.alt = c.cd + " " + c.en;
    lbCdT.textContent = c.cd; lbEn.textContent = c.en;
    lbCt.textContent = S.lang() === "ar" ? c.car : c.cen;
    lbLp.hidden = !c.lp;
    if (lbNa) lbNa.hidden = !c.na;
    if (lbSp) {
      lbSp.hidden = !c.sp && !ASK;
      lbSp.innerHTML = c.sp ? spInner(c) : ASK ? '<button type="button" class="btn ghost askp">' + esc(t("askP")) + '</button>' : "";
    }
    if (lbDt) { lbDt.hidden = !DD[c.di]; lbDt.innerHTML = DD[c.di] ? '<span>' + esc(t("upL")) + '</span> <b>' + esc(dayText(c.di)) + '</b>' : ""; }
    if (lbSz) { lbSz.hidden = !c.sz; lbSz.innerHTML = c.sz ? '<span>' + esc(t("szL")) + '</span> <b dir="auto">' + esc(szText(c.sz)) + '</b>' : ""; }
    if (lbPk) { var ph = lbPkHtml(c); lbPk.hidden = !ph; lbPk.innerHTML = ph; }
    if (lbPr) { var p = priceOf(c); lbPr.hidden = !p; lbPr.textContent = p ? "Cost " + p[1] + " / " + p[2] + "  \u00b7  PCS " + p[3] : ""; }
    lbN.textContent = fmt(cur + 1) + " / " + fmt(seq.length);
    lbPrev.disabled = cur <= 0; lbNext.disabled = cur >= seq.length - 1;
    if (lbWa && S.wa) lbWa.href = "https://wa.me/" + S.wa + "?text=" + encodeURIComponent(t("waItem", { cd: c.cd, en: c.en }));
    if (lbQty) lbQty.value = S.quote.qty(c.n) || 1;
    if (lbU) lbU.set(lbQty.value);
    lbBtn();
    [cur - 1, cur + 1].forEach(function (k) { if (seq[k]) (new Image()).src = seq[k].img; });
  }
  function openLB(c) {
    cur = seq.indexOf(c);
    if (cur < 0) return;
    var im = c.el && c.el.querySelector(".ph img");
    function go() {
      if (im) im.style.viewTransitionName = "";
      lbImg.style.viewTransitionName = "pv";
      showLB();
      S.open(lb);
      lbClose.focus();
    }
    if (d.startViewTransition && !S.reduce && im && im.getBoundingClientRect().bottom > 0) {
      im.style.viewTransitionName = "pv";
      root.classList.add("vt-ok");
      var tr = d.startViewTransition(go);
      tr.finished.then(function () { lbImg.style.viewTransitionName = ""; }, function () { lbImg.style.viewTransitionName = ""; });
    } else go();
    if (!pushed) { try { history.pushState({ lb: 1 }, ""); pushed = true; } catch (err) { /* ignore */ } }
  }
  function closeLB(fromHistory) {
    if (!lb.open) return;
    S.close(lb);
    if (pushed) { pushed = false; if (!fromHistory) history.back(); }
    var c = seq[cur];
    if (c) {
      var want = Math.floor(cur / per) + 1;
      if (want !== page) { page = want; draw(); }
      if (c.el) {
        var r = c.el.getBoundingClientRect();
        if (r.top < barH() || r.bottom > window.innerHeight) scrollToCard(c);
        try { c.a.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    }
  }
  function step(k) { var n = cur + k; if (n < 0 || n >= seq.length) return; cur = n; showLB(); }
  window.addEventListener("popstate", function () { if (pushed) { pushed = false; closeLB(true); } });
  lb.addEventListener("cancel", function (e) { e.preventDefault(); closeLB(false); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(false); });
  lbClose.addEventListener("click", function () { closeLB(false); });
  lbPrev.addEventListener("click", function () { step(-1); });
  lbNext.addEventListener("click", function () { step(1); });
  if (lbSp) lbSp.addEventListener("click", function (e) {
    var c = seq[cur];
    if (c && ASK && e.target.closest(".askp")) S.ask(c, lbQty ? lbQty.value : 1, "ctn");
  });
  lbCd.addEventListener("click", function () { var c = seq[cur]; if (c) S.copy(c.cd).then(function (ok) { S.toast(ok ? t("copied") : t("nocopy")); }); });
  if (lbAdd) {
    /* v17: the quantity is always cartons - a fixed "Carton(s)" beside it instead of the old Carton / Piece switch */
    var lbU = S.ctnTag(1, "lbtag");
    lbQty.parentNode.parentNode.insertBefore(lbU, lbQty.parentNode.nextSibling);
    lbAdd.addEventListener("click", function () { var c = seq[cur]; if (c) { S.quote.add(c, lbQty.value, "ctn"); lbBtn(); qaState(c); } });
    [].forEach.call(lb.querySelectorAll(".lb-q .qty button"), function (b) {
      b.addEventListener("click", function () { lbQty.value = Math.max(1, Math.min(99999, (parseInt(lbQty.value, 10) || 1) + (+b.getAttribute("data-d")))); lbU.set(lbQty.value); });
    });
    lbQty.addEventListener("input", function () { lbU.set(parseInt(lbQty.value, 10) || 1); });
  }
  /* photo: tap = zoom in / out (zoom follows the pointer), swipe = next / previous */
  var x0 = null, y0 = 0, moved = false;
  lbFig.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; moved = false; });
  lbFig.addEventListener("pointermove", function (e) {
    if (x0 !== null && (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8)) moved = true;
    if (zoomed) {
      var r = lbFig.getBoundingClientRect();
      lbFig.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      lbFig.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    }
  });
  lbFig.addEventListener("pointercancel", function () { x0 = null; });
  lbFig.addEventListener("pointerup", function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (!zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { step((dx < 0) === (root.dir !== "rtl") ? 1 : -1); return; }
    if (!moved) {
      var r = lbFig.getBoundingClientRect();
      setZoom(!zoomed, ((e.clientX - r.left) / r.width * 100).toFixed(1), ((e.clientY - r.top) / r.height * 100).toFixed(1));
    }
  });

  /* ---- cards: open the viewer / quote button ---- */
  main.addEventListener("click", function (e) {
    var li = e.target.closest("li.card");
    if (!li) return;
    var c = byEl.get(li);
    if (e.target.closest(".qa")) {
      e.preventDefault();
      S.quote.toggle(c);
      qaState(c);
      return;
    }
    var cf = e.target.closest(".cf");
    if (cf) {
      var qb = e.target.closest(".cqb"), inp = cf.querySelector("input");
      if (qb) {
        var v = Math.max(1, Math.min(99999, (parseInt(inp.value, 10) || 1) + (+qb.getAttribute("data-d"))));
        inp.value = v;
        if (S.quote.has(c.n)) S.quote.add(c, v, S.quote.unit(c.n), true);
      } else if (e.target.closest(".cadd")) {
        if (S.quote.has(c.n)) S.quote.toggle(c); else S.quote.add(c, inp.value, "ctn");
        qaState(c);
      }
      return;
    }
    if (e.target.closest(".askp")) {
      e.preventDefault();
      var ci = li.querySelector(".cq input");
      S.ask(c, ci ? ci.value : 1, "ctn");
      return;
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openLB(c);
  });
  if (QUOTE) S.quote.onchange(function () { cards.forEach(function (c) { if (c.el) qaState(c); }); if (lb.open) lbBtn(); });
  /* a quantity typed on a card: kept for Add, or changes the list at once when the item is already in it */
  main.addEventListener("change", function (e) {
    var inp = e.target.closest(".cq input");
    if (!inp) return;
    var c = byEl.get(inp.closest("li.card")), v = Math.max(1, Math.min(99999, parseInt(inp.value, 10) || 1));
    inp.value = v;
    if (c && S.quote.has(c.n)) S.quote.add(c, v, S.quote.unit(c.n), true);
  });
  main.addEventListener("keydown", function (e) {
    var inp = e.key === "Enter" && e.target.closest(".cq input");
    if (!inp) return;
    e.preventDefault();
    var c = byEl.get(inp.closest("li.card"));
    if (c && !S.quote.has(c.n)) { S.quote.add(c, inp.value, "ctn"); qaState(c); } else inp.blur();
  });

  /* ---- keyboard ---- */
  d.addEventListener("keydown", function (e) {
    if (!lb.open) return;
    var rtl = root.dir === "rtl";
    if (e.key === "ArrowLeft") { e.preventDefault(); step(rtl ? 1 : -1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(rtl ? -1 : 1); }
  });

  /* ---- language: words drawn by this script ---- */
  S.on(function () {
    sortOptions();
    dateOptions();
    if (st.sort === "new") draw();
    cards.forEach(function (c) {
      if (!c.el) return;
      var b = c.el.querySelector(".lpb"), sp = c.el.querySelector(".sp span"), ab = c.el.querySelector(".askp"), sz = c.el.querySelector(".sz span"), pk = c.el.querySelector(".pk");
      if (pk) pk.textContent = pkText(c);
      if (b) b.textContent = t(c.na ? "naBadge" : "lpBadge");
      if (sp) sp.textContent = S.money(c.sp, c.su).t;
      if (ab) ab.textContent = t("askP");
      if (sz) sz.textContent = szText(c.sz);
      qaState(c);
    });
    countText(); pager(pgTop, true); pager(pgBot, false);
    if (lb.open && seq[cur]) showLB();
    chipEnds();
  });

  /* ---- prices (admin page) ---- */
  window.WC_PRICES_SET = function (map, v) {
    PR = map || null; PRV = +v || 1;
    cards.forEach(function (c) { if (c.el) { byEl.delete(c.el); c.el = null; c.a = null; } });
    body.classList.toggle("pon", !!PR);
    draw();
    if (lb.open && seq[cur]) showLB();
  };
  /* for the header search palette and links like ?item=123 */
  window.WC_OPEN = function (n) {
    var c = byN[n];
    if (!c) return;
    if (seq.indexOf(c) < 0) { st.q = ""; q.value = ""; qx.hidden = true; st.g = 0; st.d = -1; markChips(false); render(); }
    var k = seq.indexOf(c);
    page = Math.floor(k / per) + 1;
    draw();
    openLB(c);
  };

  /* ---- start ---- */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (err) { /* ignore */ }
  sortOptions();
  setView(st.view, false);
  markHead();
  markChips(true);
  render();
  chipEnds();
  var item = +params.get("item");
  if (item && byN[item]) {
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (err) { /* ignore */ }
    setTimeout(function () { window.WC_OPEN(item); }, 60);
  }
})();
