/* طبقة البيانات: فايربيز Realtime Database عبر REST، أو وضع تجريبي على الجهاز */
window.DB = (function () {
  const cfg = (window.AQSA && AQSA.firebase) || {};
  const dbUrl = String(cfg.databaseURL || "").replace(/\/+$/, "");
  const live = !!(dbUrl && cfg.apiKey);
  const AUTH_KEY = "aqsa_auth_v1";
  const K = { prod: "aqsa_demo_products", set: "aqsa_demo_settings", priv: "aqsa_demo_private" };

  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------------- الوضع التجريبي ---------------- */
  function demoProducts() {
    let p = lsGet(K.prod, null);
    if (!p) { p = {}; (window.AQSA_DEMO.products || []).forEach(x => p[x.id] = x); lsSet(K.prod, p); }
    return p;
  }
  function demoSettings() {
    let s = lsGet(K.set, null);
    if (!s) { s = JSON.parse(JSON.stringify(window.AQSA_DEMO.settings)); lsSet(K.set, s); }
    return s;
  }

  /* ---------------- الجلسة ---------------- */
  function session() { try { return JSON.parse(sessionStorage.getItem(AUTH_KEY) || "null"); } catch (e) { return null; } }
  function saveSession(s) { sessionStorage.setItem(AUTH_KEY, JSON.stringify(s)); }

  const ERR = {
    EMAIL_NOT_FOUND: "الإيميل ده مش مسجل في فايربيز.",
    INVALID_PASSWORD: "الباسورد غلط.",
    INVALID_LOGIN_CREDENTIALS: "الإيميل أو الباسورد غلط.",
    INVALID_EMAIL: "صيغة الإيميل غلط.",
    USER_DISABLED: "الحساب ده موقوف.",
    TOO_MANY_ATTEMPTS_TRY_LATER: "محاولات دخول كتير – استنى شوية وجرب تاني.",
    OPERATION_NOT_ALLOWED: "لازم تفعّل Email/Password من Firebase ← Authentication ← Sign-in method.",
    MISSING_PASSWORD: "اكتب الباسورد."
  };

  async function signIn(email, password) {
    if (!live) throw new Error("الوضع التجريبي مفيهوش تسجيل دخول.");
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(cfg.apiKey), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      const code = (d && d.error && d.error.message || "").split(" ")[0];
      throw new Error(ERR[code] || "مش عارفنا ندخّلك: " + (code || r.status));
    }
    saveSession({ idToken: d.idToken, refreshToken: d.refreshToken, uid: d.localId, email: d.email, exp: Date.now() + (+d.expiresIn || 3600) * 1000 });
    return session();
  }

  function signOut() { sessionStorage.removeItem(AUTH_KEY); }
  function user() { return session(); }

  async function token() {
    const s = session();
    if (!s) return null;
    if (Date.now() < s.exp - 60000) return s.idToken;
    try {
      const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(cfg.apiKey), {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(s.refreshToken)
      });
      const d = await r.json();
      if (!r.ok) throw new Error("الجلسة انتهت، سجّل دخول تاني.");
      s.idToken = d.id_token; s.refreshToken = d.refresh_token; s.exp = Date.now() + (+d.expires_in || 3600) * 1000;
      saveSession(s); return s.idToken;
    } catch (e) { signOut(); throw new Error("الجلسة انتهت، سجّل دخول تاني."); }
  }

  /* ---------------- REST ---------------- */
  async function readPath(path) {
    const r = await fetch(dbUrl + path + ".json");
    if (!r.ok) throw new Error("مش قادر أقرأ البيانات (" + r.status + ").");
    return r.json();
  }
  async function writePath(path, method, body) {
    const t = await token();
    if (!t) throw new Error("لازم تسجّل دخول الأول.");
    const r = await fetch(dbUrl + path + ".json?auth=" + encodeURIComponent(t), {
      method, headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      if (r.status === 401 || r.status === 403) throw new Error("القواعد رفضت العملية – اتأكد إن الحساب ده مضاف في admins.");
      throw new Error("مش قادر أحفظ (" + r.status + ").");
    }
    return d;
  }

  /* ---------------- المنتجات ---------------- */
  const num = v => { const n = parseFloat(String(v).replace(/[^\d.]/g, "")); return isFinite(n) ? n : 0; };
  function norm(id, p) {
    return {
      id, name: p.name || "", cat: p.cat || "school",
      price: num(p.price), old: num(p.old), stock: Math.round(num(p.stock)),
      desc: p.desc || "", imgs: Array.isArray(p.imgs) ? p.imgs : (p.img ? [p.img] : []),
      featured: p.featured ? 1 : 0, createdAt: p.createdAt || 0, updatedAt: p.updatedAt || 0
    };
  }

  async function getProducts() {
    let obj;
    if (live) obj = await readPath("/products");
    else obj = demoProducts();
    if (!obj) return [];
    return Object.keys(obj).map(id => norm(id, obj[id] || {}))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0) || a.name.localeCompare(b.name, "ar"));
  }

  async function saveProduct(p) {
    const id = p.id || ("p" + Date.now().toString(36));
    const obj = {
      name: String(p.name || "").trim(), cat: p.cat || "school",
      price: num(p.price), old: num(p.old), stock: Math.round(num(p.stock)),
      desc: String(p.desc || ""), imgs: (p.imgs || []).slice(0, 4),
      featured: p.featured ? 1 : 0,
      createdAt: p.createdAt || Date.now(), updatedAt: Date.now()
    };
    if (!obj.name) throw new Error("اسم المنتج مطلوب.");
    if (live) await writePath("/products/" + id, "PUT", obj);
    else { const all = demoProducts(); all[id] = obj; lsSet(K.prod, all); }
    return id;
  }

  async function deleteProduct(id) {
    if (live) await writePath("/products/" + id, "DELETE");
    else { const all = demoProducts(); delete all[id]; lsSet(K.prod, all); }
  }

  /* ---------------- الإعدادات ---------------- */
  const DEF = window.AQSA_DEMO.settings;
  function normSettings(s) {
    s = s || {};
    const out = {};
    for (const k in DEF) out[k] = (s[k] === undefined || s[k] === null) ? DEF[k] : s[k];
    if (!Array.isArray(out.branches) || !out.branches.length) out.branches = DEF.branches;
    out.deliveryFee = num(out.deliveryFee);
    out.freeOver = num(out.freeOver);
    return out;
  }
  async function getSettings() {
    if (!live) return normSettings(demoSettings());
    const s = await readPath("/settings/public");
    return normSettings(s);
  }
  async function saveSettings(s) {
    const out = normSettings(s);
    if (live) await writePath("/settings/public", "PUT", out);
    else lsSet(K.set, out);
    return out;
  }
  async function getPrivate() {
    if (!live) return lsGet(K.priv, { notes: "" });
    return (await readPathAuthed("/settings/private")) || { notes: "" };
  }
  async function savePrivate(o) {
    if (live) await writePath("/settings/private", "PUT", o);
    else lsSet(K.priv, o);
  }
  async function readPathAuthed(path) {
    const t = await token();
    if (!t) throw new Error("لازم تسجّل دخول الأول.");
    const r = await fetch(dbUrl + path + ".json?auth=" + encodeURIComponent(t));
    if (r.status === 401 || r.status === 403) throw new Error("مش مسموح تقرأ الجزء ده.");
    if (!r.ok) throw new Error("مش قادر أقرأ (" + r.status + ").");
    return r.json();
  }

  return { live, signIn, signOut, user, getProducts, saveProduct, deleteProduct,
           getSettings, saveSettings, getPrivate, savePrivate, _resetDemo() { [K.prod, K.set, K.priv].forEach(k => localStorage.removeItem(k)); } };
})();
