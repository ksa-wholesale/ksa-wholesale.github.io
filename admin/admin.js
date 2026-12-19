/* Wholesale catalogue - admin page (owner 16 Dec 2026): the prices sit in prices.js ENCRYPTED (AES-256-GCM, key from the
   password with PBKDF2-SHA256); the password is not in any file. The right password opens them here in the browser,
   nothing is sent anywhere. The opened key is kept for this browser tab only (sessionStorage) until "Lock". */
(function () {
  "use strict";
  var d = document, E = window.WC_ENC, $ = function (id) { return d.getElementById(id); };
  var form = $("lock"), pw = $("pw"), btn = $("pwgo"), msg = $("lockmsg"), on = $("unl"), relock = $("relock");
  var SK = "wc.adm", subtle = window.crypto && window.crypto.subtle;
  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64(buf) { var u = new Uint8Array(buf), s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function keep(v) { try { if (v) sessionStorage.setItem(SK, v); else sessionStorage.removeItem(SK); } catch (e) { /* private mode */ } }
  if (!form) return;
  if (!E || !subtle || !window.WC_PRICES_SET) { msg.textContent = "This browser cannot open the prices · هذا المتصفح لا يدعم فتح الأسعار"; return; }

  function decrypt(key) {
    return subtle.decrypt({ name: "AES-GCM", iv: bytes(E.v) }, key, bytes(E.c))
      .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function derive(p) {
    return subtle.importKey("raw", new TextEncoder().encode(p), "PBKDF2", false, ["deriveKey"]).then(function (base) {
      return subtle.deriveKey({ name: "PBKDF2", salt: bytes(E.s), iterations: E.i, hash: "SHA-256" }, base,
        { name: "AES-GCM", length: 256 }, true, ["decrypt"]);
    });
  }
  function show(data) {
    window.WC_PRICES_SET(data.p, data.v);
    form.hidden = true; on.hidden = false;
  }

  /* opened before in this tab */
  var saved = null;
  try { saved = sessionStorage.getItem(SK); } catch (e) { /* private mode */ }
  if (saved) {
    subtle.importKey("raw", bytes(saved), "AES-GCM", false, ["decrypt"]).then(decrypt).then(show)
      .catch(function () { keep(null); });              /* prices file changed since: ask again */
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var p = pw.value, key = null;
    if (!p) { pw.focus(); return; }
    btn.disabled = true; msg.textContent = "Opening… · جارٍ الفتح";
    derive(p).then(function (k) { key = k; return decrypt(k); }).then(function (data) {
      pw.value = ""; msg.textContent = "";
      show(data);
      return subtle.exportKey("raw", key).then(function (raw) { keep(b64(raw)); });
    }).catch(function () {
      msg.textContent = "Wrong password · كلمة المرور غير صحيحة";
      pw.select();
    }).then(function () { btn.disabled = false; });
  });
  relock.addEventListener("click", function () {
    keep(null);
    window.WC_PRICES_SET(null);
    on.hidden = true; form.hidden = false; pw.focus();
  });
})();
