/* واجهة المتجر: الهيدر، الكروت، السلة، الكوبونات، الشحن، رسالة واتساب */
window.UI = (function () {
  const CUR = (window.AQSA && AQSA.currency) || "ج.م";
  const CATS = (window.AQSA && AQSA.categories) || [];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = n => (Math.round(+n || 0)).toLocaleString("en-US");
  const priceHTML = n => '<span class="price">' + money(n) + "<small> " + CUR + "</small></span>";
  const qtyWord = n => (n >= 3 && n <= 10) ? "قطع" : "قطعة";
  const catOf = id => CATS.find(c => c.id === id) || { name: "منتجات", id: id, color: "#C09055" };
  const off = p => (p.old && p.old > p.price) ? Math.round((p.old - p.price) / p.old * 100) : 0;
  const BASE = window.AQSA_BASE || "";
  const abs = s => { s = String(s == null ? "" : s); return !s ? s : (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|\.\.?\/)/i.test(s) ? s : BASE + s); };
  const img = p => (p.imgs && p.imgs[0]) || "assets/img/pencilcase.jpg";
  const thumb = src => {
    const s0 = String(src || "");
    const m = /^(?:\.\.\/)*assets\/img\/([^/]+\.jpe?g)$/i.exec(s0);
    return m ? BASE + "assets/img/t/" + m[1] : abs(s0);
  };

  const I = {
    cart: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.2l2.3 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/></svg>',
    wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.54 3.75 1.5 5.3L2 22l4.98-1.63a9.9 9.9 0 0 0 5.06 1.38c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2Zm5.7 13.9c-.24.67-1.4 1.3-1.94 1.34-.54.05-1.05.24-3.53-.9-2.98-1.36-4.86-4.5-5-4.7-.15-.2-1.2-1.7-1.2-3.24 0-1.54.8-2.3 1.1-2.6.28-.3.62-.37.83-.37.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.85 2.08.92 2.23.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.75 1.24 1.61 2.01 1.1.98 2.03 1.29 2.33 1.44.3.15.47.13.65-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.13.07.75-.17 1.42Z"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    truck: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h13v13H1z"/><path d="M14 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="1.6"/><circle cx="17.5" cy="18.5" r="1.6"/></svg>',
    cash: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>',
    swap: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h13l-3-3M21 16H8l3 3"/></svg>',
    pin: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    search: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    tag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.4"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z"/></svg>',
    heartOn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z"/></svg>',
    sun: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg>',
    moon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg>',
    share: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8 15.6 6.3M8.4 13.2l7.2 4.5"/></svg>',
    fb: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v2.9h2.1V21Z"/></svg>',
    chevL: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    chevR: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>',
    zoom: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6M11 8.5v5M8.5 11h5"/></svg>',
    user: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>',
    fire: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4 0 6.5-2.6 6.5-6 0-4.5-4-6.2-4-10.5C11 6 8 8 8 12c0 1 .3 2 .8 2.6C7.6 14.2 7 13 7 11.6 5.8 13 5.5 14.7 5.5 16c0 3.4 2.5 6 6.5 6Z"/></svg>'
  };

  /* ------------------------------ السلة ------------------------------ */
  const CK = "aqsa_checkout_v1";
  const ckRead = () => { try { return JSON.parse(localStorage.getItem(CK) || "{}"); } catch (e) { return {}; } };
  const ckWrite = o => localStorage.setItem(CK, JSON.stringify(o));

  const Cart = {
    items: [],
    checkout: {},
    load() {
      try { this.items = JSON.parse(localStorage.getItem("aqsa_cart_v1") || "[]"); } catch (e) { this.items = []; }
      this.items.forEach(i => { if (!i.key) i.key = i.id; if (!i.optText) i.optText = ""; });
      this.checkout = ckRead();
      return this;
    },
    save() { localStorage.setItem("aqsa_cart_v1", JSON.stringify(this.items)); this.badge(); try { if (window.UI) UI.renderCart(); } catch (e) {} },
    saveCk(patch) { this.checkout = Object.assign(ckRead(), patch); ckWrite(this.checkout); },
    get gov() { return this.checkout.gov || ""; },
    get pay() {
      const p = this.checkout.pay || "cash";
      return (p === "transfer" || p.indexOf("tf_") === 0) ? "cash" : p;   /* توافق مع سلة قديمة */
    },
    get coupon() { return this.checkout.coupon || null; },
    find(key) { return this.items.find(i => i.key === key); },
    add(p, qty, sel) {
      qty = Math.max(1, qty || 1);
      const selObj = sel || {};
      const names = Object.keys(selObj).filter(k => selObj[k]);
      const optText = names.map(k => k + ": " + selObj[k]).join(" · ");
      const key = p.id + (names.length ? "|" + names.sort().map(k => selObj[k]).join("/") : "");
      const it = this.find(key);
      const max = p.stock > 0 ? p.stock : 0;
      if (!max) return false;
      if (it) it.qty = Math.min(max, it.qty + qty);
      else this.items.push({ key, id: p.id, name: p.name, price: p.price, img: img(p), qty: Math.min(max, qty), stock: max, opts: selObj, optText });
      this.save(); return true;
    },
    setQty(key, q) {
      const it = this.find(key); if (!it) return;
      q = Math.round(q);
      if (q <= 0) return this.remove(key);
      it.qty = Math.min(it.stock || 99, q); this.save();
    },
    remove(key) { this.items = this.items.filter(i => i.key !== key); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
    badge() {
      const n = this.count();
      document.querySelectorAll("[data-cart-n]").forEach(el => {
        el.textContent = n; el.style.display = n ? "grid" : "none";
      });
    }
  };

  /* ------------------------------ الحسابات ------------------------------ */
  function totals(S) {
    const sub = Cart.subtotal();
    const c = Cart.coupon;
    let disc = 0, couponOk = false, couponMsg = "";
    if (c) {
      if (!c.active) couponMsg = "الكود ده موقوف";
      else if (c.expires && new Date(c.expires + "T23:59:59") < new Date()) couponMsg = "الكود انتهى";
      else if (c.maxUses > 0 && c.uses >= c.maxUses) couponMsg = "الكود خلص عدد مرات استخدامه";
      else if (c.minOrder > 0 && sub < c.minOrder) couponMsg = "الكود للطلبات فوق " + money(c.minOrder) + " " + CUR;
      else { couponOk = true; disc = c.type === "fixed" ? Math.min(c.value, sub) : Math.round(sub * c.value / 100); }
    }
    const after = Math.max(0, sub - disc);
    const govs = (S && S.shipping && S.shipping.governorates) || [];
    const g = govs.find(x => x.name === Cart.gov) || null;
    const freeOver = g && g.freeOver > 0 ? g.freeOver : ((S && S.shipping && S.shipping.freeOver) || 0);
    let ship = null, free = false;
    if (g) { if (freeOver > 0 && after >= freeOver) { ship = 0; free = true; } else ship = g.fee; }
    const total = after + (ship || 0);
    return { sub, disc, couponOk, couponMsg, coupon: c, after, gov: g, freeOver, ship, free, total };
  }

  const TF_WALLETS = [
    ["vodafone", "فودافون كاش", "assets/pay/vodafone.svg"],
    ["etisalat", "اتصالات كاش", "assets/pay/etisalat.svg"],
    ["orange", "أورنج كاش", "assets/pay/orange.svg"],
    ["we", "WE كاش", "assets/pay/we.svg"]
  ];
  const IP_KEY = "instapay";

  function tfCfg(S) { return ((S && S.payments) || {}).transfer || {}; }
  function walletOf(cfg, key, label, logo) {
    const m = cfg[key] || {};
    if (m.on === false) return null;
    const num = String(m.num || "").trim();
    if (!num) return null;   /* من غير رقم مبيظهرش للعميل */
    return { key: key, label: label, num: num, acc: String(m.name || "").trim(), logo: logo };
  }
  /* المحافظ الأربعة في فورم واحد */
  function tfWallets(S) {
    const cfg = tfCfg(S);
    if (cfg.on === false) return [];
    return TF_WALLETS.map(w => walletOf(cfg, w[0], w[1], w[2])).filter(Boolean);
  }
  /* إنستاباي فورم لوحده */
  function ipWallet(S) {
    const cfg = tfCfg(S);
    if (cfg.on === false) return null;
    return walletOf(cfg, IP_KEY, "إنستاباي", "assets/pay/instapay.png");
  }
  function payMethods(S) {
    const p = (S && S.payments) || {};
    const list = [];
    if (p.cash) list.push({ id: "cash", label: "كاش عند الاستلام", sub: "تدفع للمندوب وقت التسليم", ok: true });
    if (p.wallet && p.paymob) list.push({ id: "wallet", label: "محفظة إلكترونية", sub: "فودافون كاش / إنستاباي", ok: true });
    if (p.card) list.push({ id: "card", label: "كارت (فيزا / ماستر)", sub: "دفع أونلاين آمن", ok: !!p.paymob, badge: "قريبًا" });
    return list;
  }
  /* المحفظة اللي العميل دوس عليها (أول واحدة لو مفيش اختيار) */
  function tfSelected(S) {
    const ws = tfWallets(S);
    if (!ws.length) return null;
    const k = String(Cart.checkout.tfMethod || "");
    return ws.find(w => w.key === k) || ws[0];
  }

  /* ------------------------------ الهيدر ------------------------------ */
  function logoHTML(S) {
    return '<a class="logo" href="' + HOME + '" aria-label="' + esc(S.storeName) + '">' +
      '<img class="lg-d" src="' + BASE + 'assets/logo/logo-1-header.png" alt="' + esc(S.storeName) + '" width="105" height="40" ' +
      'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
      '<span class="wm" style="display:none"><span class="w">' + esc(S.storeName) + '</span>' +
      '<span class="r"><i></i><b></b></span></span></a>';
  }
  function navHTML(active) {
    const on = k => (k === active ? " on" : "");
    return '<nav class="nav">' +
      '<a class="' + on("home") + '" href="' + HOME + '">الرئيسية</a>' +
      CATS.map(c => '<a class="' + on(c.id) + '" href="' + AQSA_BASE + 'category/?c=' + c.id + '">' + esc(c.name) + "</a>").join("") +
      '<a class="' + on("all") + '" href="' + AQSA_BASE + 'category/">كل المنتجات</a></nav>';
  }
  function catbarHTML(active) {
    const on = k => (k === active ? " on" : "");
    return '<div class="catbar">' +
      '<a class="' + on("home") + '" href="' + HOME + '">الرئيسية</a>' +
      CATS.map(c => '<a class="' + on(c.id) + '" href="' + AQSA_BASE + 'category/?c=' + c.id + '">' + esc(c.name) + "</a>").join("") +
      '<a class="' + on("all") + '" href="' + AQSA_BASE + 'category/">كل المنتجات</a></div>';
  }
  function statusPill(S) {
    try {
      const st = window.X && X.openStatus(S);
      if (!st) return "";
      return '<span class="ost ' + (st.open ? "on" : "off") + '"><i></i>' + esc(st.label) + "</span>";
    } catch (e) { return ""; }
  }

  function headerHTML(S, active) {
    return '<div class="ann">' + statusPill(S) + '<span class="annt">' + esc(S.announcement) + "</span></div>" +
      '<header class="hdr"><div class="wrap hdr-in">' + logoHTML(S) +
      '<div class="srch" id="srch"><span class="si">' + I.search + "</span>" +
      '<input id="hq" type="search" placeholder="دور على منتج…" autocomplete="off" aria-label="بحث">' +
      '<div class="sres" id="hsres" hidden></div></div>' +
      navHTML(active) +
      '<div class="hdr-act">' +
      '<button class="iconbtn only-m" id="srchBtn" aria-label="بحث">' + I.search + "</button>" +
      '<a class="iconbtn" href="' + AQSA_BASE + 'account/" aria-label="حسابي">' + I.user + "</a>" +
      '<a class="iconbtn" href="' + AQSA_BASE + 'wishlist/" aria-label="المفضلة">' + I.heart +
      '<span class="badge" data-wish-n style="display:none">0</span></a>' +
      '<button class="iconbtn" id="themeBtn" data-theme-btn aria-label="الوضع الليلي">' + I.moon + "</button>" +
      '<button class="iconbtn" id="openCart" aria-label="السلة">' + I.cart + '<span class="badge" data-cart-n style="display:none">0</span></button>' +
      '<a class="iconbtn only-d" href="' + waHref(S, "مرحبًا، عايز أستفسر عن منتج من موقع " + S.storeName) + '" target="_blank" rel="noopener" aria-label="واتساب">' + I.wa + "</a>" +
      "</div></div></header>" + catbarHTML(active);
  }

  function footerHTML(S) {
    return '<footer><div class="wrap f-in">' +
      '<div><div class="f-logo"><img src="' + BASE + 'assets/logo/logo-1-white.png" alt="' + esc(S.storeName) + '" width="300" height="137"></div>' +
      '<p class="muted" style="font-size:13px;margin-top:10px;max-width:34ch">' + esc(S.tagline) + "</p></div>" +
      '<div><div class="f-t">الأقسام</div><ul>' + CATS.map(c => '<li><a href="' + AQSA_BASE + 'category/?c=' + c.id + '">' + esc(c.name) + "</a></li>").join("") + "</ul></div>" +
      '<div><div class="f-t">المتجر</div><ul>' +
      '<li><a href="' + AQSA_BASE + 'page/?p=about">' + esc(S.pages.about.title) + "</a></li>" +
      '<li><a href="' + AQSA_BASE + 'page/?p=returns">' + esc(S.pages.returns.title) + "</a></li>" +
      '<li><a href="' + AQSA_BASE + 'page/?p=contact">' + esc(S.pages.contact.title) + "</a></li>" +
      '<li><a href="' + AQSA_BASE + 'track/">تتبع طلبك</a></li><li><a href="' + AQSA_BASE + 'account/">حسابي</a></li></ul></div>' +
      '<div><div class="f-t">كلمنا</div><ul>' +
      '<li><a href="' + waHref(S, "مرحبًا") + '" target="_blank" rel="noopener">واتساب: ' + esc(fmtPhone(S.whatsapp)) + "</a></li>" +
      "<li>" + esc(S.hours) + "</li><li>" + esc(S.delivery) + "</li></ul></div>" +
      '<div class="f-bottom"><span>© ' + new Date().getFullYear() + " " + esc(S.storeName) + " – كل الحقوق محفوظة.</span>" +
      '<span>الأسعار بالجنيه المصري.</span></div>' +
      "</div></footer>";
  }

  /* ------------------------------ السلة: الواجهة ------------------------------ */
  function drawerHTML() {
    return '<div class="ovl" id="ovl"></div><aside class="drawer" id="drawer" aria-label="السلة">' +
      '<div class="dr-head"><h3>سلة الطلب</h3>' +
      '<button class="iconbtn" id="closeCart" aria-label="قفل">' + I.close + "</button></div>" +
      '<div class="dr-body" id="cartBody"></div><div class="dr-foot" id="cartFoot"></div></aside>' +
      '<div class="toast" id="toast"></div>';
  }

  let SETTINGS = null;

  function itemsHTML() {
    if (!Cart.items.length) return "";
    return Cart.items.map(i =>
      '<div class="ci"><img src="' + esc(thumb(i.img)) + '" alt="" loading="lazy"><div class="in">' +
      '<div class="n">' + esc(i.name) + "</div>" +
      (i.optText ? '<div class="opt">' + esc(i.optText) + "</div>" : "") +
      '<div class="p">' + money(i.price * i.qty) + " " + CUR + "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">' +
      '<div class="qty"><button data-q="-1" data-key="' + esc(i.key) + '">−</button><span>' + i.qty + "</span>" +
      '<button data-q="1" data-key="' + esc(i.key) + '">+</button></div>' +
      '<button class="rm" data-rm="' + esc(i.key) + '">' + I.trash + " شيل</button></div></div></div>").join("");
  }

  function checkoutHTML(S) {
    const ck = Cart.checkout;
    const govs = (S.shipping && S.shipping.governorates) || [];
    const t = totals(S);
    const pays = payMethods(S);
    let payHTML = "";
    if (!pays.length) {
      payHTML = '<div class="hintline">الدفع الأونلاين هيتفتح قريبًا. كلمنا على واتساب لو محتاج تدفع بطريقة تانية.</div>';
    } else {
      payHTML = pays.map(m => {
        const sel = Cart.pay === m.id && m.ok;
        return '<label class="payopt' + (m.ok ? "" : " dis") + '">' +
          '<input type="radio" name="paym" value="' + m.id + '"' + (sel ? " checked" : "") + (m.ok ? "" : " disabled") + ">" +
          '<span class="pi">' + (m.id === "cash" ? I.cash : m.tf ? (m.tf === "instapay" ? I.tag : I.cash) : m.id === "wallet" ? I.wa : I.tag) + "</span>" +
          '<span class="pt"><b>' + esc(m.label) + "</b><small>" + esc(m.sub) + "</small></span>" +
          (m.ok ? "" : '<span class="soon">' + esc(m.badge || "قريبًا") + "</span>") + "</label>";
      }).join("");
    }

    const c = Cart.coupon;
    let couponHTML;
    if (c) {
      couponHTML = '<div class="coupon-on' + (t.couponOk ? "" : " bad") + '">' + I.tag +
        '<span><b dir="ltr">' + esc(c.code) + "</b> " + (t.couponOk ? 'اتطبق · خصم <bdi dir="ltr">' + money(t.disc) + " " + CUR + "</bdi>" : esc(t.couponMsg)) + "</span>" +
        '<button type="button" id="rmCoupon">شيل</button></div>';
    } else {
      couponHTML = '<div class="coupon-row"><input id="ckCoupon" placeholder="عندك كود خصم؟" dir="ltr" autocomplete="off">' +
        '<button type="button" id="applyCoupon">طبّق</button></div>';
    }

    return '<div class="ck-sec"><div class="ck-t">بيانات الطلب</div>' +
      '<div class="field"><label>الاسم</label><input id="ckName" value="' + esc(ck.name || "") + '" placeholder="اسمك"></div>' +
      '<div class="field"><label>رقم الموبايل</label><input id="ckPhone" inputmode="tel" value="' + esc(ck.phone || "") + '" placeholder="01xxxxxxxxx"></div>' +
      '<div class="field"><label>المحافظة *</label><select id="ckGov"><option value="">اختار المحافظة</option>' +
      govs.map(g => '<option value="' + esc(g.name) + '"' + (Cart.gov === g.name ? " selected" : "") + ">" + esc(g.name) + " – " + money(g.fee) + " " + CUR + "</option>").join("") +
      "</select></div>" +
      '<div class="field"><label>العنوان بالتفصيل</label><input id="ckAddr" value="' + esc(ck.addr || "") + '" placeholder="الحي / الشارع / رقم العمارة"></div>' +
      "</div>" +
      '<div class="ck-sec"><div class="ck-t">كود الخصم</div>' + couponHTML + "</div>" +
      '<div class="ck-sec"><div class="ck-t">طريقة الدفع</div>' + payHTML + "</div>" +
      walletFormHTML(S) + instaFormHTML(S);
  }

  /* ---------------- الدفع بالتحويل ---------------- */
  /* صور التحويل بعد الضغط (dataURL) – مش بتتحفظ على الجهاز. tf للمحافظ و ip لإنستاباي */
  const TIMG = { tf: null, ip: null };
  const TKB = { tf: 0, ip: 0 };
  let LASTPAY = null;   /* تفاصيل التحويل للطلب اللي بيتبعت دلوقتي (لرسالة واتساب) */

  function compressImage(file, maxW) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//i.test(file.type || "")) { reject(new Error("الملف لازم يكون صورة")); return; }
      const fr = new FileReader();
      fr.onerror = function () { reject(new Error("مش قادرين نقرا الملف")); };
      fr.onload = function () {
        const im = new Image();
        im.onerror = function () { reject(new Error("مش قادرين نقرا الصورة دي")); };
        im.onload = function () {
          const w0 = im.width || maxW, h0 = im.height || maxW;
          const w = Math.min(maxW || 1200, w0);
          const h = Math.max(1, Math.round(h0 * (w / w0)));
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          const cx = cv.getContext("2d");
          cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h);
          cx.drawImage(im, 0, 0, w, h);
          let q = 0.72, out = cv.toDataURL("image/jpeg", q);
          while (out.length > 700000 && q > 0.42) { q -= 0.1; out = cv.toDataURL("image/jpeg", q); }
          resolve(out);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  function tfFieldsHTML(prefix, ck) {
    const img = TIMG[prefix], kb = TKB[prefix];
    return '<div class="field"><label>صورة التحويل *</label>' +
        '<label class="tfpick" for="' + prefix + 'Img" id="' + prefix + 'Pick">اختار صورة التحويل</label>' +
        '<input type="file" id="' + prefix + 'Img" accept="image/*" class="tfhide"></div>' +
      '<div class="tf-prev" id="' + prefix + 'Prev">' + (img ?
        '<img src="' + img + '" alt="صورة التحويل">' +
        '<div class="sz">' + Math.round(kb / 1024) + " كيلوبايت – جاهزة للرفع</div>" +
        '<button type="button" class="rmimg" id="' + prefix + 'Rm">شيل الصورة</button>' : "") + "</div>" +
      '<div class="field"><label>رقم العملية *</label><input id="' + prefix + 'Tx" dir="ltr" inputmode="numeric" autocomplete="off" value="' + esc(ck[prefix + "Tx"] || "") + '" placeholder="الرقم اللي في رسالة التحويل"></div>' +
      '<div class="field"><label>رقم المُحوِّل (اختياري)</label><input id="' + prefix + 'From" dir="ltr" inputmode="tel" autocomplete="off" value="' + esc(ck[prefix + "From"] || "") + '" placeholder="الرقم اللي حوّلت منه"></div>';
  }

  function walletRowHTML(w, on) {
    return '<div class="tfw' + (on ? " on" : "") + '" data-tfw="' + w.key + '">' +
      '<span class="tflogo"><img src="' + BASE + w.logo + '" alt="' + esc(w.label) + '" loading="lazy"></span>' +
      '<span class="tfn"><b>' + esc(w.label) + "</b>" + (w.acc ? "<small>" + esc(w.acc) + "</small>" : "") + "</span>" +
      '<span class="tfm"><b dir="ltr">' + esc(w.num) + "</b>" +
        '<button type="button" class="tfc" data-copy="' + esc(w.num) + '">نسخ</button></span>' +
      "</div>";
  }

  /* فورم واحد للمحافظ الأربعة */
  function walletFormHTML(S) {
    const ws = tfWallets(S);
    if (!ws.length) return "";
    const sel = tfSelected(S);
    const t = totals(S);
    return '<div class="ck-sec"><div class="ck-t">تحويل على محفظة</div>' +
      '<div class="tfbox">' +
        '<div class="tf-h">حوّل <b>' + money(t.total) + " " + CUR + "</b> على المحفظة اللي هتحوّل عليها، وبعدها ارفع صورة التحويل تحت.</div>" +
        '<div class="tfwallets">' + ws.map(w => walletRowHTML(w, sel && w.key === sel.key)).join("") + "</div>" +
        '<div class="tf-note">دوس على المحفظة اللي حوّلت عليها عشان نعرف نراجع التحويل.</div>' +
        tfFieldsHTML("tf", Cart.checkout) +
        '<button class="btn block tf-go" id="payWallet">ارفع التحويل وابعت الطلب</button>' +
      "</div></div>";
  }

  /* فورم إنستاباي لوحده */
  function instaFormHTML(S) {
    const w = ipWallet(S);
    if (!w) return "";
    const t = totals(S);
    return '<div class="ck-sec"><div class="ck-t">إنستاباي</div>' +
      '<div class="tfbox">' +
        walletRowHTML(w, true).replace(' data-tfw="instapay"', "") +
        '<div class="tf-h" style="margin-top:10px">حوّل <b>' + money(t.total) + " " + CUR + "</b> على عنوان إنستاباي اللي فوق، وبعدها ارفع صورة التحويل.</div>" +
        tfFieldsHTML("ip", Cart.checkout) +
        '<button class="btn block tf-go" id="payInsta">ارفع التحويل وابعت الطلب</button>' +
      "</div></div>";
  }

  function copyNum(num) {
    const done = () => toast("الرقم اتنسخ ✓");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(done, () => toast("انسخه بإيدك: " + num));
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = num; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("انسخه بإيدك: " + num); }
    document.body.removeChild(ta);
  }

  function wirePick(body, prefix) {
    const fi = body.querySelector("#" + prefix + "Img");
    if (!fi) return;
    fi.onchange = async function () {
      const f = fi.files && fi.files[0];
      if (!f) return;
      toast("بنضغط الصورة…");
      try {
        const d = await compressImage(f, 1200);
        TIMG[prefix] = d; TKB[prefix] = Math.round(d.length * 0.75);
        const prev = body.querySelector("#" + prefix + "Prev");
        if (prev) prev.innerHTML = '<img src="' + d + '" alt="صورة التحويل">' +
          '<div class="sz">' + Math.round(TKB[prefix] / 1024) + " كيلوبايت – جاهزة للرفع</div>" +
          '<button type="button" class="rmimg" id="' + prefix + 'Rm">شيل الصورة</button>';
        const pk = body.querySelector("#" + prefix + "Pick");
        if (pk) pk.textContent = "غيّر الصورة";
        const rm = body.querySelector("#" + prefix + "Rm");
        if (rm) rm.onclick = function () {
          TIMG[prefix] = null; TKB[prefix] = 0;
          if (prev) prev.innerHTML = "";
          fi.value = "";
          if (pk) pk.textContent = "اختار صورة التحويل";
        };
        toast("الصورة جاهزة ✓");
      } catch (e) { toast(e.message || "مشكلة في الصورة"); }
    };
  }

  function tfWire(S, body) {
    body.querySelectorAll("[data-copy]").forEach(function (b) {
      b.onclick = function (e) { e.stopPropagation(); copyNum(b.getAttribute("data-copy")); };
    });
    body.querySelectorAll("[data-tfw]").forEach(function (row) {
      row.onclick = function () {
        Cart.saveCk({ tfMethod: row.getAttribute("data-tfw") });
        renderCart();
      };
    });
    wirePick(body, "tf");
    wirePick(body, "ip");
    ["tfTx", "tfFrom", "ipTx", "ipFrom"].forEach(function (id) {
      const el = body.querySelector("#" + id); if (!el) return;
      el.addEventListener("input", function () { const p = {}; p[id] = el.value; Cart.saveCk(p); });
    });
    const bw = body.querySelector("#payWallet");
    if (bw) bw.onclick = function () { sendOrder("wallet"); };
    const bi = body.querySelector("#payInsta");
    if (bi) bi.onclick = function () { sendOrder("instapay"); };
  }

  function footHTML(S) {
    const t = totals(S);
    if (!Cart.items.length) return '<a class="btn block" href="' + AQSA_BASE + 'category/">اتفرج على المنتجات</a>';
    const shipTxt = t.gov ? (t.free ? "مجاني" : money(t.ship) + " " + CUR) : "اختار المحافظة";
    const left = Math.max(0, t.freeOver - t.after);
    return (t.freeOver > 0 && !t.free && left > 0 ?
        '<div style="font-size:12px;color:var(--muted)">ناقص ' + money(left) + " " + CUR + " ويبقى التوصيل مجاني</div>" +
        '<div class="freebar"><i style="width:' + Math.min(100, t.after / t.freeOver * 100) + '%"></i></div>' : "") +
      '<div class="sum"><span>الإجمالي</span><span>' + money(t.sub) + " " + CUR + "</span></div>" +
      (t.disc ? '<div class="sum disc"><span>خصم الكود</span><span>− ' + money(t.disc) + " " + CUR + "</span></div>" : "") +
      '<div class="sum"><span>التوصيل</span><span>' + shipTxt + "</span></div>" +
      '<div class="sum total"><span>المطلوب دفعه</span><span>' + money(t.total) + " " + CUR + "</span></div>" +
      '<button class="btn wa block" id="sendOrder" style="margin-top:10px">' + I.wa + " ابعت الطلب على واتساب</button>" +
      '<div style="font-size:11.5px;color:var(--muted);text-align:center;margin-top:6px">' +
      (S.payments.paymob ? "الدفع الأونلاين متاح" : "الدفع عند الاستلام – هنأكد الطلب على واتساب") + "</div>";
  }

  function renderCart() {
    const body = document.getElementById("cartBody"), foot = document.getElementById("cartFoot");
    if (!body || !foot) return;
    const S = SETTINGS || window.AQSA_DEMO.settings;
    if (!Cart.items.length) {
      body.innerHTML = '<div class="cart-empty"><div style="font-size:34px">🛍️</div>السلة فاضية لسه.<br>اختار من المنتجات وارجع هنا.</div>';
      foot.innerHTML = footHTML(S);
      return;
    }
    body.innerHTML = itemsHTML() + checkoutHTML(S);
    foot.innerHTML = footHTML(S);
    wireCheckout();
  }

  function wireCheckout() {
    const S = SETTINGS;
    const body = document.getElementById("cartBody");
    const g = body.querySelector("#ckGov");
    if (g) g.addEventListener("change", () => { Cart.saveCk({ gov: g.value }); document.getElementById("cartFoot").innerHTML = footHTML(S); });
    ["ckName", "ckPhone", "ckAddr"].forEach(id => {
      const el = body.querySelector("#" + id); if (!el) return;
      el.addEventListener("input", () => {
        const patch = {}; patch[id.slice(2).toLowerCase()] = el.value; Cart.saveCk(patch);
      });
    });
    const ap = body.querySelector("#applyCoupon");
    if (ap) {
      const go = () => applyCoupon(body.querySelector("#ckCoupon").value);
      ap.addEventListener("click", go);
      body.querySelector("#ckCoupon").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    }
    const rm = body.querySelector("#rmCoupon");
    if (rm) rm.addEventListener("click", () => { Cart.saveCk({ coupon: null }); toast("الكود اتشال"); renderCart(); });
    body.querySelectorAll('input[name="paym"]').forEach(r => r.addEventListener("change", () => {
      Cart.saveCk({ pay: r.value });
      renderCart();
    }));
    tfWire(S, body);
    const send = document.getElementById("sendOrder");
    if (send) send.addEventListener("click", () => sendOrder());
  }

  async function applyCoupon(code) {
    code = DB.normCode(code);
    if (!code) { toast("اكتب الكود الأول"); return; }
    let c = null;
    try { c = await DB.getCoupon(code); } catch (e) { toast("مش قادرين نتأكد من الكود دلوقتي"); return; }
    if (!c) { toast("الكود ده مش موجود"); return; }
    if (!c.active) { toast("الكود ده موقوف"); return; }
    if (c.expires && new Date(c.expires + "T23:59:59") < new Date()) { toast("الكود انتهى"); return; }
    if (c.maxUses > 0 && c.uses >= c.maxUses) { toast("الكود خلص عدد مرات استخدامه"); return; }
    if (c.minOrder > 0 && Cart.subtotal() < c.minOrder) { toast("الكود للطلبات فوق " + money(c.minOrder) + " " + CUR); return; }
    Cart.saveCk({ coupon: c });
    toast("الكود اتطبق ✓");
    renderCart();
  }

  function orderText(S, num) {
    const ck = Cart.checkout, t = totals(S);
    let out = "طلب جديد من موقع " + S.storeName + (num ? "\nرقم الطلب: " + num : "") + "\n\n";
    Cart.items.forEach((i, n) => {
      out += (n + 1) + ") " + i.name + (i.optText ? " (" + i.optText + ")" : "") + "\n   الكمية: " + i.qty + " × " + money(i.price) + " = " + money(i.price * i.qty) + " " + CUR + "\n";
    });
    out += "\nالإجمالي: " + money(t.sub) + " " + CUR;
    if (t.disc) out += "\nكود الخصم (" + t.coupon.code + "): خصم " + money(t.disc) + " " + CUR;
    out += "\nالتوصيل" + (t.gov ? " (" + t.gov.name + ")" : "") + ": " + (t.ship === null ? "—" : t.ship === 0 ? "مجاني" : money(t.ship) + " " + CUR);
    out += "\nالمطلوب دفعه: " + money(t.total) + " " + CUR;
    if (LASTPAY) {
      out += "\nطريقة الدفع: تحويل – " + LASTPAY.label + " (" + LASTPAY.num + ") – بانتظار تأكيد التحويل";
      if (LASTPAY.tx) out += "\nرقم عملية التحويل: " + LASTPAY.tx;
      if (LASTPAY.from) out += "\nالمحوّل من: " + LASTPAY.from;
      out += "\nصورة التحويل اترفعت على الموقع.";
    } else {
      const pm = payMethods(S).find(m => m.id === Cart.pay);
      out += "\nطريقة الدفع: " + (pm ? pm.label : "كاش عند الاستلام");
    }
    out += "\n\nالاسم: " + (ck.name || "") + "\nالموبايل: " + (ck.phone || "") +
      (ck.gov ? "\nالمحافظة: " + ck.gov : "") + (ck.addr ? "\nالعنوان: " + ck.addr : "");
    return out;
  }

  async function sendOrder(kindIn) {
    const S = SETTINGS;
    const ck = Cart.checkout;
    if (!Cart.items.length) return;
    if (!ck.name || !ck.name.trim()) { toast("اكتب اسمك الأول"); return; }
    if (!ck.phone || ck.phone.replace(/\D/g, "").length < 10) { toast("اكتب رقم موبايل صح"); return; }
    if (!ck.gov) { toast("اختار المحافظة عشان نحسب التوصيل"); return; }
    if (!ck.addr || ck.addr.trim().length < 6) { toast("اكتب العنوان بالتفصيل"); return; }

    const kind = kindIn || "cash";
    const isWallet = kind === "wallet", isInsta = kind === "instapay";
    const tfm = isWallet ? tfSelected(S) : (isInsta ? ipWallet(S) : null);
    if (isWallet && !tfm) { toast("اختار المحفظة اللي حوّلت عليها"); return; }
    if (isInsta && !tfm) { toast("إنستاباي لسه مش متظبط من لوحة الأدمن"); return; }
    const pfx = isInsta ? "ip" : "tf";
    if (tfm) {
      if (!TIMG[pfx]) { toast("ارفع صورة التحويل الأول"); return; }
      if (String(ck[pfx + "Tx"] || "").trim().length < 3) { toast("اكتب رقم العملية اللي في رسالة التحويل"); return; }
    }

    const t = totals(S);
    const num = DB.newOrderNum();
    const user = (DB.Users && DB.Users.current) ? DB.Users.current() : null;
    const pts = Math.round(t.total * (S.pointsRate || 0));

    /* بنفتح تاب واتساب بدري (قبل أي انتظار) عشان المتصفح ميعتبرهوش بوب-أب */
    const waWin = window.open("", "_blank");
    const killWa = () => { try { if (waWin) waWin.close(); } catch (e) {} };

    let transfer = null;
    if (tfm) {
      try {
        const txv = String(ck[pfx + "Tx"] || "").trim(), fromv = String(ck[pfx + "From"] || "").trim();
        const trId = await DB.Transfers.add({
          order: num, method: tfm.key, tx: txv, from: fromv, data: TIMG[pfx]
        });
        transfer = { method: tfm.key, label: tfm.label, num: tfm.num, tx: txv, from: fromv, img: trId };
        LASTPAY = { label: tfm.label, num: tfm.num, tx: txv, from: fromv };
      } catch (e) {
        killWa();
        toast("مش قادرين نرفع صورة التحويل – جرب تاني أو ابعتلنا على واتساب");
        return;
      }
    }

    const order = {
      num: num, name: ck.name.trim(), phone: ck.phone.trim(), gov: ck.gov, addr: ck.addr.trim(),
      pay: transfer ? "transfer" : "cash", email: user ? user.email : "",
      items: Cart.items.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, opt: i.optText || "" })),
      subtotal: t.sub, discount: t.disc, shipping: t.ship || 0, total: t.total,
      coupon: (t.couponOk && t.coupon) ? t.coupon.code : "", points: (user && pts) ? pts : 0,
      status: transfer ? "wait_confirm" : "new",
      transfer: transfer || undefined
    };

    let saved = true;
    try { await DB.Orders.create(order); } catch (e) { saved = false; console.warn(e); }
    if (user && pts) { try { await DB.Users.addPoints(user.email, pts); } catch (e) {} }

    const link = waHref(S, orderText(S, num));
    if (waWin) waWin.location.href = link; else window.open(link, "_blank");
    try { if (window.X) X.markOrdered(); } catch (e) {}
    if (t.couponOk && t.coupon) { DB.bumpCoupon(t.coupon.code).catch(() => {}); Cart.saveCk({ coupon: null }); }
    TIMG.tf = TIMG.ip = null; TKB.tf = TKB.ip = 0;
    Cart.saveCk({ tfTx: "", tfFrom: "", ipTx: "", ipFrom: "" });
    Cart.clear();
    if (transfer) toast("طلبك رقم " + num + " – مستني تأكيد التحويل، وبعدها بنشحن");
    else toast("طلبك رقم " + num + " – كمّل الإرسال على واتساب");
    if (!saved && transfer) setTimeout(() => toast("التحويل اترفع بس الطلب مااتسجلش – ابعتلنا على واتساب"), 3000);
    if (user && pts) setTimeout(() => toast("كسبت " + pts + " نقطة على الطلب ده"), 3200);
  }

  function openCart() { document.getElementById("drawer").classList.add("on"); document.getElementById("ovl").classList.add("on"); document.body.style.overflow = "hidden"; document.body.classList.add("cart-open"); }
  function closeCart() { document.getElementById("drawer").classList.remove("on"); document.getElementById("ovl").classList.remove("on"); document.body.style.overflow = ""; document.body.classList.remove("cart-open"); }

  let tTimer;
  function toast(msg) {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove("on"), 2800);
  }

  /* ------------------------------ واتساب ------------------------------ */
  function normWa(n) {
    let d = String(n || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.startsWith("00")) d = d.slice(2);
    if (d.startsWith("0")) d = "20" + d.slice(1);
    if (d.length === 10 && d.startsWith("1")) d = "20" + d;
    return d;
  }
  function waHref(S, text) { return "https://wa.me/" + normWa((S && S.whatsapp) || "") + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function fmtPhone(n) { const d = String(n || "").replace(/\D/g, ""); return d ? "+" + d : ""; }

  /* ------------------------------ كارت المنتج ------------------------------ */
  function card(p) {
    const o = off(p), out = !(p.stock > 0);
    return '<article class="pcard' + (out ? " is-out" : "") + '">' +
      '<a class="ph" href="' + AQSA_BASE + 'product/?id=' + encodeURIComponent(p.id) + '">' +
      '<img src="' + esc(thumb(img(p))) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" width="600" height="600">' +
      (o ? '<span class="off">-' + o + "%</span>" : "") +
      (out ? '<span class="oos"><span>خلص</span></span>' : "") + "</a>" +
      '<button class="wish" data-wish="' + esc(p.id) + '" aria-label="أضف للمفضلة" aria-pressed="false">' + I.heart + "</button>" +
      '<div class="bd"><a class="nm" href="' + AQSA_BASE + 'product/?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + "</a>" +
      '<div class="pr">' + priceHTML(p.price) + (o ? '<span class="old">' + money(p.old) + "</span>" : "") + "</div>" +
      (out ? '<button class="addbtn" disabled>خلص من المخزون</button>'
           : '<button class="addbtn" data-add="' + p.id + '">أضف للسلة</button>') +
      "</div></article>";
  }

  /* ------------------------------ التشغيل ------------------------------ */
  function boot(S, active) {
    SETTINGS = S;
    if (S.storeName && document.title.indexOf(S.storeName) === -1) document.title = (document.title ? document.title + " | " : "") + S.storeName;
    const h = document.getElementById("app-header");
    if (h) h.innerHTML = headerHTML(S, active);
    const f = document.getElementById("app-footer");
    if (f) f.innerHTML = footerHTML(S);
    if (window.__aqsaOffline && !document.getElementById("dbwarn")) {
      const w = document.createElement("div");
      w.id = "dbwarn"; w.className = "dbwarn";
      w.textContent = "مفيش اتصال بقاعدة البيانات: " + window.__aqsaOffline + " – الموقع شغال ببيانات تجريبية مؤقتة لحد ما تظبط الإعدادات.";
      document.body.appendChild(w);
    }
    document.body.insertAdjacentHTML("beforeend", drawerHTML());
    Cart.load(); Cart.badge(); renderCart();

    const onChip = document.querySelector(".catbar a.on");
    if (onChip && onChip.parentElement.scrollWidth > onChip.parentElement.clientWidth) {
      const bar = onChip.parentElement;
      bar.scrollLeft = onChip.offsetLeft - (bar.clientWidth - onChip.offsetWidth) / 2;
    }
    document.getElementById("openCart").addEventListener("click", openCart);
    document.getElementById("closeCart").addEventListener("click", closeCart);
    document.getElementById("ovl").addEventListener("click", closeCart);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

    document.body.insertAdjacentHTML("beforeend",
      '<a class="fabwa" href="' + waHref(S, "مرحبًا، عايز أستفسر") + '" target="_blank" rel="noopener" aria-label="كلمنا على واتساب">' + I.wa + "</a>");

    if (window.X) {
      X.Theme.init(); X.Theme.sync(X.Theme.get());
      const tb = document.getElementById("themeBtn");
      if (tb) tb.addEventListener("click", () => X.Theme.toggle());
      X.Wish.sync();
      X.Search.init();
      X.Seen.renderHome();
      X.firstOrder(S);
    }
    document.addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      if (add) {
        const id = add.getAttribute("data-add");
        const p = (window.__PRODUCTS || []).find(x => x.id === id);
        if (p && Cart.add(p, 1)) { toast("اتضاف للسلة ✓"); openCart(); }
        return;
      }
      const q = e.target.closest("[data-q]");
      if (q) { const it = Cart.find(q.getAttribute("data-id")); if (it) Cart.setQty(it.id, it.qty + (+q.getAttribute("data-q"))); return; }
      const rm = e.target.closest("[data-rm]");
      if (rm) { Cart.remove(rm.getAttribute("data-rm")); return; }
      const wb = e.target.closest("[data-wish]");
      if (wb && window.X) {
        e.preventDefault();
        const on = X.Wish.toggle(wb.getAttribute("data-wish"));
        toast(on ? "اتضاف للمفضلة ♥" : "اتشال من المفضلة");
        return;
      }
    });
  }

  return { esc, money, priceHTML, qtyWord, catOf, off, img, thumb, abs, card, boot, toast, waHref, normWa, fmtPhone,
           Cart, I, renderCart, openCart, closeCart, orderText, totals, payMethods };
})();
