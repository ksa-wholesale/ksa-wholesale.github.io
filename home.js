/* Arwa Wholesale website - home page: product wall, category ticker and tiles, product search, low price rail,
   ordering steps, FAQ and the enquiry form (Send Request -> our sales team in erppluss; WhatsApp as the second way). Photos are the catalogue's own (../t/NNNN.webp). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, S = window.SITE, WS = window.WS;
  if (!S || !WS) return;
  var $ = function (id) { return d.getElementById(id); }, el = S.el, t = S.t, num = S.num;
  var CAT = "catalogue/";
  var PUB = !S.wa;   /* main site: no WhatsApp / e-mail; the quote list is sent from the website (22 Dec 2026) */
  function pic(n) { return S.thumb(n); }
  function img(n, alt, lazy) {
    var i = el("img");
    i.src = pic(n); i.alt = alt || ""; i.width = 260; i.height = 260; i.decoding = "async";
    if (lazy) i.loading = "lazy";
    return i;
  }
  function icon(paths) {
    var s = d.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = paths; /* constant icon paths only */
    return s;
  }
  var IC = {
    truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
    chat: '<path d="M4 5h16v11H8l-4 4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    doc: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
    go: '<path d="M7 17 17 7M8 7h9v9"/>'
  };
  var TXT = {
    en: {
      prod: "Products", lpt: "Low Price Items", lps: "Lowest Wholesale Prices", lpb: "Low Price", tagx: "Best Prices",
      nat: "New Arrivals", nas: "Just Arrived", nab: "New", tagn: "New",
      none: "No products found. Try another word or an item number.", one: "1 Match", found: "{n} Matches",
      more: "Showing {k} of {n} Matches", all: "See All {n} Results in the Catalogue", loading: "Loading products…",
      fail: "The product list could not load. Open the full catalogue instead.",
      hello: "Hello, I have a wholesale enquiry:", mN: "Name", mS: "Store or company", mC: "City", mM: "Message", mE: "E-mail",
      copied: "Message Copied", nocopy: "Could not copy here. Use the WhatsApp button instead.",
      waLow: "Hello, please send me the price list for the low price items.", rail: "Low Price Items",
      road: [
        ["Choose Your Items", "Browse the catalogue and add items to your quote list, or note the item numbers."],
        ["Send Us Your List", "Send your quote list from the website, on WhatsApp or by e-mail, with the quantity of each item."],
        ["Get Your Quotation", "We confirm availability and the price of each item, with the total including VAT."],
        ["Confirm and Receive", "We deliver the whole order to your shop."]
      ],
      faq: [
        ["How Do I Order Wholesale?", "Add items to your quote list in the catalogue, add your details and tap Send Request. You can also send the list on WhatsApp, or the item numbers and quantities by e-mail. We reply with a quotation, and deliver once you confirm."],
        ["Do the Prices Include VAT?", "No. The catalogue shows wholesale prices before VAT, per piece or per dozen as written. VAT (15%) is added in your quotation and on the tax invoice."],
        ["Is Every Item Available?", "Availability changes from week to week, so we confirm availability and the price of each item in your quotation."],
        ["Do You Deliver Outside Riyadh?", "Yes. We deliver to all regions of Saudi Arabia."],
        ["Do I Get a Tax Invoice?", "Yes. We are VAT registered (311216962600003), and every order comes with a tax invoice."]
      ],
      roadP: [
        ["Choose Your Items", "Browse the catalogue and add items to your quote list with the quantity of each."],
        ["Send Your List", "Open your quote list, add your details and tap Send Request."],
        ["Get Your Quotation", "We confirm availability and the price of each item, with the total including VAT."],
        ["Confirm and Receive", "We deliver the whole order to your shop."]
      ],
      faq1P: ["How Do I Order Wholesale?", "Add items to your quote list in the catalogue, add your details and tap Send Request. We reply with a quotation, and deliver once you confirm."]
    },
    ar: {
      prod: "منتج", lpt: "أصناف بأسعار منخفضة", lps: "أقل أسعار الجملة", lpb: "سعر منخفض", tagx: "أفضل الأسعار",
      nat: "وصل حديثاً", nas: "وصلت للتو", nab: "جديد", tagn: "جديد",
      none: "لا توجد منتجات مطابقة. جرّب كلمة أخرى أو رقم الصنف.", one: "نتيجة واحدة", found: "{n} نتيجة",
      more: "عرض {k} من {n} نتيجة.", all: "عرض جميع النتائج ({n}) في الكتالوج", loading: "جارٍ تحميل المنتجات…",
      fail: "تعذّر تحميل قائمة المنتجات. افتح الكتالوج الكامل.",
      hello: "مرحبًا، لدي استفسار عن الجملة:", mN: "الاسم", mS: "المتجر أو الشركة", mC: "المدينة", mM: "الرسالة", mE: "البريد الإلكتروني",
      copied: "تم نسخ الرسالة.", nocopy: "تعذّر النسخ هنا. استخدم زر واتساب.",
      waLow: "مرحبًا، أرجو إرسال قائمة أسعار الأصناف ذات الأسعار المنخفضة.", rail: "أصناف بأسعار منخفضة",
      road: [
        ["اختر أصنافك", "تصفّح الكتالوج وأضف الأصناف إلى قائمة عرض السعر، أو سجّل أرقام الأصناف."],
        ["أرسل لنا قائمتك", "أرسل قائمة عرض السعر من الموقع، أو عبر واتساب أو البريد الإلكتروني، مع كمية كل صنف."],
        ["استلم عرض السعر", "نؤكد توفر كل صنف وسعره، مع الإجمالي شامل ضريبة القيمة المضافة."],
        ["أكّد واستلم", "نوصل طلبك كاملًا إلى محلك."]
      ],
      faq: [
        ["كيف أطلب بالجملة؟", "أضف الأصناف إلى قائمة عرض السعر في الكتالوج، وأدخل بياناتك واضغط «أرسل الطلب». ويمكنك أيضًا إرسال القائمة عبر واتساب، أو أرقام الأصناف والكميات بالبريد الإلكتروني. نرد عليك بعرض سعر، ونوصل الطلب بعد تأكيدك."],
        ["هل الأسعار شاملة الضريبة؟", "لا. يعرض الكتالوج أسعار الجملة قبل ضريبة القيمة المضافة، للحبة أو للدرزن كما هو مكتوب. تُضاف الضريبة (15%) في عرض السعر وفي الفاتورة الضريبية."],
        ["هل كل الأصناف متوفرة؟", "يتغير التوفر من أسبوع لآخر، لذلك نؤكد توفر كل صنف وسعره في عرض السعر."],
        ["هل توصلون خارج الرياض؟", "نعم، نوصل إلى جميع مناطق المملكة العربية السعودية."],
        ["هل أحصل على فاتورة ضريبية؟", "نعم، نحن مسجلون في ضريبة القيمة المضافة (311216962600003)، وكل طلب يصدر بفاتورة ضريبية."]
      ],
      roadP: [
        ["اختر أصنافك", "تصفّح الكتالوج وأضف الأصناف إلى قائمة عرض السعر مع كمية كل صنف."],
        ["أرسل قائمتك", "افتح قائمة عرض السعر، وأدخل بياناتك واضغط «أرسل الطلب»."],
        ["استلم عرض السعر", "نؤكد توفر كل صنف وسعره، مع الإجمالي شامل ضريبة القيمة المضافة."],
        ["أكّد واستلم", "نوصل طلبك كاملًا إلى محلك."]
      ],
      faq1P: ["كيف أطلب بالجملة؟", "أضف الأصناف إلى قائمة عرض السعر في الكتالوج، وأدخل بياناتك واضغط «أرسل الطلب». نرد عليك بعرض سعر، ونوصل الطلب بعد تأكيدك."]
    }
  };
  function T() { return TXT[S.lang()]; }
  function catName(c) { return S.lang() === "ar" ? c.ar : c.en; }

  /* ---- hero product wall ---- */
  (function wall() {
    var w = $("wall"), h = WS.hero || [], per = Math.ceil(h.length / 3);
    for (var c = 0; c < 3; c++) {
      var col = el("div", "col"), trk = el("div", "trk"), part = h.slice(c * per, c * per + per);
      for (var rep = 0; rep < 2; rep++) {
        part.forEach(function (n, i) { var tl = el("div", "tile"); tl.appendChild(img(n, "", rep > 0 || i > 3)); trk.appendChild(tl); });
      }
      col.appendChild(trk); w.appendChild(col);
    }
  })();
  function ticker() {
    var tk = $("tk");
    tk.textContent = "";
    for (var rep = 0; rep < 2; rep++) {
      WS.cats.forEach(function (c) { var a = el("a", "", catName(c)); a.href = CAT + "#g" + c.g; a.tabIndex = -1; tk.appendChild(a); });
    }
  }

  /* ---- category tiles ---- */
  function bento() {
    var b = $("bento"), x = T();
    b.textContent = "";
    var big = WS.cats.slice().sort(function (a, z) { return z.count - a.count; });
    var w2 = big[0] && big[0].g, w3 = big[1] && big[1].g, nw = WS.new && WS.new.count;
    /* v12: with the New Arrivals tile the two biggest categories are wide only on 3 columns (w2b), so every row stays full */
    var c2 = nw ? "w2b" : "w2", c3 = nw ? "w2b" : "w3";
    function tile(cls, href, pics, title, line, tag) {
      var a = el("a", "cat spot tilt rv " + cls);
      a.href = href; a.setAttribute("data-pre", "");
      if (tag) a.appendChild(el("span", "tagx", tag));
      var ph = el("div", "ph");
      pics.forEach(function (n) { ph.appendChild(img(n, "", true)); });
      var bd = el("div");
      bd.appendChild(el("h3", "", title));
      var cm = el("p", "cm");
      cm.appendChild(el("span", "", line));
      var go = el("span", "go");
      go.appendChild(icon(IC.go));
      cm.appendChild(go);
      bd.appendChild(cm);
      a.appendChild(ph); a.appendChild(bd);
      b.appendChild(a);
    }
    if (nw) tile("nac wide", CAT + "#g" + WS.na, WS.new.img.slice(0, 4).map(function (r) { return r[0]; }), x.nat, num(WS.new.count) + " " + x.prod + " · " + x.nas, x.tagn);
    tile("lpc wide", CAT + "#g" + (WS.lp || 25), WS.low.img.slice(0, 4).map(function (r) { return r[0]; }), x.lpt, num(WS.low.count) + " " + x.prod + " · " + x.lps, x.tagx);
    WS.cats.forEach(function (c) {
      tile(c.g === w2 ? c2 : c.g === w3 ? c3 : "", CAT + "#g" + c.g, c.img, catName(c), num(c.count) + " " + x.prod);
    });
  }

  /* ---- product search ---- */
  var hq = $("hq"), qs = $("qs"), res = $("res"), resAll = $("res-all"), qt = 0;
  function find() {
    var x = T(), v = hq.value;
    res.textContent = ""; resAll.hidden = true;
    if (!S.norm(v)) { qs.textContent = ""; return; }
    var r = S.search(v, 12);
    if (!r.total) { qs.textContent = x.none; return; }
    qs.textContent = r.total > r.list.length ? x.more.replace("{k}", r.list.length).replace("{n}", num(r.total))
      : r.total === 1 ? x.one : x.found.replace("{n}", num(r.total));
    r.list.forEach(function (it, i) {
      var li = el("li"), a = el("a"), im = img(it.n, "", true);
      a.href = CAT + "?item=" + it.n;
      a.style.setProperty("--i", String(i));
      im.width = 56; im.height = 56;
      a.appendChild(im);
      var cd = el("span", "cd2", it.cd); cd.dir = "ltr"; a.appendChild(cd);
      a.appendChild(el("span", "nm2", it.en));
      var rc = el("span", "ct2", S.lang() === "ar" ? it.car : it.cen);
      if (it.na) { rc.appendChild(d.createTextNode(" · ")); rc.appendChild(el("span", "nab2", x.nab)); }
      if (it.lp) { rc.appendChild(d.createTextNode(" · ")); rc.appendChild(el("span", "lpb2", x.lpb)); }
      a.appendChild(rc);
      li.appendChild(a); res.appendChild(li);
    });
    if (r.total > r.list.length) {
      resAll.hidden = false;
      resAll.href = CAT + "?q=" + encodeURIComponent(v);
      $("res-allt").textContent = x.all.replace("{n}", num(r.total));
    }
  }
  function go() { S.index().then(find, function () { qs.textContent = T().fail; }); }
  hq.addEventListener("focus", function () { S.index().catch(function () {}); }, { once: true });
  hq.addEventListener("input", function () { clearTimeout(qt); qt = setTimeout(go, 110); });
  hq.addEventListener("keydown", function (e) { if (e.key === "Enter" && S.norm(hq.value)) location.href = CAT + "?q=" + encodeURIComponent(hq.value); });

  /* ---- low price rail ---- */
  (function rail() {
    var r = $("rail");
    WS.low.img.forEach(function (x) {
      var a = el("a"), cap = el("span", "rc"), code = el("small", "", x[1]);
      a.href = CAT + "?item=" + x[0];
      code.dir = "ltr";
      a.appendChild(img(x[0], x[2], true));
      cap.appendChild(code); cap.appendChild(el("b", "", x[2]));
      /* v14: selling price before VAT [.., price, unit] (words() writes it in the page language) */
      if (x[3]) { var rp = el("span", "rp"); rp.setAttribute("data-v", x[3]); rp.setAttribute("data-u", x[4] || "PCS"); cap.appendChild(rp); }
      a.appendChild(cap); r.appendChild(a);
    });
    function move(dir) {
      var f = r.querySelector("a"), stepW = f ? f.getBoundingClientRect().width + 16 : r.clientWidth;
      r.scrollBy({ left: dir * stepW * (root.dir === "rtl" ? -1 : 1), behavior: S.reduce ? "auto" : "smooth" });
    }
    $("rprev").addEventListener("click", function () { move(-1); });
    $("rnext").addEventListener("click", function () { move(1); });
    r.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      move((e.key === "ArrowRight") === (root.dir !== "rtl") ? 1 : -1);
    });
  })();

  /* ---- steps + FAQ ---- */
  function road() {
    var o = $("road"), ic = [IC.list, IC.chat, IC.doc, IC.truck];
    o.textContent = "";
    (PUB ? T().roadP : T().road).forEach(function (s, i) {
      var li = el("li", "rv"), ri = el("span", "ri"), dv = el("div");
      ri.appendChild(icon(ic[i]));
      dv.appendChild(el("b", "", s[0])); dv.appendChild(el("p", "", s[1]));
      li.appendChild(ri); li.appendChild(dv); o.appendChild(li);
    });
  }
  function faq() {
    var f = $("faq"), open = [];
    f.querySelectorAll("details").forEach(function (x, i) { if (x.open) open.push(i); });
    f.textContent = "";
    T().faq.forEach(function (x, i) {
      if (PUB && i === 0) x = T().faq1P;
      var dt = el("details");
      dt.setAttribute("name", "faq");
      dt.appendChild(el("summary", "", x[0])); dt.appendChild(el("p", "", x[1]));
      if (open.indexOf(i) >= 0) dt.open = true;
      f.appendChild(dt);
    });
  }

  /* ---- enquiry form -> our sales team (erppluss CRM); WhatsApp and Copy Message stay ---- */
  function msg() {
    var x = T(), lines = [x.hello];
    [["f-name", x.mN], ["f-shop", x.mS], ["f-email", x.mE]].forEach(function (k) { var v = $(k[0]).value.trim(); if (v) lines.push(k[1] + ": " + v); });
    var m = $("f-msg").value.trim();
    if (m) lines.push(x.mM + ": " + m);
    return lines.join("\n");
  }
  var form = $("form");
  function formLink() { if (form && S.wa) $("f-send").href = "https://wa.me/" + S.wa + "?text=" + encodeURIComponent(msg()); }
  /* 22 Dec 2026: an enquiry - name, mobile, e-mail and the question are required (store or company optional) */
  var FF = { name: "f-name", phone: "f-phone", email: "f-email", org: "f-shop", notes: "f-msg" }, FL = { name: "fn", phone: "fp", email: "em", notes: "fm" };
  var fbusy = false, fst = null;
  function fvals() { var o = {}; Object.keys(FF).forEach(function (k) { var i = $(FF[k]); o[k] = i ? i.value.trim() : ""; }); return o; }
  function fsig() { return JSON.stringify(fvals()); }
  function fdraw() {
    var p = $("fmsg");
    if (!p) return;
    p.textContent = !fst ? "" : fst.raw ? fst.raw : t(fst.k, { f: fst.f ? t(fst.f) : "", ref: fst.ref ? "\u2066" + fst.ref + "\u2069" : "" });
    p.className = "fmsg" + (fst && fst.c ? " " + fst.c : "");
  }
  function fstat(k, o) { fst = k || (o && o.raw) ? { k: k, f: o && o.f, ref: o && o.ref, c: (o && o.c) || "", raw: o && o.raw } : null; fdraw(); }
  function fstate() {
    var b = $("f-req");
    if (!b) return;
    var off = fbusy || (S.store && S.store.get("ws.fsent") === fsig());
    b.classList.toggle("dis", off);
    b.setAttribute("aria-disabled", off ? "true" : "false");
  }
  function fsend() {
    var b = $("f-req");
    if (!b || fbusy || b.classList.contains("dis") || !S.send) return;
    var f = fvals(), sig = fsig();
    f.web = $("f-web") ? $("f-web").value : "";
    fbusy = true; fstate(); fstat("sending");
    S.send("enquiry", f, []).then(function (r) {
      fbusy = false;
      if (r.ok) { S.store.set("ws.fsent", sig); fstat("enqMsg", { ref: r.ref, c: "ok" }); S.toast(t("sentT")); }
      else if (FF[r.err]) { var i = $(FF[r.err]); i.classList.add("bad"); i.focus(); fstat(S.errText(r.err), { f: FL[r.err], c: "bad" }); }
      else { fstat("fail", { c: "bad" }); S.nudge($("f-send")); }
      fstate();
    });
  }
  if (form) {
    var m0 = S.me ? S.me() : {};
    Object.keys(FF).forEach(function (k) { var i = $(FF[k]); if (i && m0[k] && !i.value) i.value = m0[k]; });
    form.addEventListener("input", function (e) {
      formLink();
      var x = e.target, o = {};
      Object.keys(FF).forEach(function (k) { if (FF[k] === x.id && k !== "notes") { o[k] = x.value; if (S.meSave) S.meSave(o); } });
      if (x.classList) x.classList.remove("bad");
      if (fst && (fst.k === "enqMsg" || fst.c === "bad" || fst.raw)) fstat(null);
      fstate();
    });
    form.addEventListener("change", formLink);
    form.addEventListener("submit", function (e) { e.preventDefault(); fsend(); });
    $("f-copy").addEventListener("click", function () { S.copy(msg()).then(function (ok) { fstat(null, { raw: ok ? T().copied : T().nocopy }); }); });
    fstate();
  }

  function words() {
    ticker(); bento(); road(); faq(); formLink(); fdraw();
    var lw = $("low-wa");
    if (lw && S.wa) lw.href = "https://wa.me/" + S.wa + "?text=" + encodeURIComponent(T().waLow);
    $("rail").setAttribute("aria-label", T().rail);
    d.querySelectorAll("#rail .rp").forEach(function (e) {
      var m = S.money(e.getAttribute("data-v"), e.getAttribute("data-u"));
      e.textContent = "";
      e.appendChild(el("b", "", m.a)); e.lastChild.dir = "ltr";
      e.appendChild(d.createTextNode(" " + m.t));
    });
    if (hq.value) find();
    if (!("IntersectionObserver" in window) || !root.classList.contains("io")) return;
    var rv = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    d.querySelectorAll(".bento .rv,.road .rv").forEach(function (e) { rv.observe(e); });
  }
  S.on(words);
  words();
})();
