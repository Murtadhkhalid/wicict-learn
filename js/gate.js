/* wiciCT Learn password gate.
 * The protected build (tools/build_protected.py) ships the app code only as app.enc:
 *   "WCL1" | salt (16 B) | iv (12 B) | AES-256-GCM ciphertext of all app scripts.
 * The key is PBKDF2-SHA256(password, salt, ITER). Without the password the app code cannot run.
 * "Keep me signed in" stores the derived key (not the password) in localStorage so the iPad
 * opens the app offline without asking again. A new password (new salt) asks again automatically. */
(function () {
  var ITER = 600000, KEY_STORE = 'wcl.key', MAGIC = 'WCL1';
  var app = document.getElementById('app');
  var hex = function (u8) { return Array.prototype.map.call(u8, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
  var b64 = function (u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
  var unb64 = function (s) { var r = atob(s), u = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u; };

  async function loadBlob() {
    var r = await fetch('app.enc', { cache: 'no-cache' });
    if (!r.ok) throw new Error('app.enc HTTP ' + r.status);
    var buf = new Uint8Array(await r.arrayBuffer());
    if (String.fromCharCode.apply(null, buf.slice(0, 4)) !== MAGIC) throw new Error('app.enc has an unknown format');
    return { salt: buf.slice(4, 20), iv: buf.slice(20, 32), data: buf.slice(32) };
  }
  async function deriveKey(pw, salt) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: ITER, hash: 'SHA-256' }, base,
      { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }
  async function decrypt(key, blob) {
    var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: blob.iv }, key, blob.data); // throws on wrong key
    return new TextDecoder().decode(plain);
  }
  function run(code) {
    app.innerHTML = '<div class="loading">Loading…</div>';
    var s = document.createElement('script');
    s.textContent = code + '\n//# sourceURL=wcl-app.js';
    document.body.appendChild(s);
  }
  window.wclSignOut = function () { localStorage.removeItem(KEY_STORE); location.reload(); };

  function form(blob, msg) {
    app.innerHTML =
      '<form class="gate" autocomplete="off">' +
      '<img src="icons/icon-192.png" alt="" class="gate-ic">' +
      '<h2>wiciCT Learn</h2>' +
      '<p class="muted">This app is for enrolled residents. Enter the access password.</p>' +
      '<input type="password" class="gate-pw" placeholder="Password" autocapitalize="off" autocorrect="off" spellcheck="false" required>' +
      '<label class="gate-keep"><input type="checkbox" checked> Keep me signed in on this device</label>' +
      '<button class="btn primary big" type="submit">Open</button>' +
      '<p class="gate-msg">' + (msg || '') + '</p>' +
      '<p class="muted small">Created and developed by Murtadha Khalid</p>' +
      '</form>';
    var f = app.querySelector('form'), pw = f.querySelector('.gate-pw'), keep = f.querySelector('.gate-keep input'),
      btn = f.querySelector('button'), out = f.querySelector('.gate-msg');
    pw.focus();
    f.onsubmit = async function (e) {
      e.preventDefault();
      btn.disabled = true; out.textContent = 'Checking…'; out.className = 'gate-msg';
      try {
        var key = await deriveKey(pw.value, blob.salt), code;
        try { code = await decrypt(key, blob); } catch (x) {
          out.textContent = 'Wrong password.'; out.className = 'gate-msg err'; btn.disabled = false; pw.select(); return;
        }
        if (keep.checked) {
          var raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
          localStorage.setItem(KEY_STORE, JSON.stringify({ salt: hex(blob.salt), k: b64(raw) }));
        }
        run(code);
      } catch (x) {
        out.textContent = 'Error: ' + x.message; out.className = 'gate-msg err'; btn.disabled = false;
      }
    };
  }

  (async function start() {
    if (!window.crypto || !crypto.subtle) { app.innerHTML = '<div class="loading err">This browser cannot open the protected app (Web Crypto is missing). Open it over https in Safari.</div>'; return; }
    var blob;
    try { blob = await loadBlob(); } catch (e) { app.innerHTML = '<div class="loading err">Could not load the app: ' + e.message + '</div>'; return; }
    try {
      var saved = JSON.parse(localStorage.getItem(KEY_STORE) || 'null');
      if (saved && saved.salt === hex(blob.salt)) {
        var key = await crypto.subtle.importKey('raw', unb64(saved.k), { name: 'AES-GCM' }, false, ['decrypt']);
        return run(await decrypt(key, blob));
      }
    } catch (e) { localStorage.removeItem(KEY_STORE); }
    form(blob, '');
  })();
})();
