const $=id=>document.getElementById(id)
  var te = new TextEncoder(), td = new TextDecoder();
  function toB64(buf) { var u = new Uint8Array(buf), t = ''; for (var i = 0; i < u.length; i++) t += String.fromCharCode(u[i]); return btoa(t); }
  function fromB64(str) { var t = atob(str.replace(/\s+/g, '')), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
  function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function caesar(t, n) {
    return t.replace(/[a-z]/gi, function (ch) { var base = ch <= 'Z' ? 65 : 97; return String.fromCharCode((ch.charCodeAt(0) - base + n + 26) % 26 + base); });
  }
  function railPattern(len, rails) {
    var idx = [], r = 0, d = 1;
    for (var i = 0; i < len; i++) { idx.push(r); if (r === 0) d = 1; else if (r === rails - 1) d = -1; r += d; }
    return idx;
  }
  function railEnc(t, rails) { var p = railPattern(t.length, rails), out = ''; for (var r = 0; r < rails; r++) for (var i = 0; i < t.length; i++) if (p[i] === r) out += t[i]; return out; }
  function railDec(t, rails) { var p = railPattern(t.length, rails), res = new Array(t.length), k = 0; for (var r = 0; r < rails; r++) for (var i = 0; i < t.length; i++) if (p[i] === r) res[i] = t[k++]; return res.join(''); }
  function aesKey(pass, salt) {
    return crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 210000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  /* Returns a promise of { out, key, name } */
  function runCipher(algo, mode, key, n, text) {
    var P = Promise.resolve();
    if (algo === 'caesar') return P.then(function () { return { name: 'Caesar', key: 'shift ' + n, out: caesar(text, mode === 'enc' ? n : -n) }; });
    if (algo === 'rail') return P.then(function () { return { name: 'Rail Fence', key: n + ' rails', out: mode === 'enc' ? railEnc(text, n) : railDec(text, n) }; });
    if (algo === 'b64') return P.then(function () { return { name: 'Base64', key: 'none (encoding)', out: mode === 'enc' ? toB64(te.encode(text)) : td.decode(fromB64(text)) }; });
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('This algorithm needs a secure page. Open the site over https or localhost.'));
    if (algo === 'sha') return crypto.subtle.digest('SHA-256', te.encode(text)).then(function (h) { return { name: 'SHA-256', key: 'none (hash)', out: toHex(h) }; });
    if (!key) return Promise.reject(new Error('Enter a secret key or passphrase first.'));
    if (algo === 'hmac') {
      return crypto.subtle.importKey('raw', te.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
        .then(function (k) { return crypto.subtle.sign('HMAC', k, te.encode(text)); })
        .then(function (sig) { return { name: 'HMAC-SHA256', key: '256-bit tag', out: toHex(sig) }; });
    }
    if (mode === 'enc') {
      var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
      return aesKey(key, salt).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, te.encode(text)); })
        .then(function (ct) {
          var all = new Uint8Array(28 + ct.byteLength);
          all.set(salt, 0); all.set(iv, 16); all.set(new Uint8Array(ct), 28);
          return { name: 'AES-256-GCM', key: 'PBKDF2, 256-bit', out: toB64(all) };
        });
    }
    var raw;
    try { raw = fromB64(text); } catch (err) { return Promise.reject(new Error('That input is not valid Base64 ciphertext. Encrypt something first, then choose "Use output as input".')); }
    if (raw.length < 45) return Promise.reject(new Error('That ciphertext is too short. Encrypt something first, then choose "Use output as input".'));
    return aesKey(key, raw.slice(0, 16)).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(16, 28) }, k, raw.slice(28)); })
      .then(function (pt) { return { name: 'AES-256-GCM', key: 'PBKDF2, 256-bit', out: td.decode(pt) }; },
            function () { throw new Error('Decryption failed: wrong passphrase, or the ciphertext was modified. AES-GCM rejects tampered data.'); });
  }

  function bindCipher() {
    var algo = $('cx-algo'), mode = $('cx-mode'), key = $('cx-key'), n = $('cx-n'), inp = $('cx-in'), out = $('cx-out');
    function layout() {
      var a = algo.value;
      $('cx-mode-wrap').hidden = a === 'hmac' || a === 'sha';
      $('cx-key-wrap').hidden = !(a === 'aes' || a === 'hmac');
      $('cx-n-wrap').hidden = !(a === 'caesar' || a === 'rail');
      if (a === 'rail') { n.min = 2; n.max = 8; if (+n.value > 8 || +n.value < 2) n.value = 3; $('cx-n-label').textContent = 'Rails'; }
      if (a === 'caesar') { n.min = 1; n.max = 25; $('cx-n-label').textContent = 'Shift'; }
      $('cx-n-out').textContent = n.value;
    }
    function run() {
      var t0 = performance.now();
      $('ro-status').textContent = 'Running';
      runCipher(algo.value, mode.value, key.value, +n.value, inp.value).then(function (r) {
        out.textContent = r.out; out.classList.remove('is-err');
        $('ro-algo').textContent = r.name; $('ro-key').textContent = r.key;
        $('ro-time').textContent = (performance.now() - t0).toFixed(1) + ' ms';
        $('ro-status').textContent = 'Success';
      }, function (err) {
        out.textContent = err.message; out.classList.add('is-err');
        $('ro-time').textContent = '–'; $('ro-status').textContent = 'Failed';
      });
    }
    algo.addEventListener('change', layout);
    n.addEventListener('input', function () { $('cx-n-out').textContent = n.value; });
    $('cx-run').addEventListener('click', run);
    $('cx-swap').addEventListener('click', function () {
      if (out.classList.contains('is-err') || $('ro-status').textContent !== 'Success') return;
      inp.value = out.textContent;
      if (!$('cx-mode-wrap').hidden) mode.value = mode.value === 'enc' ? 'dec' : 'enc';
    });
    $('cx-copy').addEventListener('click', function () {
      var b = $('cx-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out.textContent).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = b.getAttribute('data-label'); }, 1800);
      });
    });
    layout();
  }

  /* ---------- Security lab: password analyzer ---------- */
  function bindPassword() {
    var pw = $('pw'), list = $('pw-checks');
    var CHECKS = [
      ['At least 12 characters', function (v) { return v.length >= 12; }],
      ['Uppercase letters (A-Z)', function (v) { return /[A-Z]/.test(v); }],
      ['Lowercase letters (a-z)', function (v) { return /[a-z]/.test(v); }],
      ['Digits (0-9)', function (v) { return /[0-9]/.test(v); }],
      ['Special characters (!@#$%)', function (v) { return /[^A-Za-z0-9]/.test(v); }],
      ['No obvious sequence or common word', function (v) { return v.length > 0 && !/(012|123|234|345|456|567|678|789|abc|qwerty|password|admin|letmein|welcome|(.)\2\2)/i.test(v); }]
    ];
    list.innerHTML = CHECKS.map(function (c) { return '<li>' + c[0] + '</li>'; }).join('');
    function human(sec) {
      if (sec < 1) return 'Instantly';
      var units = [['second', 60], ['minute', 60], ['hour', 24], ['day', 365], ['year', 1000], ['thousand years', 1000], ['million years', 1000], ['billion years', 1000]];
      var v = sec;
      for (var i = 0; i < units.length; i++) {
        if (v < units[i][1] || i === units.length - 1) {
          if (i === units.length - 1 && v >= 1000) return 'Longer than the age of the universe';
          var r = v < 10 ? v.toFixed(1) : Math.round(v);
          return r + ' ' + units[i][0] + (i < 5 && +r !== 1 ? 's' : '');
        }
        v /= units[i][1];
      }
    }
    function upd() {
      var v = pw.value, pool = 0;
      if (/[a-z]/.test(v)) pool += 26;
      if (/[A-Z]/.test(v)) pool += 26;
      if (/[0-9]/.test(v)) pool += 10;
      if (/[^A-Za-z0-9]/.test(v)) pool += 33;
      var bits = v ? v.length * Math.log(pool) / Math.LN2 : 0;
      var lvl = !v ? ['Enter a password', 'lvl-mid'] : bits < 40 ? ['Weak', 'lvl-bad'] : bits < 70 ? ['Fair', 'lvl-mid'] : bits < 100 ? ['Strong', 'lvl-good'] : ['Very strong', 'lvl-good'];
      $('pw-bits').textContent = Math.round(bits) + ' bits';
      $('pw-level').textContent = lvl[0];
      $('pw-level').className = 'pill ' + lvl[1];
      $('pw-time').textContent = v ? human(Math.pow(2, bits) / 2 / 1e11) : '–';
      $('pw-pool').textContent = pool + ' symbols';
      $('pw-len').textContent = v.length + ' characters';
      CHECKS.forEach(function (c, i) { list.children[i].className = c[1](v) ? 'ok' : ''; });
    }
    pw.addEventListener('input', upd);
    upd();
  }

document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>{x.setAttribute('aria-selected',x===b);$('pane-'+x.dataset.pane).hidden=x!==b})})
bindCipher();bindPassword()
