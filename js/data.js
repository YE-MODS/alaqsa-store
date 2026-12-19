/* طبقة البيانات: Firestore عبر REST، أو وضع تجريبي على الجهاز.
   نفس الواجهة بالظبط في الوضعين، فكل الشاشات شغالة زي ما هي. */
window.DB = (function () {
  const cfg = (window.AQSA && AQSA.firebase) || {};
  const live = !!(cfg.projectId && cfg.apiKey);
  const P = cfg.projectId || "";
  const DBID = encodeURIComponent(cfg.databaseId || "(default)");
  const FS = "https://firestore.googleapis.com/v1/projects/" + P + "/databases/" + DBID + "/documents";
  const AUTH_KEY = "aqsa_auth_v1";
  const K = { prod: "aqsa_demo_products", set: "aqsa_demo_settings", priv: "aqsa_demo_private", coup: "aqsa_demo_coupons" };

  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const num = v => { const n = parseFloat(String(v).replace(/[^\d.]/g, "")); return isFinite(n) ? n : 0; };

  const DEF = window.AQSA_DEMO.settings;
  const DEF_COUPONS = window.AQSA_DEMO.coupons || [];

  /* ---------------- الوضع التجريبي ---------------- */
  function demoProducts() {
    let p = lsGet(K.prod, null);
    if (!p) { p = {}; (window.AQSA_DEMO.products || []).forEach(x => p[x.id] = x); lsSet(K.prod, p); }
    return p;
  }
  function demoSettings() {
    let s = lsGet(K.set, null);
    if (!s) { s = JSON.parse(JSON.stringify(DEF)); lsSet(K.set, s); }
    return s;
  }
  function demoCoupons() {
    let c = lsGet(K.coup, null);
    if (!c) { c = {}; DEF_COUPONS.forEach(x => c[x.code] = x); lsSet(K.coup, c); }
    return c;
  }

  /* ---------------- تسجيل الدخول (Firebase Auth – Email/Password) ---------------- */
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
      throw new Error(ERR[code] || "مش عارفين ندخّلك: " + (code || r.status));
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
      if (!r.ok) throw new Error("انتهت");
      s.idToken = d.id_token; s.refreshToken = d.refresh_token; s.exp = Date.now() + (+d.expires_in || 3600) * 1000;
      saveSession(s); return s.idToken;
    } catch (e) { signOut(); throw new Error("الجلسة انتهت، سجّل دخول تاني."); }
  }

  /* ---------------- Firestore REST ---------------- */
  function fsUrl(path, params) {
    const q = [];
    const add = (k, v) => q.push(encodeURIComponent(k) + "=" + encodeURIComponent(v));
    add("key", cfg.apiKey);
    for (const k in (params || {})) {
      const v = params[k];
      if (Array.isArray(v)) v.forEach(x => add(k, x)); else if (v !== undefined) add(k, v);
    }
    return FS + (path ? "/" + path : "") + "?" + q.join("&");
  }
  function enc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === "boolean") return { booleanValue: v };
    if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
    if (typeof v === "object") { const f = {}; for (const k in v) f[k] = enc(v[k]); return { mapValue: { fields: f } }; }
    return { stringValue: String(v) };
  }
  function dec(v) {
    if (!v) return null;
    if ("nullValue" in v) return null;
    if ("booleanValue" in v) return v.booleanValue;
    if ("integerValue" in v) return parseInt(v.integerValue, 10);
    if ("doubleValue" in v) return Number(v.doubleValue);
    if ("stringValue" in v) return v.stringValue;
    if ("timestampValue" in v) return Date.parse(v.timestampValue);
    if ("arrayValue" in v) return ((v.arrayValue && v.arrayValue.values) || []).map(dec);
    if ("mapValue" in v) { const o = {}, f = v.mapValue.fields || {}; for (const k in f) o[k] = dec(f[k]); return o; }
    return null;
  }
  function docObj(d) {
    const o = dec({ mapValue: { fields: d.fields || {} } }) || {};
    o.id = String(d.name || "").split("/").pop();
    return o;
  }
  function fieldsOf(obj) {
    const f = {};
    for (const k in obj) if (obj[k] !== undefined) f[k] = enc(obj[k]);
    return f;
  }
  async function fsFetch(url, opt, authed) {
    const headers = { "Content-Type": "application/json" };
    if (authed) { const t = await token(); if (!t) throw new Error("لازم تسجّل دخول الأول."); headers.Authorization = "Bearer " + t; }
    let r;
    try { r = await fetch(url, Object.assign({}, opt || {}, { headers })); }
    catch (e) { throw new Error("مفيش اتصال بالإنترنت أو بقاعدة البيانات."); }
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      const st = (d && d.error && d.error.status) || "";
      if (st === "PERMISSION_DENIED" || r.status === 403) throw new Error("فايربيز رفضت العملية. يا إما القواعد لسه مش متعملها Publish (Firestore ← Rules ← Publish)، يا إما الحساب مش موجود في admins.");
      if (st === "UNAUTHENTICATED" || r.status === 401) throw new Error("لازم تسجّل دخول الأول.");
      if (st === "NOT_FOUND" || r.status === 404) {
        if (/does not exist/i.test(String((d.error && d.error.message) || ""))) throw new Error("قاعدة البيانات «" + (cfg.databaseId || "(default)") + "» مش موجودة في المشروع " + P + " – راجع اسم القاعدة في js/config.js.");
        return null;
      }
      if (st === "FAILED_PRECONDITION") throw new Error("الاستعلام ده محتاج Index – انشر firestore.indexes.json.");
      throw new Error("مش قادرين نوصل لقاعدة البيانات (" + r.status + ").");
    }
    return d;
  }
  async function fsGetDoc(path, authed) { const d = await fsFetch(fsUrl(path), {}, authed); return d ? docObj(d) : null; }
  async function fsList(coll, authed) {
    const out = []; let page = null, guard = 0;
    do {
      const d = await fsFetch(fsUrl(coll, page ? { pageSize: 300, pageToken: page } : { pageSize: 300 }), {}, authed);
      if (!d) break;
      (d.documents || []).forEach(x => out.push(docObj(x)));
      page = d.nextPageToken;
    } while (page && ++guard < 20);
    return out;
  }
  async function fsSet(path, obj, authed) { await fsFetch(fsUrl(path), { method: "PATCH", body: JSON.stringify({ fields: fieldsOf(obj) }) }, authed); }
  async function fsPatch(path, obj, authed) {
    const mask = Object.keys(obj).filter(k => obj[k] !== undefined);
    await fsFetch(fsUrl(path, { "updateMask.fieldPaths": mask }), { method: "PATCH", body: JSON.stringify({ fields: fieldsOf(obj) }) }, authed);
  }
  async function fsAdd(coll, obj, authed) { const d = await fsFetch(fsUrl(coll), { method: "POST", body: JSON.stringify({ fields: fieldsOf(obj) }) }, authed); return d ? docObj(d) : null; }
  async function fsDel(path, authed) { await fsFetch(fsUrl(path), { method: "DELETE" }, authed); }
  async function fsQuery(coll, opts, authed) {
    const q = { from: [{ collectionId: coll }], limit: (opts && opts.limit) || 100 };
    if (opts && opts.where) q.where = { compositeFilter: { op: "AND", filters: opts.where.map(w => ({ fieldFilter: { field: { fieldPath: w[0] }, op: w[1], value: enc(w[2]) } })) } };
    if (opts && opts.orderBy) q.orderBy = opts.orderBy.map(o => ({ field: { fieldPath: o[0] }, direction: o[1] || "DESCENDING" }));
    const d = await fsFetch(fsUrl(":runQuery"), { method: "POST", body: JSON.stringify({ structuredQuery: q }) }, authed);
    return (d || []).filter(x => x && x.document).map(x => docObj(x.document));
  }

  /* ---------------- المنتجات ---------------- */
  function normOpts(o) {
    if (!Array.isArray(o)) return [];
    return o.map(g => ({
      name: String((g && g.name) || "").trim(),
      values: Array.isArray(g && g.values) ? g.values.map(v => String(v).trim()).filter(Boolean) : []
    })).filter(g => g.name && g.values.length).slice(0, 3);
  }
  function norm(id, p) {
    return {
      id, name: p.name || "", cat: p.cat || "school",
      price: num(p.price), old: num(p.old), stock: Math.round(num(p.stock)),
      desc: p.desc || "", imgs: Array.isArray(p.imgs) ? p.imgs : (p.img ? [p.img] : []),
      opts: normOpts(p.opts), video: String(p.video || ""),
      featured: p.featured ? 1 : 0, createdAt: p.createdAt || 0, updatedAt: p.updatedAt || 0
    };
  }
  async function getProducts() {
    let arr;
    if (live) {
      try { arr = await fsList("products"); }
      catch (e) { window.__aqsaOffline = String(e.message || e); arr = Object.keys(demoProducts()).map(id => Object.assign({ id }, demoProducts()[id])); }
    } else {
      const o = demoProducts(); arr = Object.keys(o).map(id => Object.assign({ id }, o[id]));
    }
    return arr.map(p => norm(p.id, p))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0) || a.name.localeCompare(b.name, "ar"));
  }
  async function saveProduct(p) {
    const id = p.id || ("p" + Date.now().toString(36));
    const obj = {
      name: String(p.name || "").trim(), cat: p.cat || "school",
      price: num(p.price), old: num(p.old), stock: Math.round(num(p.stock)),
      desc: String(p.desc || ""), imgs: (p.imgs || []).slice(0, 6),
      opts: normOpts(p.opts), video: String(p.video || "").trim(),
      featured: p.featured ? 1 : 0,
      createdAt: p.createdAt || Date.now(), updatedAt: Date.now()
    };
    if (!obj.name) throw new Error("اسم المنتج مطلوب.");
    if (live) await fsSet("products/" + id, obj, true);
    else { const all = demoProducts(); all[id] = obj; lsSet(K.prod, all); }
    return id;
  }
  async function deleteProduct(id) {
    if (live) await fsDel("products/" + id, true);
    else { const all = demoProducts(); delete all[id]; lsSet(K.prod, all); }
  }

  /* ---------------- الإعدادات ---------------- */
  function normSettings(s) {
    s = s || {};
    const out = {};
    for (const k in DEF) out[k] = (s[k] === undefined || s[k] === null) ? DEF[k] : s[k];

    /* الفروع: اسم + تليفون + مواعيد بس. أي عنوان قديم متخزن بيتشال هنا. */
    const brs = Array.isArray(out.branches) ? out.branches : [];
    out.branches = (brs.length ? brs : DEF.branches).map(b => ({
      name: String((b && b.name) || "").trim(),
      phone: String((b && b.phone) || "").trim(),
      hours: String((b && b.hours) || "").trim()
    })).filter(b => b.name);
    if (!out.branches.length) out.branches = DEF.branches.map(b => ({ name: b.name, phone: b.phone, hours: b.hours }));

    const sh = s.shipping || {};
    const govs = (Array.isArray(sh.governorates) && sh.governorates.length) ? sh.governorates : DEF.shipping.governorates;
    out.shipping = {
      freeOver: num(sh.freeOver === undefined ? DEF.shipping.freeOver : sh.freeOver),
      governorates: govs.map(g => ({
        name: String(g.name || "").trim(), fee: num(g.fee), freeOver: num(g.freeOver)
      })).filter(g => g.name)
    };

    out.openTime = /^\d{1,2}:\d{2}$/.test(String(out.openTime || "")) ? String(out.openTime) : DEF.openTime;
    out.closeTime = /^\d{1,2}:\d{2}$/.test(String(out.closeTime || "")) ? String(out.closeTime) : DEF.closeTime;
    out.lowStock = Math.max(0, Math.round(num(out.lowStock === undefined ? DEF.lowStock : out.lowStock)));
    out.firstOrderCoupon = normCode(out.firstOrderCoupon || "");
    out.pointsRate = Math.max(0, num(out.pointsRate === undefined ? DEF.pointsRate : out.pointsRate));
    out.ownerEmail = String(out.ownerEmail || "").trim().toLowerCase();

    const pay = s.payments || {};
    /* الدفع بالتحويل: كل طريقة ليها تشغيل/إيقاف ورقم (أو عنوان إنستاباي) واسم صاحبه.
       الأرقام جاية من الإعدادات بس – مفيش أي رقم ثابت في الكود. */
    const TF_KEYS = ["vodafone", "etisalat", "orange", "we", "instapay"];
    const tfIn = pay.transfer || {};
    const tfOut = { on: tfIn.on === undefined ? true : !!tfIn.on };
    TF_KEYS.forEach(k => {
      const m = tfIn[k] || {};
      tfOut[k] = {
        on: m.on === undefined ? true : !!m.on,
        num: String(m.num || "").trim(),
        name: String(m.name || "").trim()
      };
    });
    out.payments = {
      cash: pay.cash === undefined ? DEF.payments.cash : !!pay.cash,
      wallet: pay.wallet === undefined ? DEF.payments.wallet : !!pay.wallet,
      card: pay.card === undefined ? DEF.payments.card : !!pay.card,
      paymob: pay.paymob === undefined ? DEF.payments.paymob : !!pay.paymob,
      transfer: tfOut
    };

    const pg = s.pages || {};
    out.pages = {};
    ["about", "returns", "contact"].forEach(k => {
      const d = DEF.pages[k], v = pg[k] || {};
      out.pages[k] = { title: v.title || d.title, body: v.body === undefined ? d.body : v.body };
    });

    out.deliveryFee = undefined;
    out.freeOver = undefined;
    delete out.deliveryFee; delete out.freeOver;
    return out;
  }
  async function getSettings() {
    if (!live) return normSettings(demoSettings());
    try {
      const d = await fsGetDoc("settings/public");
      if (!d) { window.__aqsaOffline = "قاعدة البيانات موجودة بس مفيهاش إعدادات – يا إما القواعد (firestore.rules) لسه محتاجة Publish، يا إما الاستيراد (seed/) لسه ماتعملش."; return normSettings(demoSettings()); }
      return normSettings(d);
    } catch (e) { window.__aqsaOffline = String(e.message || e); return normSettings(demoSettings()); }
  }
  async function saveSettings(s) {
    const out = normSettings(s);
    if (live) await fsSet("settings/public", out, true);
    else lsSet(K.set, out);
    return out;
  }
  async function getPrivate() {
    if (!live) return lsGet(K.priv, { notes: "" });
    return (await fsGetDoc("settings/private", true)) || { notes: "" };
  }
  async function savePrivate(o) {
    if (live) await fsSet("settings/private", o, true);
    else lsSet(K.priv, o);
  }

  /* ---------------- الكوبونات ---------------- */
  const normCode = c => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9\-_]/g, "");
  function normCoupon(c) {
    return {
      code: normCode(c.code), type: c.type === "fixed" ? "fixed" : "percent",
      value: num(c.value), minOrder: num(c.minOrder),
      expires: String(c.expires || ""), maxUses: Math.round(num(c.maxUses)),
      uses: Math.round(num(c.uses)), active: c.active ? 1 : 0
    };
  }
  async function getCoupons() {
    if (!live) { const all = demoCoupons(); return Object.keys(all).map(k => normCoupon(Object.assign({ code: k }, all[k]))); }
    const arr = await fsList("coupons");
    return arr.map(c => normCoupon(c));
  }
  async function getCoupon(code) {
    code = normCode(code);
    if (!code) return null;
    if (!live) { const c = demoCoupons()[code]; return c ? normCoupon(c) : null; }
    const c = await fsGetDoc("coupons/" + code);
    return c ? normCoupon(c) : null;
  }
  async function saveCoupon(c) {
    const o = normCoupon(c);
    if (!o.code) throw new Error("اكتب كود الخصم.");
    if (!o.value) throw new Error("اكتب قيمة الخصم.");
    if (live) await fsSet("coupons/" + o.code, o, true);
    else { const all = demoCoupons(); all[o.code] = o; lsSet(K.coup, all); }
    return o;
  }
  async function deleteCoupon(code) {
    code = normCode(code);
    if (live) await fsDel("coupons/" + code, true);
    else { const all = demoCoupons(); delete all[code]; lsSet(K.coup, all); }
  }
  async function bumpCoupon(code) {
    code = normCode(code);
    const c = await getCoupon(code);
    if (!c) return;
    if (live) await fsPatch("coupons/" + code, { uses: c.uses + 1 }, false);
    else { const all = demoCoupons(); if (all[code]) { all[code].uses = (all[code].uses || 0) + 1; lsSet(K.coup, all); } }
  }

  /* ---------------- مجموعات (تقييمات / طلبات / تنبيهات / مستخدمين) ---------------- */
  const colKey = n => "aqsa_col_" + n;
  const colGet = n => lsGet(colKey(n), []);
  const colSet = (n, a) => lsSet(colKey(n), a);
  const byTs = (a, b) => (b.ts || 0) - (a.ts || 0);
  const rid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  const Reviews = {
    async forProduct(pid) {
      if (live) return fsQuery("reviews_public", { where: [["pid", "EQUAL", pid]], orderBy: [["ts", "DESCENDING"]], limit: 60 });
      return colGet("reviews").filter(r => r.pid === pid && r.status === "approved").sort(byTs);
    },
    async submit(pid, name, stars, text) {
      const rec = { id: rid("rv"), pid: pid, name: String(name || "").trim(), stars: Math.max(1, Math.min(5, Math.round(+stars || 5))), text: String(text || "").trim().slice(0, 1000), ts: Date.now(), status: "pending" };
      if (live) { await fsSet("reviews_pending/" + rec.id, rec, false); }
      else { const a = colGet("reviews"); a.unshift(rec); colSet("reviews", a); }
      return rec;
    },
    async pending() {
      if (live) return (await fsList("reviews_pending", true)).sort(byTs);
      return colGet("reviews").filter(r => r.status === "pending").sort(byTs);
    },
    async approved() {
      if (live) return (await fsList("reviews_public", true)).sort(byTs);
      return colGet("reviews").filter(r => r.status === "approved").sort(byTs);
    },
    async approve(id) {
      if (live) {
        const r = await fsGetDoc("reviews_pending/" + id, true);
        if (!r) throw new Error("التقييم مش موجود.");
        await fsSet("reviews_public/" + id, Object.assign({}, r, { status: "approved" }), true);
        await fsDel("reviews_pending/" + id, true);
        return;
      }
      const a = colGet("reviews"); const r = a.find(x => x.id === id);
      if (r) r.status = "approved"; colSet("reviews", a);
    },
    async remove(id) {
      if (live) {
        const r = await fsGetDoc("reviews_pending/" + id, true);
        if (r) { await fsDel("reviews_pending/" + id, true); return; }
        await fsDel("reviews_public/" + id, true);
        return;
      }
      colSet("reviews", colGet("reviews").filter(r => r.id !== id));
    }
  };

  const Alerts = {
    async add(pid, phone, name) {
      const rec = { id: rid("al"), pid: pid, phone: String(phone || "").trim(), name: String(name || "").trim(), ts: Date.now(), done: 0 };
      if (live) await fsSet("stock_alerts/" + rec.id, rec, false);
      else { const a = colGet("alerts"); a.unshift(rec); colSet("alerts", a); }
      return rec;
    },
    async list() {
      if (live) return (await fsList("stock_alerts", true)).sort(byTs);
      return colGet("alerts").sort(byTs);
    },
    async remove(id) {
      if (live) await fsDel("stock_alerts/" + id, true);
      else colSet("alerts", colGet("alerts").filter(a => a.id !== id));
    }
  };

  function newOrderNum() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 5; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return "AQ-" + s;
  }
  const Orders = {
    async create(o) {
      const rec = Object.assign({}, o, { num: o.num || newOrderNum(), ts: Date.now(), status: o.status || "new" });
      delete rec.id;
      if (live) await fsSet("orders/" + rec.num, rec, false);
      else { const a = colGet("orders"); a.unshift(rec); colSet("orders", a); }
      return rec;
    },
    async list() {
      if (live) return (await fsList("orders", true)).sort(byTs);
      return colGet("orders").sort(byTs);
    },
    async byNum(num) {
      num = String(num || "").trim().toUpperCase();
      if (!num) return null;
      if (live) return await fsGetDoc("orders/" + num);
      return colGet("orders").find(o => o.num === num) || null;
    },
    async setStatus(num, status) {
      if (live) await fsPatch("orders/" + num, { status: status }, true);
      else { const a = colGet("orders"); const o = a.find(x => x.num === num); if (o) o.status = status; colSet("orders", a); }
    },
    async forEmail(email) {
      email = String(email || "").toLowerCase();
      const all = await Orders.list().catch(() => []);
      return all.filter(o => String(o.email || "").toLowerCase() === email).sort(byTs);
    }
  };

  /* صور التحويل: مستند لوحده في مجموعة transfers عشان مستند الطلب يفضل خفيف */
  const Transfers = {
    async add(t) {
      const rec = {
        order: String(t.order || ""), method: String(t.method || ""),
        tx: String(t.tx || ""), from: String(t.from || ""),
        data: String(t.data || ""), ts: Date.now()
      };
      if (live) { const d = await fsAdd("transfers", rec, false); return d ? d.id : ""; }
      const a = colGet("transfers"), id = rid("tr");
      a.unshift(Object.assign({ id: id }, rec));
      colSet("transfers", a);
      return id;
    },
    async get(id) {
      id = String(id || "");
      if (!id) return null;
      if (live) return await fsGetDoc("transfers/" + id, true);
      return colGet("transfers").find(x => x.id === id) || null;
    },
    async remove(id) {
      if (live) await fsDel("transfers/" + id, true);
      else colSet("transfers", colGet("transfers").filter(x => x.id !== id));
    }
  };

  /* خصم المخزون بعد تأكيد التحويل. بيرجّع أسماء المنتجات اللي مخزونها مكنش كفاية. */
  async function deductStock(items) {
    const missing = [];
    const all = await getProducts();
    for (const it of (items || [])) {
      const p = all.find(x => x.id === it.id);
      if (!p) { missing.push(it.name || it.id); continue; }
      const have = Math.max(0, Math.round(num(p.stock)));
      const want = Math.max(0, Math.round(num(it.qty)));
      if (have < want) missing.push(p.name);
      const left = Math.max(0, have - want);
      if (left !== have) await saveProduct(Object.assign({}, p, { stock: left }));
    }
    return missing;
  }

  /* حساب العميل ونقاطه: محفوظ على الجهاز (مش جزء من قاعدة المتجر) */
  const UKEY = "aqsa_users_v1", SKEY = "aqsa_user_session";
  const Users = {
    list() { return lsGet(UKEY, []); },
    find(email) { return Users.list().find(u => u.email === String(email || "").toLowerCase()) || null; },
    current() { try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; } },
    async signUp(name, email, pass) {
      email = String(email || "").trim().toLowerCase();
      if (!name || !email || !pass) throw new Error("كمّل البيانات.");
      if (String(pass).length < 4) throw new Error("الباسورد 4 حروف على الأقل.");
      if (Users.find(email)) throw new Error("الإيميل ده مسجل قبل كده.");
      const u = { id: rid("u"), name: name, email: email, pass: pass, points: 0, ts: Date.now() };
      const a = Users.list(); a.push(u); lsSet(UKEY, a);
      localStorage.setItem(SKEY, JSON.stringify({ id: u.id, name: u.name, email: u.email }));
      return u;
    },
    async signIn(email, pass) {
      const u = Users.find(email);
      if (!u || u.pass !== pass) throw new Error("الإيميل أو الباسورد غلط.");
      localStorage.setItem(SKEY, JSON.stringify({ id: u.id, name: u.name, email: u.email }));
      return u;
    },
    signOut() { localStorage.removeItem(SKEY); },
    async addPoints(email, n) {
      const a = Users.list(); const u = a.find(x => x.email === String(email || "").toLowerCase());
      if (!u) return; u.points = (u.points || 0) + Math.max(0, Math.round(n)); lsSet(UKEY, a);
    },
    pointsOf(email) { const u = Users.find(email); return u ? (u.points || 0) : 0; }
  };

  const Staff = {
    async list() {
      if (live) return await fsList("admins", true);
      return lsGet("aqsa_staff", []);
    },
    async save(email, role) {
      email = String(email || "").trim().toLowerCase();
      if (!email) throw new Error("اكتب الإيميل.");
      const rec = { email: email, role: role === "viewer" ? "viewer" : "admin" };
      if (live) await fsSet("admins/" + email, rec, true);
      else {
        const a = lsGet("aqsa_staff", []);
        const i = a.findIndex(x => x.email === email);
        if (i > -1) a[i] = rec; else a.push(rec);
        lsSet("aqsa_staff", a);
      }
    },
    async remove(email) {
      email = String(email || "").trim().toLowerCase();
      if (live) await fsDel("admins/" + email, true);
      else lsSet("aqsa_staff", lsGet("aqsa_staff", []).filter(x => x.email !== email));
    }
  };

  const AKEY = "aqsa_admin_pw", ASESS = "aqsa_admin_ok";
  async function whoami() {
    if (!live) return { ok: true, role: "admin", local: true };
    const s = session();
    if (!s) return { ok: false, reason: "login" };
    try {
      let d = await fsGetDoc("admins/" + s.uid, true);
      if (!d && s.email) d = await fsGetDoc("admins/" + String(s.email).toLowerCase(), true);
      if (!d) return { ok: false, reason: "missing", uid: s.uid, email: s.email };
      const role = String(d.role || "").trim().toLowerCase();
      if (role !== "admin" && role !== "viewer") return { ok: false, reason: "badrole", message: "مستند الأدمن بتاعك مفيهوش دور صريح. حط role = admin أو viewer.", uid: s.uid, email: s.email };
      return { ok: true, role: role, uid: s.uid, email: s.email };
    } catch (e) {
      const m = String((e && e.message) || "");
      if (/رفضت|permission|PERMISSION/i.test(m)) return { ok: false, reason: "rules", message: m, uid: s.uid };
      return { ok: false, reason: "error", message: m, uid: s.uid };
    }
  }
  const Admin = {
    pass() { return localStorage.getItem(AKEY) || "admin123"; },
    setPass(p) { if (String(p || "").length < 4) throw new Error("الباسورد 4 حروف على الأقل."); localStorage.setItem(AKEY, String(p)); },
    ok() { return live ? !!user() : localStorage.getItem(ASESS) === "1"; },
    async login(email, pw) {
      if (live) { await signIn(email, pw); return true; }
      if (String(pw) !== Admin.pass()) throw new Error("الباسورد غلط.");
      localStorage.setItem(ASESS, "1");
      return true;
    },
    logout() { if (live) signOut(); else localStorage.removeItem(ASESS); }
  };

  /* ---------------- استيراد البيانات التجريبية لقاعدة فايربيز (مرة واحدة) ---------------- */
  async function seedAll(log) {
    if (!live) throw new Error("الاستيراد ده للوضع الحقيقي بس.");
    const say = m => { if (typeof log === "function") log(m); };
    const prods = window.AQSA_DEMO.products || [];
    for (let i = 0; i < prods.length; i++) {
      const p = prods[i];
      const o = Object.assign({}, p, { createdAt: Date.now() - i * 60000, updatedAt: Date.now() - i * 60000 });
      delete o.id;
      await fsSet("products/" + p.id, o, true);
      say("منتج: " + p.name);
    }
    const s = normSettings(DEF);
    await fsSet("settings/public", s, true);
    say("الإعدادات + جدول المحافظات (" + s.shipping.governorates.length + " محافظة) + الصفحات");
    for (let i = 0; i < DEF_COUPONS.length; i++) {
      const c = DEF_COUPONS[i];
      await fsSet("coupons/" + c.code, normCoupon(c), true);
      say("كوبون: " + c.code);
    }
    say("خلص الاستيراد ✓");
    return true;
  }

  return { live, normCode, signIn, signOut, user, authToken: token, getProducts, saveProduct, deleteProduct,
           getSettings, saveSettings, getPrivate, savePrivate,
           getCoupons, getCoupon, saveCoupon, deleteCoupon, bumpCoupon,
           Reviews, Alerts, Orders, Transfers, deductStock, Users, Admin, Staff, newOrderNum, seedAll, whoami,
           _resetDemo() { [K.prod, K.set, K.priv, K.coup].forEach(k => localStorage.removeItem(k)); } };
})();
