/* Arwa Wholesale website + Wholesale Catalogue (v10): shared shell for every page.
   Language (English / Arabic, saved), header (shrink, hide on scroll down in the catalogue, phone menu), search palette,
   quote list (saved in this browser), toasts, effects (spotlight, tilt, magnetic buttons, counters, word reveal, scroll reveal
   fallback), back to top. 21 Dec 2026: on a salesman's pages (body data-sm) "Send Request" sends the quote list / enquiry form
   to erppluss (CRM Lead + Opportunity for that salesman), only when the visitor taps it; WhatsApp stays as the second way.
   22 Dec 2026 (owner): the main site has the quote list too (data-sm="main": erppluss only, no WhatsApp or personal contact),
   and a product with no price yet has "Ask Price" (name + mobile -> erppluss, kind=price: a Lead with a ToDo and a bell). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (id) { return d.getElementById(id); };
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var fine = !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches);
  var PAGE = body.getAttribute("data-page") || "", KIND = body.getAttribute("data-kind") || "", ROOT = body.getAttribute("data-root") || "";
  var WA = body.getAttribute("data-wa") || "", HOME = body.getAttribute("data-home") || "";
  var CATURL = PAGE === "home" ? "catalogue/" : "./";
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function num(n) { return Number(n).toLocaleString("en-US"); }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  /* ---------------------------------------------------------------- words */
  var D = {
    en: {
      lang: "العربية", menu: "Menu", close: "Close", prev: "Previous", next: "Next", clear: "Clear Search", toTop: "Back to Top",
      prods: "Products", products: "Products", found: "Results",
      cnt: "{a}–{b} of {n} Products", cntF: "{a}–{b} of {k} Results", cnt0: "No Products",
      perPage: "Per Page", page: "Page", sort_new: "Last Uploaded", allDates: "All Dates", dateF: "Upload Date", upOn: "Uploaded {d}", upL: "Uploaded",
      sort_cat: "Category", sort_code_a: "Item No. A–Z", sort_code_d: "Item No. Z–A",
      sort_en_a: "Name A–Z", sort_en_d: "Name Z–A",
      added: "Added to Your Quote List", updated: "Quantity Updated", removed: "Removed From Your Quote List", copied: "Item Number Copied",
      listCopied: "List Copied", nocopy: "Could Not Copy Here", cleared: "Quote List Cleared",
      inList: "In Your List", addShort: "Add to Quote List", remove: "Remove", qtyL: "Qty",
      qHello: "Hello, I would like a wholesale quotation for these items:", qLine: "{i}. {cd} – {en} – Qty: {q} {u}", qNote: "Notes",
      uomL: "Unit", u_ctn: "Carton", u_pcs: "Piece", u_ctnN: "Cartons", u_pcsN: "Pieces",
      waItem: "Hello, I am interested in item {cd} – {en} (wholesale catalogue).",
      searching: "Loading products…", palNone: "No products found. Try another word or an item number.",
      palCount: "{n} Matches", palOne: "1 Match", palAll: "See All {n} Results in the Catalogue", palOpen: "Open the Full Catalogue",
      lpBadge: "Low Price", naBadge: "New", naLong: "New Arrival", of: "of",
      sending: "Sending…", sentT: "Request Sent",
      sentMsg: "Thank you. Your request {ref} has reached our sales team. We will call you to confirm availability and prices.",
      already: "This request has been sent to our sales team. Change the list or your details to send a new one.",
      need: "Please fill in: {f}", badPhone: "Please enter a valid mobile number.",
      badEmail: "Please enter a valid e-mail address.", badVat: "Please enter the 15-digit VAT number (it starts and ends with 3), or tick Not Registered for VAT.",
      badCr: "Please enter the 10-digit CR number.", badBno: "Please enter the 4-digit building number.", badZip: "Please enter the 5-digit postal code.",
      badType: "Please choose Company or Individual.", mT: "Request as", mNovat: "Not registered for VAT",
      enqMsg: "Thank you. Your enquiry {ref} has reached our sales team. We will call you or reply by e-mail.",
      fail: "Could not send right now. Please send it on WhatsApp instead.",
      mN: "Name", mS: "Store or company", mC: "City",
      sar: "SAR", vat: "+ VAT", u1_PCS: "PCS", u1_DOZ: "DOZ",
      add: "Add", inListS: "Added", u_ctnS: "CTN", u_pcsS: "PCS", askP: "Ask Price", szL: "Size",
      pkL: "Carton", pkV: "{n} PCS", pkD: "{k} DOZ", pkP: "Carton Price", pkCard: "1 CTN = {n} PCS", ctnOnly: "Sold by Carton Only",
      apMsg: "Thank you. Your request {ref} has reached our sales team. We will call you with the price.",
      apAlready: "Your price request for this item has been sent. We will call you soon.",
      failP: "Could not send right now. Please try again in a few minutes."
    },
    ar: {
      skip: "تخطَّ إلى المحتوى", brand: "أروى", tag: "مورّد بالجملة", nBrand: "كتالوج الجملة", nTag: "مجموعة المنتجات", nAdmin: "الإدارة · الأسعار",
      nHome: "الرئيسية", nCat: "الكتالوج", nNew: "وصل حديثاً", nLow: "أسعار منخفضة", nOrder: "طريقة الطلب", nAbout: "من نحن", nContact: "تواصل معنا",
      sBtn: "بحث", wa: "واتساب", lang: "English", menu: "القائمة", close: "إغلاق", prev: "السابق", next: "التالي",
      clear: "امسح البحث", toTop: "إلى الأعلى",
      fAbout: "مورّد بالجملة في الرياض للمحلات والسوبرماركت والمتاجر الإلكترونية في جميع مناطق المملكة.", fWa: "تواصل معنا عبر واتساب",
      fPages: "الصفحات", fContact: "التواصل", fCo: "المؤسسة", crL: "السجل التجاري", vatL: "الرقم الضريبي",
      cr: "© 2026 مؤسسة أروى عبدالله محمد الربع للتجارة", fTax: "فاتورة ضريبية مع كل طلب", addr: "3926 زهر اللؤلؤ، حي الريان، الرياض 14212",
      /* catalogue */
      catH: "كتالوج الجملة", catSub: "كل منتج بصورته ورقمه وسعره + الضريبة. أضف الأصناف إلى قائمة عرض السعر.",
      prods: "منتج", products: "منتج", cats: "فئة", lpShort: "سعر منخفض", found: "نتيجة",
      qph: "ابحث بالاسم أو رقم الصنف", sort: "ترتيب", view: "عرض", viewH: "طريقة العرض", all: "الكل",
      v_xl: "رموز كبيرة جدًا", v_l: "رموز كبيرة", v_m: "رموز متوسطة", v_s: "رموز صغيرة", v_list: "قائمة", v_det: "تفاصيل", v_tile: "تجانب", v_cont: "المحتوى",
      hCode: "رقم الصنف", hName: "الاسم", hCat: "الفئة", hSp: "السعر", hPr: "التكلفة · العدد",
      none: "لا توجد منتجات مطابقة", showAll: "عرض كل المنتجات",
      cnt: "{a}–{b} من {n} منتج", cntF: "{a}–{b} من {k} نتيجة", cnt0: "لا توجد منتجات",
      perPage: "لكل صفحة", page: "صفحة", sort_new: "آخر ما تم رفعه", allDates: "كل التواريخ", dateF: "تاريخ الرفع", upOn: "تم الرفع {d}", upL: "تاريخ الرفع",
      sort_cat: "حسب الفئة", sort_code_a: "رقم الصنف تصاعديًا", sort_code_d: "رقم الصنف تنازليًا",
      sort_en_a: "الاسم A–Z", sort_en_d: "الاسم Z–A",
      lpBadge: "سعر منخفض", naBadge: "جديد", naLong: "وصل حديثاً", zoom: "اضغط للتكبير", lbHint: "اسحب أو استخدم الأسهم", addQ: "أضف إلى قائمة عرض السعر", askWa: "اسأل عبر واتساب",
      added: "تمت الإضافة إلى قائمتك", updated: "تم تحديث الكمية", removed: "تم الحذف من قائمتك", copied: "تم نسخ رقم الصنف",
      listCopied: "تم نسخ القائمة", nocopy: "تعذّر النسخ هنا", cleared: "تم مسح القائمة",
      inList: "في قائمتك", addShort: "أضف إلى قائمة عرض السعر", remove: "حذف", qtyL: "الكمية",
      qList: "قائمة عرض السعر", qdH: "قائمة عرض السعر", qdSub: "حدّد كمية كل صنف، وأضف بياناتك وأرسل الطلب. نؤكد التوفر ونرد عليك بعرض سعر.",
      qdEmpty: "قائمتك فارغة. اضغط + على أي منتج لإضافته.", qdNote: "ملاحظات (اختياري)", qdSend: "أرسل عبر واتساب", qdCopy: "انسخ القائمة", qdClear: "امسح القائمة", qdReq: "أرسل الطلب", fp: "الجوال (واتساب)",
      sending: "جارٍ الإرسال…", sentT: "تم إرسال الطلب",
      sentMsg: "شكرًا لك. وصل طلبك {ref} إلى فريق المبيعات، وسنتصل بك لتأكيد التوفر والأسعار.",
      already: "تم إرسال هذا الطلب إلى فريق المبيعات. عدّل القائمة أو بياناتك لإرسال طلب جديد.",
      need: "يرجى تعبئة: {f}", badPhone: "يرجى إدخال رقم جوال صحيح.",
      badEmail: "يرجى إدخال بريد إلكتروني صحيح.", badVat: "يرجى إدخال الرقم الضريبي المكوّن من 15 رقمًا (يبدأ وينتهي بالرقم 3)، أو اختيار «غير مسجلة في ضريبة القيمة المضافة».",
      badCr: "يرجى إدخال رقم السجل التجاري المكوّن من 10 أرقام.", badBno: "يرجى إدخال رقم المبنى المكوّن من 4 أرقام.", badZip: "يرجى إدخال الرمز البريدي المكوّن من 5 أرقام.",
      badType: "يرجى اختيار شركة أو فرد.", mT: "نوع الطلب", mNovat: "غير مسجلة في ضريبة القيمة المضافة",
      enqMsg: "شكرًا لك. وصل استفسارك {ref} إلى فريق المبيعات، وسنتصل بك أو نرد عليك عبر البريد الإلكتروني.",
      btL: "نوع الطلب", btCo: "شركة أو مؤسسة", btIn: "فرد",
      zn: "نحتاج هذه البيانات لإصدار الفاتورة الإلكترونية للشركات حسب متطلبات هيئة الزكاة والضريبة والجمارك (زاتكا): الاسم كما في السجل التجاري، والرقم الضريبي، ورقم السجل التجاري، والعنوان الوطني.",
      fCoN: "اسم المنشأة (كما في السجل التجاري)", fVat: "الرقم الضريبي", fCr: "رقم السجل التجاري", fNovat: "غير مسجلة في ضريبة القيمة المضافة",
      fAddr: "العنوان الوطني", fBno: "رقم المبنى", fStreet: "الشارع", fDist: "الحي", fZip: "الرمز البريدي",
      phVat: "15 رقمًا", phCr: "10 أرقام", phBno: "4 أرقام", phZip: "5 أرقام",
      fsO: "المتجر أو الشركة (اختياري)", fReq: "أرسل الاستفسار",
      fail: "تعذّر الإرسال الآن. يرجى إرساله عبر واتساب.",
      mN: "الاسم", mS: "المتجر أو الشركة", mC: "المدينة", sar: "ر.س", vat: "+ الضريبة", u1_PCS: "حبة", u1_DOZ: "درزن",
      add: "أضف", inListS: "في القائمة", u_ctnS: "كرتون", u_pcsS: "حبة", askP: "اسأل عن السعر", szL: "المقاس", hSz: "المقاس",
      pkL: "الكرتون", pkV: "{n} حبة", pkD: "{k} درزن", pkP: "سعر الكرتون", pkCard: "الكرتون = {n} حبة", ctnOnly: "البيع بالكرتون فقط",
      apH: "اطلب السعر", apSub: "اترك اسمك ورقم جوالك، وسيتصل بك فريق المبيعات بسعر هذا الصنف.", apQ: "الكمية المطلوبة", apReq: "أرسل طلب السعر",
      apMsg: "شكرًا لك. وصل طلبك {ref} إلى فريق المبيعات، وسنتصل بك بالسعر.",
      apAlready: "تم إرسال طلب السعر لهذا الصنف، وسنتصل بك قريبًا.",
      failP: "تعذّر الإرسال الآن. يرجى المحاولة بعد دقائق.",
      qHello: "مرحبًا، أرغب في عرض سعر بالجملة لهذه الأصناف:", qLine: "{i}. {cd} – {en} – الكمية: {q} {u}", qNote: "ملاحظات",
      uomL: "الوحدة", u_ctn: "كرتون", u_pcs: "حبة", u_ctnN: "كرتون", u_pcsN: "حبة",
      waItem: "مرحبًا، أرغب في الصنف رقم {cd} – {en} من كتالوج الجملة.",
      searching: "جارٍ تحميل المنتجات…", palNone: "لا توجد منتجات مطابقة. جرّب كلمة أخرى أو رقم الصنف.",
      palCount: "{n} نتيجة", palOne: "نتيجة واحدة", palAll: "عرض جميع النتائج ({n}) في الكتالوج", palOpen: "افتح الكتالوج الكامل", palAllKey: "",
      of: "من",
      /* home */
      pill: "مورّد بالجملة في الرياض", h1: "زوّد متجرك من مورّد واحد",
      cta1: "تصفّح الكتالوج", cta2: "اطلب عرض سعر", s1: "منتج", s2: "فئة", s3: "صنف بسعر منخفض",
      fh: "طلب جملة", f1: "أرسل قائمتك", f2: "استلم عرض السعر", f3: "يصل إلى محلك",
      eb1: "الكتالوج", rh: "كل ما يحتاجه المتجر في كتالوج واحد", rp: "كل منتج بصورته ورقمه واسمه. افتح أي فئة لترى جميع منتجاتها.",
      full: "افتح الكتالوج الكامل", qlab: "ابحث عن المنتجات",
      lh: "أصناف بأسعار منخفضة", lp: "أصناف سريعة البيع بأقل أسعار الجملة لدينا، للسوبرماركت والمحلات والمتاجر الإلكترونية.",
      lc1: "اطلب قائمة الأسعار", lc2: "شاهد جميع الأصناف منخفضة السعر",
      eb2: "طريقة الطلب", wh: "الجملة للمحلات والسوبرماركت", wp: "أرسل لنا أرقام الأصناف والكميات التي تحتاجها، ونرد عليك بعرض سعر.",
      w1: "سوبرماركت", w2: "محلات التجزئة", w3: "المتاجر الإلكترونية", w4: "الموزعون",
      eb3: "من نحن", ah: "مؤسسة تجارية سعودية مسجلة", ap: "نورّد للمحلات والسوبرماركت والمتاجر الإلكترونية في جميع مناطق المملكة من مكتبنا في حي الريان بالرياض.",
      k1: "السجل التجاري", k2: "الرقم الضريبي", k3: "العنوان",
      eb4: "تواصل معنا", th: "أخبرنا بما تحتاجه", tp: "أرسل لنا سؤالك مع رقم جوالك وبريدك الإلكتروني، وسيتصل بك فريق المبيعات أو يرد عليك. ويمكنك أيضًا التواصل معنا عبر واتساب أو البريد الإلكتروني.",
      leadP: "{n} منتج في {c} فئة، متاحة للطلب. اختر الأصناف والكميات التي تحتاجها، ونرد عليك بعرض سعر ونوصل الطلب كاملًا إلى محلك.",
      wpP: "اختر الأصناف والكميات التي تحتاجها، ويرد عليك فريق المبيعات بعرض سعر.",
      catSubP: "كل منتج بصورته ورقمه واسمه وسعره + الضريبة. افتح أي منتج لتراه بالحجم الكامل.",
      lead: "{n} منتج في {c} فئة، متاحة للطلب. أرسل لنا أرقام الأصناف والكميات، ونرد عليك بعرض سعر ونوصل الطلب كاملًا إلى محلك.",
      hsPh: "ابحث في {n} منتج بالاسم أو رقم الصنف",
      em: "البريد الإلكتروني", fn: "الاسم", fs: "المتجر أو الشركة", fc: "المدينة", fm: "سؤالك أو أرقام الأصناف", fw: "أرسل عبر واتساب", fy: "انسخ الرسالة"
    }
  };
  var EN = {};
  function capture() {
    d.querySelectorAll("[data-t]").forEach(function (e) { var k = e.getAttribute("data-t"); if (!(k in EN)) EN[k] = e.textContent; });
    d.querySelectorAll("[data-tp]").forEach(function (e) { var k = e.getAttribute("data-tp"); if (!(k in EN)) EN[k] = e.getAttribute("placeholder"); });
    d.querySelectorAll("[data-ta]").forEach(function (e) { var k = e.getAttribute("data-ta"); if (!(k in EN)) EN[k] = e.getAttribute("aria-label"); });
  }
  var lang = root.lang === "ar" ? "ar" : "en", subs = [];
  function t(k, vars) {
    var s = (lang === "ar" && D.ar[k] != null) ? D.ar[k] : (D.en[k] != null ? D.en[k] : (EN[k] != null ? EN[k] : k));
    if (vars) for (var v in vars) s = s.split("{" + v + "}").join(vars[v]);
    return s;
  }
  /* {n} and {c} in an Arabic text take the 1st and 2nd number written in the English page text */
  function nums(v, en) {
    if (v.indexOf("{") < 0) return v;
    var m = String(en || "").match(/\d[\d,]*/g) || [];
    return v.split("{n}").join(m[0] || "").split("{c}").join(m[1] || "");
  }
  /* numbers inside Arabic text stay as typed (0-9), wrapped so they read left to right */
  function apply() {
    d.querySelectorAll("[data-t]").forEach(function (e) {
      var k = e.getAttribute("data-t"), v = lang === "ar" && D.ar[k] != null ? nums(D.ar[k], EN[k]) : (EN[k] != null ? EN[k] : e.textContent);
      if (e.classList.contains("split")) split(e, v); else if (e.textContent !== v) e.textContent = v;
    });
    d.querySelectorAll("[data-tp]").forEach(function (e) {
      var k = e.getAttribute("data-tp");
      e.setAttribute("placeholder", lang === "ar" && D.ar[k] != null ? nums(D.ar[k], EN[k]) : EN[k]);
    });
    d.querySelectorAll("[data-ta]").forEach(function (e) { e.setAttribute("aria-label", t(e.getAttribute("data-ta"))); });
    d.querySelectorAll(".ctag").forEach(function (g) { if (g.set) g.set(+g.getAttribute("data-q") || 1); });
    var lb = $("lang");
    if (lb) lb.setAttribute("aria-label", t("lang"));
    var mb = $("mbtn");
    if (mb) mb.setAttribute("aria-label", t("menu"));
  }
  function setLang(l, save) {
    lang = l === "ar" ? "ar" : "en";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    apply();
    subs.forEach(function (fn) { try { fn(lang); } catch (e) { /* keep going */ } });
    if (save) store.set("ws.lang", lang);
    renderQuote();
  }
  /* headline: one span per word so the words can rise one after another */
  function split(e, text) {
    e.textContent = "";
    String(text).split(/(\s+)/).forEach(function (w, i) {
      if (!w) return;
      if (/^\s+$/.test(w)) { e.appendChild(d.createTextNode(" ")); return; }
      var s = el("span", "w", w);
      s.style.setProperty("--i", String(Math.floor(i / 2)));
      e.appendChild(s);
    });
  }

  /* ---------------------------------------------------------------- search text */
  function norm(s) {
    s = String(s || "").toLowerCase();
    if (s.normalize) s = s.normalize("NFKD");
    s = s.replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
      .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627").replace(/\u0649/g, "\u064a")
      .replace(/\u0629/g, "\u0647").replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064a")
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
      .replace(/[\u06f0-\u06f9]/g, function (c) { return String(c.charCodeAt(0) - 0x6f0); });
    return s.replace(/[^0-9a-z\u0600-\u06ff]+/g, " ").trim();
  }
  var IDX = null, idxWait = null;
  function index() {
    if (IDX) return Promise.resolve(IDX);
    if (idxWait) return idxWait;
    idxWait = new Promise(function (ok, bad) {
      function build() {
        var W = window.WC_DATA, G = W.groups, LPG = W.lp || G.length, NAG = W.na || 0, gp = G[LPG - 1] || ["", ""];
        IDX = W.items.map(function (r) {
          var g2 = r[6] || r[3], gn = G[g2 - 1] || ["", ""], lp = r[3] === LPG || r[7] === 1;
          return { n: r[0], cd: r[1], en: r[2], g: r[3], g2: g2, lp: lp, na: r[3] === NAG, cen: gn[0], car: gn[1],
            key: norm(r[1] + " " + r[1].replace(/-/g, "") + " " + r[2] + " " + gn[0] + " " + gn[1] + (r[6] ? " " + G[r[3] - 1][0] + " " + G[r[3] - 1][1] : "") +
              (r[7] === 1 ? " " + gp[0] + " " + gp[1] : "")) };
        });
        ok(IDX);
      }
      if (window.WC_DATA) { build(); return; }
      var s = d.createElement("script");
      s.src = ROOT + "data.js";
      s.onload = function () { if (window.WC_DATA) build(); else bad(new Error("no data")); };
      s.onerror = function () { idxWait = null; bad(new Error("load")); };
      d.head.appendChild(s);
    });
    return idxWait;
  }
  function search(q, limit) {
    var words = norm(q).split(" ").filter(Boolean), hits = [];
    if (!words.length || !IDX) return { total: 0, list: [] };
    var first = words[0];
    IDX.forEach(function (it) {
      for (var i = 0; i < words.length; i++) if (it.key.indexOf(words[i]) < 0) return;
      var cd = it.cd.toLowerCase();
      hits.push({ it: it, s: cd.indexOf(first) === 0 || cd.replace(/-/g, "").indexOf(first) === 0 ? 0 : norm(it.en).indexOf(first) === 0 ? 1 : 2 });
    });
    hits.sort(function (a, z) { return a.s - z.s || a.it.n - z.it.n; });
    return { total: hits.length, list: hits.slice(0, limit || 12).map(function (h) { return h.it; }) };
  }
  function thumb(n) { return ROOT + "t/" + ("000" + n).slice(-4) + ".webp"; }

  /* ---------------------------------------------------------------- dialogs */
  /* the page scroll is locked only while a dialog is open: every dialog unlocks it when it closes, however it closes */
  function unlock() { if (!d.querySelector("dialog[open]")) root.classList.remove("modal"); }
  function openModal(dlg) {
    if (!dlg || dlg.open) return;
    dlg.addEventListener("close", unlock);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    root.classList.add("modal");
  }
  function closeModal(dlg) {
    if (!dlg || !dlg.open) { unlock(); return; }
    if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
    unlock();
  }
  function wireModal(dlg, inner) {
    if (!dlg) return;
    dlg.addEventListener("close", unlock);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeModal(dlg); });
    if (inner) inner.addEventListener("click", function (e) { e.stopPropagation(); });
  }

  /* ---------------------------------------------------------------- toasts (a popover, so they show above an open dialog) */
  var toasts = $("toasts");
  if (toasts && toasts.showPopover) toasts.setAttribute("popover", "manual");
  function toast(msg) {
    if (!toasts) return;
    var x = el("div", "toast", msg);
    toasts.appendChild(x);
    try { if (toasts.showPopover) { if (toasts.matches(":popover-open")) toasts.hidePopover(); toasts.showPopover(); } } catch (e) { /* ignore */ }
    setTimeout(function () { x.remove(); if (!toasts.children.length && toasts.hidePopover) { try { toasts.hidePopover(); } catch (e) { /* ignore */ } } }, 3100);
  }
  function copy(text) {
    function old() {
      try {
        var a = el("textarea"); a.value = text; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0";
        (d.querySelector("dialog[open]") || body).appendChild(a); a.select();
        var ok = d.execCommand("copy"); a.remove(); return ok;
      } catch (e) { return false; }
    }
    return new Promise(function (ok) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { ok(true); }, function () { ok(old()); });
        else ok(old());
      } catch (e) { ok(old()); }
    });
  }

  /* ---------------------------------------------------------------- requests to our sales team (a salesman's pages only)
     erppluss saves each request in the CRM (Lead + Opportunity for the salesman of this page). */
  var SM = body.getAttribute("data-sm") || "";
  var API = "https://erppluss.com/api/method/arwa_wholesale_request";
  /* campaign of an ad or e-mail link: ?src=<erppluss Campaign> or ?utm_campaign=<...>, kept 30 days in this browser */
  var SRC = (function () {
    var p = "";
    try { var u = new URLSearchParams(location.search); p = (u.get("src") || u.get("utm_campaign") || "").toLowerCase(); } catch (e) { p = ""; }
    if (/^[a-z0-9_-]{1,20}$/.test(p)) { store.set("ws.src", JSON.stringify({ v: p, t: Date.now() })); return p; }
    try { var o = JSON.parse(store.get("ws.src") || "null"); return o && o.v && Date.now() - o.t < 30 * 864e5 ? o.v : ""; } catch (e) { return ""; }
  })();
  /* 22 Dec 2026 (owner): a quote list is sent as a Company - everything a ZATCA standard tax invoice needs, all required
     (name as in the CR, VAT number or "not registered for VAT", CR number, national address, e-mail) - or as an Individual
     (name + mobile only). The home page form is an enquiry: name, mobile, e-mail and the question (a Lead in erppluss).
     erppluss checks the same rules. */
  var ME = ["name", "org", "city", "phone", "email", "vat", "cr", "bno", "street", "district", "zip"];
  var ME_L = { name: "fn", org: "fCoN", city: "fc", phone: "fp", email: "em", vat: "fVat", cr: "fCr", bno: "fBno", street: "fStreet", district: "fDist", zip: "fZip", notes: "fm" };
  var ERRM = { phone: "badPhone", email: "badEmail", vat: "badVat", cr: "badCr", bno: "badBno", zip: "badZip", ctype: "badType" };
  function me() { try { var o = JSON.parse(store.get("ws.me") || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function meSave(o) {
    var m = me();
    ME.concat(["type", "novat"]).forEach(function (k) { if (o[k] != null) m[k] = typeof o[k] === "boolean" ? o[k] : String(o[k]).slice(0, 140); });
    store.set("ws.me", JSON.stringify(m));
  }
  /* Arabic-Indic and Persian digits typed on a phone keyboard -> 0-9 */
  function ascii(v) { return String(v || "").replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); }).replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); }); }
  function digits(v) { return ascii(v).replace(/\D/g, ""); }
  function emailOk(v) { return /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z0-9][a-z0-9-]*[a-z0-9]$/i.test(String(v || "").trim()); }
  /* the first field that is missing or wrong ("" = all good), in the order of the page */
  function check(kind, f) {
    var s = function (k) { return String(f[k] || "").trim(); }, n = digits(f.phone).length, co = f.ctype === "company";
    if (kind === "enquiry") {
      if (s("name").length < 2) return "name";
      if (n < 9 || n > 15) return "phone";
      if (!emailOk(f.email)) return "email";
      return s("notes").length < 2 ? "notes" : "";
    }
    if (kind === "price") {
      if (s("name").length < 2) return "name";
      return n < 9 || n > 15 ? "phone" : "";
    }
    if (!co && f.ctype !== "individual") return "ctype";
    if (co) {
      if (s("org").length < 2) return "org";
      if (!f.novat && !/^3\d{13}3$/.test(digits(f.vat))) return "vat";
      if (digits(f.cr).length !== 10) return "cr";
      if (digits(f.bno).length !== 4) return "bno";
      if (s("street").length < 2) return "street";
      if (s("district").length < 2) return "district";
      if (s("city").length < 2) return "city";
      if (digits(f.zip).length !== 5) return "zip";
    }
    if (s("name").length < 2) return "name";
    if (n < 9 || n > 15) return "phone";
    return co && !emailOk(f.email) ? "email" : "";
  }
  function errText(err) { return ERRM[err] || "need"; }
  /* kind = "quote" | "enquiry" | "price"; f = the form; a promise of {ok: 1, ref} or {ok: 0, err: <field> | "net"} */
  function send(kind, f, items) {
    var bad = check(kind, f);
    if (bad) return Promise.resolve({ ok: 0, err: bad });
    if (!SM || !window.fetch || !window.URLSearchParams) return Promise.resolve({ ok: 0, err: "net" });
    var b = new URLSearchParams(), keys;
    b.set("sm", SM); b.set("kind", kind); b.set("lang", lang); b.set("src", SRC);
    if (kind === "enquiry") keys = ["name", "phone", "email", "org", "notes"];
    else if (kind === "price") keys = ["name", "phone"];
    else if (f.ctype === "company") keys = ["name", "phone", "notes", "org", "vat", "cr", "bno", "street", "district", "city", "zip", "email"];
    else keys = ["name", "phone", "notes"];
    keys.forEach(function (k) { b.set(k, String(k === "phone" ? ascii(f[k]) : f[k] || "").trim()); });
    if (kind === "quote") {
      b.set("ctype", f.ctype);
      if (f.ctype === "company" && f.novat) { b.set("novat", "1"); b.set("vat", ""); }
    }
    b.set("website", f.web || "");
    b.set("items", JSON.stringify(items || []));
    var ctl = window.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : 0;
    return fetch(API, { method: "POST", body: b, credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { var m = j && j.message; return m && m.ok ? m : { ok: 0, err: (m && m.err) || "net" }; },
            function () { return { ok: 0, err: "net" }; })
      .then(function (m) { clearTimeout(tm); return m; });
  }

  /* ---------------------------------------------------------------- quote list */
  var Q = [], qd = $("qd"), dq = $("dq");
  /* v17 (owner 23 Dec 2026: "there is no piece purchase, only carton"): every line is in cartons. A line saved earlier as
     pieces becomes 1 carton (its piece count is not a carton count). */
  function qnorm(a, save) {
    if (!Array.isArray(a)) return [];
    var old = 0;
    a.forEach(function (x) { if (x && x.u !== "ctn") { old++; if (x.u === "pcs") x.q = 1; x.u = "ctn"; } });
    if (old && save) store.set("ws.quote", JSON.stringify(a));
    return a;
  }
  try { Q = qnorm(JSON.parse(store.get("ws.quote") || "[]") || [], true); } catch (e) { Q = []; }
  var qsubs = [];
  function qsave() { store.set("ws.quote", JSON.stringify(Q)); qsubs.forEach(function (fn) { fn(); }); renderQuote(); }
  function qfind(n) { for (var i = 0; i < Q.length; i++) if (Q[i].n === n) return i; return -1; }
  function qmsg() {
    var lines = [t("qHello")];
    Q.forEach(function (x, i) { lines.push(t("qLine", { i: i + 1, cd: x.cd, en: x.en, q: x.q, u: uWord(x.u, x.q) }) + (x.pc ? " (" + t("pkCard", { n: x.pc }) + ")" : "")); });
    var note = $("qd-note") ? $("qd-note").value.trim() : "";
    if (note) lines.push("", t("qNote") + ": " + note);
    var q = qfields(), co = q.ctype === "company", who = [];
    var add = function (k, v) { if (v) who.push(t(k) + ": " + v); };
    add("mT", t(co ? "btCo" : "btIn"));
    if (co) {
      add("fCoN", q.org); add("fVat", q.novat ? t("mNovat") : q.vat); add("fCr", q.cr);
      add("fAddr", [q.bno, q.street, q.district, q.city, q.zip].filter(function (v) { return v; }).join(lang === "ar" ? "، " : ", "));
    }
    add("mN", q.name);
    if (co) add("em", q.email);
    if (who.length) lines.push("", who.join("\n"));
    return lines.join("\n");
  }
  function qlink() { var a = $("qd-send"); if (a && WA) a.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(qmsg()); qstate(); }
  /* the visitor's details in the quote list, and the state of "Send Request" (a list sent once cannot be sent twice by mistake) */
  var QF = { name: "qd-name", org: "qd-org", city: "qd-city", phone: "qd-phone", email: "qd-email", vat: "qd-vat", cr: "qd-cr", bno: "qd-bno",
             street: "qd-street", district: "qd-district", zip: "qd-zip" }, qbusy = false, qst = null, QT = "company";
  function qfields() {
    var o = { ctype: QT, novat: !!($("qd-novat") && $("qd-novat").checked) };
    ME.forEach(function (k) { var i = $(QF[k]); o[k] = i ? i.value.trim() : ""; });
    return o;
  }
  function qsig() { return JSON.stringify([qfields(), $("qd-note") ? $("qd-note").value.trim() : "", Q.map(function (x) { return [x.cd, +x.q, uOf(x.u)]; })]); }
  function qdraw() {
    var p = $("qd-msg");
    if (!p) return;
    p.textContent = qst ? t(qst.k, { f: qst.f ? t(qst.f) : "", ref: qst.ref ? "\u2066" + qst.ref + "\u2069" : "" }) : "";
    p.className = "qd-msg" + (qst && qst.c ? " " + qst.c : "");
  }
  function qstat(k, o) { qst = k ? { k: k, f: o && o.f, ref: o && o.ref, c: (o && o.c) || "" } : null; qdraw(); }
  function qstate() {
    var b = $("qd-req");
    if (!b) return;
    var sent = Q.length > 0 && store.get("ws.sent") === qsig(), off = !Q.length || sent || qbusy;
    b.classList.toggle("dis", off);
    b.setAttribute("aria-disabled", off ? "true" : "false");
    if (!sent && qst && (qst.k === "sentMsg" || qst.k === "already")) qstat(null);
    else if (sent && !qst) qstat("already", { c: "ok" });
    qdraw();
  }
  function nudge(a) { if (!a) return; a.classList.remove("nudge"); void a.offsetWidth; a.classList.add("nudge"); }
  /* unit of every quote line: the carton (v17, owner 23 Dec 2026: no piece purchase - the Carton / Piece choice is gone) */
  function uOf() { return "ctn"; }
  function uWord(u, q) { return t("u_ctn" + (+q === 1 ? "" : "N")); }
  /* the fixed unit beside a quantity: "Carton" / "Cartons" (set(q) when the quantity changes) */
  function ctnTag(q, cls) {
    var w = el("span", "ctag" + (cls ? " " + cls : ""));
    w.set = function (v) { w.setAttribute("data-q", String(+v || 1)); w.textContent = uWord("ctn", v); };
    w.set(q);
    return w;
  }
  function qtyBox(val, onset) {
    var w = el("div", "qty"), m = el("button", "", "\u2212"), p = el("button", "", "+"), i = el("input");
    m.type = p.type = "button"; m.setAttribute("aria-label", "\u2212"); p.setAttribute("aria-label", "+");
    i.type = "number"; i.min = "1"; i.max = "99999"; i.value = val; i.inputMode = "numeric"; i.setAttribute("aria-label", t("qtyL"));
    function set(v) { v = Math.max(1, Math.min(99999, parseInt(v, 10) || 1)); i.value = v; onset(v); }
    m.addEventListener("click", function () { set(+i.value - 1); });
    p.addEventListener("click", function () { set(+i.value + 1); });
    i.addEventListener("change", function () { set(i.value); });
    w.appendChild(m); w.appendChild(i); w.appendChild(p);
    return w;
  }
  function renderQuote() {
    if (dq) {
      var tot = Q.length;
      dq.hidden = !tot;
      $("dqn").textContent = num(tot);
    }
    if (!qd) return;
    var ul = $("qd-list");
    ul.textContent = "";
    Q.forEach(function (x) {
      var li = el("li"), im = el("img");
      im.src = thumb(x.n); im.alt = ""; im.width = 60; im.height = 60; im.loading = "lazy";
      li.appendChild(im);
      var cd = el("span", "cd2", x.cd); cd.dir = "ltr";
      li.appendChild(cd);
      var tag = ctnTag(x.q, "qtag");
      li.appendChild(qtyBox(x.q, function (v) { var k = qfind(x.n); tag.set(v); if (k >= 0) { Q[k].q = v; store.set("ws.quote", JSON.stringify(Q)); qlink(); } }));
      var nm = el("span", "nm2", x.en);
      if (x.pc) { var pk = el("span", "qpk", t("pkCard", { n: x.pc })); nm.appendChild(pk); }
      li.appendChild(nm);
      li.appendChild(tag);
      var rm = el("button", "lnk rm", t("remove"));
      rm.type = "button";
      rm.addEventListener("click", function () { var k = qfind(x.n); if (k >= 0) { Q.splice(k, 1); qsave(); toast(t("removed")); } });
      li.appendChild(rm);
      ul.appendChild(li);
    });
    $("qd-empty").hidden = Q.length > 0;
    ["qd-send", "qd-copy", "qd-clear"].forEach(function (id) { var b = $(id); if (b) b.classList.toggle("dis", !Q.length); });
    if ($("qd-send")) $("qd-send").setAttribute("aria-disabled", Q.length ? "false" : "true");
    qlink();
  }
  var quote = {
    on: !!qd,
    has: function (n) { return qfind(n) >= 0; },
    add: function (it, q, u, quiet) {
      var k = qfind(it.n);
      q = Math.max(1, Math.min(99999, parseInt(q, 10) || 1));
      if (k >= 0) { Q[k].q = q; Q[k].u = "ctn"; if (it.pc) Q[k].pc = it.pc; qsave(); if (!quiet) toast(t("updated")); return; }
      else { var row = { n: it.n, cd: it.cd, en: it.en, q: q, u: "ctn" }; if (it.pc) row.pc = it.pc; Q.push(row); qsave(); toast(t("added")); }
      if (dq && !reduce) { dq.classList.remove("bump"); void dq.offsetWidth; dq.classList.add("bump"); }
    },
    toggle: function (it) {
      var k = qfind(it.n);
      if (k >= 0) { Q.splice(k, 1); qsave(); toast(t("removed")); return false; }
      quote.add(it, 1); return true;
    },
    qty: function (n) { var k = qfind(n); return k >= 0 ? Q[k].q : 0; },
    unit: function (n) { var k = qfind(n); return k >= 0 ? uOf(Q[k].u) : "ctn"; },
    word: uWord,
    onchange: function (fn) { qsubs.push(fn); }
  };
  if (qd) {
    wireModal(qd, qd.querySelector(".qd-in"));
    var m0 = me();
    function fillMe() { var m = me(); ME.forEach(function (k) { var i = $(QF[k]); if (i && !i.value && m[k]) i.value = m[k]; }); }
    ME.forEach(function (k) {
      var i = $(QF[k]);
      if (!i) return;
      if (m0[k]) i.value = m0[k];
      i.addEventListener("input", function () { i.classList.remove("bad"); var o = {}; o[k] = i.value; meSave(o); qlink(); });
    });
    /* Company (ZATCA details) or Individual (name + mobile), remembered in this browser */
    var setBt = function (v, boot) {
      QT = v === "individual" ? "individual" : "company";
      var co = QT === "company";
      [].forEach.call(d.querySelectorAll("#qd-bt [data-bt]"), function (b) { b.setAttribute("aria-checked", b.getAttribute("data-bt") === QT ? "true" : "false"); });
      ["qd-co", "qd-zn", "qd-emw"].forEach(function (id) { var e = $(id); if (e) e.hidden = !co; });
      if (!boot) { meSave({ type: QT }); if (qst && qst.c === "bad") qstat(null); qlink(); }
    };
    var novatSync = function () { var n = $("qd-novat").checked; $("qd-vat").disabled = n; $("qd-vatw").classList.toggle("off", n); if (n) $("qd-vat").classList.remove("bad"); };
    if ($("qd-bt")) {
      $("qd-bt").addEventListener("click", function (e) { var b = e.target.closest("[data-bt]"); if (b) setBt(b.getAttribute("data-bt")); });
      $("qd-bt").addEventListener("keydown", function (e) {
        if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
        e.preventDefault(); setBt(QT === "company" ? "individual" : "company"); d.querySelector('#qd-bt [data-bt="' + QT + '"]').focus();
      });
      $("qd-novat").checked = !!m0.novat; novatSync();
      $("qd-novat").addEventListener("change", function () { novatSync(); meSave({ novat: $("qd-novat").checked }); if (qst && qst.c === "bad") qstat(null); qlink(); });
      setBt(m0.type, true);
    }
    if (dq) dq.addEventListener("click", function () { fillMe(); renderQuote(); openModal(qd); });
    $("qd-x").addEventListener("click", function () { closeModal(qd); });
    var nt = store.get("ws.qnote");                   /* the notes are kept with the list */
    if (nt) $("qd-note").value = nt;
    $("qd-note").addEventListener("input", function () { store.set("ws.qnote", $("qd-note").value); qlink(); });
    var rq = $("qd-req");
    if (rq) rq.addEventListener("click", function () {
      if (!Q.length || qbusy || rq.classList.contains("dis")) return;
      var f = qfields(), sig = qsig();
      f.notes = $("qd-note").value.trim();
      f.web = $("qd-web") ? $("qd-web").value : "";
      qbusy = true; qstate(); qstat("sending");
      send("quote", f, Q.map(function (x) { return { c: x.cd, q: +x.q, u: uOf(x.u) }; })).then(function (r) {
        qbusy = false;
        if (r.ok) { store.set("ws.sent", sig); qstat("sentMsg", { ref: r.ref, c: "ok" }); toast(t("sentT")); }
        else if (QF[r.err]) { var i = $(QF[r.err]); i.classList.add("bad"); i.focus(); qstat(errText(r.err), { f: ME_L[r.err], c: "bad" }); }
        else if (r.err === "ctype") { qstat("badType", { c: "bad" }); }
        else { qstat(WA ? "fail" : "failP", { c: "bad" }); nudge($("qd-send")); }
        qstate();
      });
    });
    if ($("qd-send")) $("qd-send").addEventListener("click", function (e) { if (!Q.length) e.preventDefault(); });
    if ($("qd-copy")) $("qd-copy").addEventListener("click", function () { if (Q.length) copy(qmsg()).then(function (ok) { toast(ok ? t("listCopied") : t("nocopy")); }); });
    $("qd-clear").addEventListener("click", function () { if (!Q.length) return; Q = []; $("qd-note").value = ""; store.set("ws.qnote", ""); qsave(); toast(t("cleared")); });
    window.addEventListener("storage", function (e) {
      if (e.key !== "ws.quote") return;
      try { Q = qnorm(JSON.parse(e.newValue || "[]") || []); } catch (err) { Q = []; }
      qsubs.forEach(function (fn) { fn(); }); renderQuote();
    });
  }

  /* ---------------------------------------------------------------- ask price
     22 Dec 2026 (owner): a product with no price yet shows "Ask Price"; name + mobile (and the quantity) go to erppluss as
     kind=price - a Lead with a ToDo and a bell for the salesman, the mobile number in the bell. One request per item per visit. */
  var ap = SM ? $("ap") : null, apIt = null, apQ = 1, apQB = null, apU = null, apBusy = false, apDone = {};
  function apMsg(k, o) {
    var p = $("ap-msg");
    p.textContent = k ? t(k, o || {}) : "";
    p.className = "qd-msg" + (o && o.c ? " " + o.c : "");
  }
  function apState() {
    var b = $("ap-req"), off = apBusy || !apIt || !!apDone[apIt.cd];
    b.classList.toggle("dis", off);
    b.setAttribute("aria-disabled", off ? "true" : "false");
  }
  function askPrice(it, q, u) {
    apIt = it;
    var im = $("ap-img");
    im.src = thumb(it.n); im.alt = it.cd;
    $("ap-cd").textContent = it.cd; $("ap-en").textContent = it.en;
    apQ = Math.max(1, Math.min(99999, parseInt(q, 10) || 1));
    apQB.querySelector("input").value = apQ;
    apU.set(apQ);
    var m = me();
    ["name", "phone"].forEach(function (k) { var i = $("ap-" + k); i.classList.remove("bad"); if (!i.value && m[k]) i.value = m[k]; });
    if (apDone[it.cd]) apMsg("apAlready", { c: "ok" }); else apMsg(null);
    apState();
    openModal(ap);
    var f = !$("ap-name").value ? $("ap-name") : !$("ap-phone").value ? $("ap-phone") : $("ap-req");
    setTimeout(function () { try { f.focus(); } catch (e) { /* ignore */ } }, 60);
  }
  if (ap) {
    wireModal(ap, ap.querySelector(".qd-in"));
    apQB = qtyBox(1, function (v) { apQ = v; apU.set(v); });
    apU = ctnTag(1, "aptag");
    $("ap-qw").appendChild(apQB); $("ap-qw").appendChild(apU);
    $("ap-x").addEventListener("click", function () { closeModal(ap); });
    ["name", "phone"].forEach(function (k) {
      var i = $("ap-" + k);
      i.addEventListener("input", function () { i.classList.remove("bad"); var o = {}; o[k] = i.value; meSave(o); });
    });
    $("ap-req").addEventListener("click", function () {
      if (!apIt || apBusy || apDone[apIt.cd]) return;
      var it = apIt, f = { name: $("ap-name").value.trim(), phone: $("ap-phone").value.trim(), web: $("ap-web").value };
      apBusy = true; apState(); apMsg("sending");
      send("price", f, [{ c: it.cd, q: apQ, u: "ctn" }]).then(function (r) {
        apBusy = false;
        if (r.ok) { apDone[it.cd] = 1; if (apIt === it) apMsg("apMsg", { ref: r.ref ? "\u2066" + r.ref + "\u2069" : "", c: "ok" }); toast(t("sentT")); }
        else if (r.err === "name" || r.err === "phone") {
          var i = $("ap-" + r.err);
          i.classList.add("bad"); i.focus();
          apMsg(r.err === "phone" ? "badPhone" : "need", { f: t("fn"), c: "bad" });
        }
        else apMsg(WA ? "fail" : "failP", { c: "bad" });
        apState();
      });
    });
  }

  /* ---------------------------------------------------------------- header */
  var hdr = $("hdr"), nav = $("nav"), mb = $("mbtn");
  function menu(open) { if (!nav || !mb) return; nav.classList.toggle("open", open); mb.setAttribute("aria-expanded", open ? "true" : "false"); }
  if (mb) mb.addEventListener("click", function () { menu(!nav.classList.contains("open")); });
  if (nav) nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  d.addEventListener("click", function (e) { if (nav && nav.classList.contains("open") && !e.target.closest("#nav,#mbtn")) menu(false); });
  var lastY = window.pageYOffset, ticking = false, tt = $("totop");
  function onScroll() {
    var y = window.pageYOffset;
    root.classList.toggle("scrolled", y > 8);
    if (PAGE === "catalogue") {                       /* more room for products: the header slides away while scrolling down */
      var open = nav && nav.classList.contains("open");
      if (y > 260 && y > lastY + 4 && !open) root.classList.add("hdr-up");
      else if (y < lastY - 4 || y < 160) root.classList.remove("hdr-up");
    }
    if (tt) tt.classList.toggle("show", y > 700);
    lastY = y;
  }
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }, { passive: true });
  if (tt) tt.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  var lb = $("lang");
  if (lb) lb.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar", true); });

  /* ---------------------------------------------------------------- search palette (home) / catalogue search box */
  var pal = $("pal"), pq = $("pq"), pres = $("pres"), pst = $("pst"), pall = $("pall"), sel = -1, ptmr = 0;
  function focusCatalogueSearch() {
    var q = $("q");
    if (!q) return false;
    root.classList.remove("hdr-up");
    var bar = $("bar");
    if (bar && bar.getBoundingClientRect().top > window.innerHeight * 0.5) bar.scrollIntoView({ block: "start" });
    q.focus({ preventScroll: true });
    q.select();
    return true;
  }
  function palRender() {
    var v = pq.value, r = search(v, 8);
    pres.textContent = ""; sel = -1;
    if (!norm(v)) { pst.textContent = ""; pall.href = CATURL; $("pallt").textContent = t("palOpen"); return; }
    pst.textContent = r.total ? (r.total === 1 ? t("palOne") : t("palCount", { n: num(r.total) })) : t("palNone");
    pall.href = CATURL + "?q=" + encodeURIComponent(v);
    $("pallt").textContent = r.total ? t("palAll", { n: num(r.total) }) : t("palOpen");
    r.list.forEach(function (it, i) {
      var li = el("li"), a = el("a"), im = el("img");
      li.setAttribute("role", "none");
      a.href = CATURL + "?item=" + it.n; a.id = "po" + i; a.setAttribute("role", "option"); a.setAttribute("aria-selected", "false");
      im.src = thumb(it.n); im.alt = ""; im.width = 52; im.height = 52; im.loading = "lazy";
      a.appendChild(im);
      var cd = el("span", "cd2", it.cd); cd.dir = "ltr"; a.appendChild(cd);
      a.appendChild(el("span", "nm2", it.en));
      a.appendChild(el("span", "ct2", (lang === "ar" ? it.car : it.cen) + (it.na ? " · " + t("naBadge") : "") + (it.lp ? " · " + t("lpBadge") : "")));
      li.appendChild(a); pres.appendChild(li);
    });
  }
  function palMove(k) {
    var opts = pres.querySelectorAll("a");
    if (!opts.length) return;
    if (sel >= 0 && opts[sel]) opts[sel].setAttribute("aria-selected", "false");
    sel = (sel + k + opts.length) % opts.length;
    opts[sel].setAttribute("aria-selected", "true");
    opts[sel].scrollIntoView({ block: "nearest" });
    pq.setAttribute("aria-activedescendant", opts[sel].id);
  }
  function openPal(seed) {
    if (!pal) return focusCatalogueSearch();
    openModal(pal);
    if (seed != null) pq.value = seed;
    pq.focus(); pq.select();
    if (!IDX) { pst.textContent = t("searching"); index().then(palRender, function () { pst.textContent = t("palNone"); }); }
    else palRender();
  }
  if (pal) {
    wireModal(pal, pal.querySelector(".pal-in"));
    pq.addEventListener("input", function () { clearTimeout(ptmr); ptmr = setTimeout(function () { if (IDX) palRender(); else index().then(palRender); }, 90); });
    pq.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeModal(pal); }
      else if (e.key === "ArrowDown") { e.preventDefault(); palMove(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); palMove(-1); }
      else if (e.key === "Enter") {
        e.preventDefault();
        var opts = pres.querySelectorAll("a");
        location.href = sel >= 0 && opts[sel] ? opts[sel].href : pall.href;
      }
    });
  }
  var sb = $("sbtn"), hs = $("hsearch");
  if (sb) sb.addEventListener("click", function () { openPal(); });
  if (hs) hs.addEventListener("click", function () { openPal(); });
  d.addEventListener("keydown", function (e) {
    var tag = (d.activeElement && d.activeElement.tagName) || "";
    var typing = /^(INPUT|SELECT|TEXTAREA)$/.test(tag) || (d.activeElement && d.activeElement.isContentEditable);
    if (((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing && !d.querySelector("dialog[open]"))) {
      e.preventDefault(); openPal();
    } else if (e.key === "Escape" && nav && nav.classList.contains("open")) { menu(false); mb.focus(); }
  });

  /* ---------------------------------------------------------------- effects */
  /* spotlight border on cards / tiles that follows the pointer */
  if (fine && !reduce) {
    var spotEl = null, sx = 0, sy = 0, sraf = 0;
    d.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".spot,.card");
      if (!c) return;
      spotEl = c; sx = e.clientX; sy = e.clientY;
      if (sraf) return;
      sraf = requestAnimationFrame(function () {
        sraf = 0;
        if (!spotEl) return;
        var r = spotEl.getBoundingClientRect();
        spotEl.style.setProperty("--mx", (sx - r.left) + "px");
        spotEl.style.setProperty("--my", (sy - r.top) + "px");
      });
    }, { passive: true });
    /* tilt (home category tiles) */
    d.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".tilt");
      if (!c) return;
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty("--ry", (px * 7).toFixed(2) + "deg");
      c.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
    }, { passive: true });
    d.addEventListener("pointerout", function (e) {
      var c = e.target.closest && e.target.closest(".tilt");
      if (c && !c.contains(e.relatedTarget)) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }
      var m = e.target.closest && e.target.closest(".mag");
      if (m && !m.contains(e.relatedTarget)) { m.style.setProperty("--tx", "0px"); m.style.setProperty("--ty", "0px"); }
    }, { passive: true });
    /* magnetic buttons */
    d.addEventListener("pointermove", function (e) {
      var m = e.target.closest && e.target.closest(".mag");
      if (!m) return;
      var r = m.getBoundingClientRect();
      m.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
      m.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
    }, { passive: true });
  }
  /* numbers count up once; moving parts pause off screen; reveal fallback */
  if ("IntersectionObserver" in window) {
    if (!reduce) {
      var seen = new IntersectionObserver(function (list) {
        list.forEach(function (en) {
          if (!en.isIntersecting) return;
          seen.unobserve(en.target);
          var e = en.target, n = +e.getAttribute("data-num"), t0 = 0;
          function f(now) {
            if (!t0) t0 = now;
            var k = Math.min(1, (now - t0) / 1400);
            e.textContent = num(Math.round(n * (1 - Math.pow(1 - k, 4))));
            if (k < 1) requestAnimationFrame(f);
          }
          requestAnimationFrame(f);
        });
      }, { threshold: 0.5 });
      d.querySelectorAll("[data-num]").forEach(function (e) { seen.observe(e); });
    }
    var vis = new IntersectionObserver(function (list) {
      list.forEach(function (en) { en.target.classList.toggle("off", !en.isIntersecting); });
    });
    d.querySelectorAll(".hero,.tick,.contact,.phero").forEach(function (e) { vis.observe(e); });
    var cssView = window.CSS && CSS.supports && CSS.supports("animation-timeline: view()");
    if (!cssView && !reduce) {
      root.classList.add("io");
      var rv = new IntersectionObserver(function (list) {
        list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px" });
      d.querySelectorAll(".rv,.road").forEach(function (e) { rv.observe(e); });
    }
  }

  /* v14 (22 Dec 2026): selling price before VAT -> { a: "7.56", t: "SAR + VAT / PCS" } (amount apart so it can be bold) */
  function money(v, u) { return { a: Number(v).toFixed(2), t: t("sar") + " " + t("vat") + " / " + t("u1_" + (u || "PCS")) }; }

  /* ---------------------------------------------------------------- start */
  capture();
  window.SITE = {
    t: t, lang: function () { return lang; }, on: function (fn) { subs.push(fn); }, norm: norm, num: num, toast: toast, copy: copy,
    quote: quote, wa: WA, kind: KIND, page: PAGE, root: ROOT, home: HOME, reduce: reduce, open: openModal, close: closeModal, wire: wireModal,
    qtyBox: qtyBox, ctnTag: ctnTag, index: index, search: search, thumb: thumb, catUrl: CATURL, el: el,
    send: send, me: me, meSave: meSave, store: store, nudge: nudge, errText: errText, money: money, ask: ap ? askPrice : null
  };
  setLang(lang, false);
  root.classList.remove("i18n");
  onScroll();
})();
