/* واجهة المتجر: الهيدر، الكروت، السلة، رسالة واتساب */
window.UI = (function () {
  const CUR = (window.AQSA && AQSA.currency) || "ج.م";
  const CATS = (window.AQSA && AQSA.categories) || [];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = n => (Math.round(+n || 0)).toLocaleString("en-US");
  const priceHTML = n => '<span class="price">' + money(n) + "<small> " + CUR + "</small></span>";
  const qtyWord = n => (n >= 3 && n <= 10) ? "قطع" : "قطعة";
  const catOf = id => CATS.find(c => c.id === id) || { name: "منتجات", id: id, color: "#C09055" };
  const off = p => (p.old && p.old > p.price) ? Math.round((p.old - p.price) / p.old * 100) : 0;
  const img = p => (p.imgs && p.imgs[0]) || "assets/img/pencilcase.jpg";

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
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>'
  };

  /* ------------------------------ السلة ------------------------------ */
  const CK = "aqsa_checkout_v1";
  const Cart = {
    items: [],
    load() { try { this.items = JSON.parse(localStorage.getItem("aqsa_cart_v1") || "[]"); } catch (e) { this.items = []; } return this; },
    save() { localStorage.setItem("aqsa_cart_v1", JSON.stringify(this.items)); this.badge(); try { if (window.UI) UI.renderCart(); } catch (e) {} },
    find(id) { return this.items.find(i => i.id === id); },
    add(p, qty) {
      qty = Math.max(1, qty || 1);
      const it = this.find(p.id);
      const max = p.stock > 0 ? p.stock : 0;
      if (!max) return false;
      if (it) it.qty = Math.min(max, it.qty + qty);
      else this.items.push({ id: p.id, name: p.name, price: p.price, img: img(p), qty: Math.min(max, qty), stock: max });
      this.save(); return true;
    },
    setQty(id, q) {
      const it = this.find(id); if (!it) return;
      q = Math.round(q);
      if (q <= 0) return this.remove(id);
      it.qty = Math.min(it.stock || 99, q); this.save();
    },
    remove(id) { this.items = this.items.filter(i => i.id !== id); this.save(); },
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

  /* ------------------------------ الهيدر ------------------------------ */
  function logoHTML(S) {
    return '<a class="logo" href="index.html" aria-label="' + esc(S.storeName) + '">' +
      '<img src="assets/logo/logo-1-header.png" alt="' + esc(S.storeName) + '" width="105" height="40" ' +
      'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
      '<span class="wm" style="display:none"><span class="w">' + esc(S.storeName) + '</span>' +
      '<span class="r"><i></i><b></b></span></span></a>';
  }
  function navHTML(active) {
    const on = k => (k === active ? " on" : "");
    return '<nav class="nav">' +
      '<a class="' + on("home") + '" href="index.html">الرئيسية</a>' +
      CATS.map(c => '<a class="' + on(c.id) + '" href="category.html?c=' + c.id + '">' + esc(c.name) + "</a>").join("") +
      '<a class="' + on("all") + '" href="category.html">كل المنتجات</a></nav>';
  }
  function catbarHTML(active) {
    const on = k => (k === active ? " on" : "");
    return '<div class="catbar">' +
      '<a class="' + on("home") + '" href="index.html">الرئيسية</a>' +
      CATS.map(c => '<a class="' + on(c.id) + '" href="category.html?c=' + c.id + '">' + esc(c.name) + "</a>").join("") +
      '<a class="' + on("all") + '" href="category.html">كل المنتجات</a></div>';
  }
  function headerHTML(S, active) {
    return '<div class="ann">' + esc(S.announcement) + "</div>" +
      '<header class="hdr"><div class="wrap hdr-in">' + logoHTML(S) + navHTML(active) +
      '<div class="hdr-act">' +
      '<a class="iconbtn" href="' + waHref(S, "مرحبًا، عايز أستفسر عن منتج من موقع " + S.storeName) + '" target="_blank" rel="noopener" aria-label="واتساب">' + I.wa + "</a>" +
      '<button class="iconbtn" id="openCart" aria-label="السلة">' + I.cart + '<span class="badge" data-cart-n style="display:none">0</span></button>' +
      "</div></div></header>" + catbarHTML(active);
  }
  function footerHTML(S) {
    return '<footer><div class="wrap f-in">' +
      '<div><div class="f-logo"><img src="assets/logo/logo-1-white.png" alt="' + esc(S.storeName) + '" width="300" height="137"></div>' +
      '<p class="muted" style="font-size:13px;margin-top:8px;max-width:34ch">' + esc(S.tagline) + "</p></div>" +
      '<div><div class="f-t">الأقسام</div><ul>' + CATS.map(c => '<li><a href="category.html?c=' + c.id + '">' + esc(c.name) + "</a></li>").join("") + "</ul></div>" +
      '<div><div class="f-t">الفروع</div><ul>' + S.branches.map(b => "<li>" + esc(b.name) + "</li>").join("") + "</ul></div>" +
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
  function renderCart() {
    const body = document.getElementById("cartBody"), foot = document.getElementById("cartFoot");
    if (!body || !foot) return;
    const S = SETTINGS || {};
    if (!Cart.items.length) {
      body.innerHTML = '<div class="cart-empty"><div style="font-size:34px">🛍️</div>السلة فاضية لسه.<br>اختار من المنتجات وارجع هنا.</div>';
      foot.innerHTML = '<a class="btn block" href="category.html">اتفرج على المنتجات</a>';
      return;
    }
    body.innerHTML = Cart.items.map(i =>
      '<div class="ci"><img src="' + esc(i.img) + '" alt=""><div class="in">' +
      '<div class="n">' + esc(i.name) + "</div>" +
      '<div class="p">' + money(i.price * i.qty) + " " + CUR + "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">' +
      '<div class="qty"><button data-q="-1" data-id="' + i.id + '">−</button><span>' + i.qty + "</span>" +
      '<button data-q="1" data-id="' + i.id + '">+</button></div>' +
      '<button class="rm" data-rm="' + i.id + '">' + I.trash + " شيل</button></div></div></div>").join("");

    const sub = Cart.subtotal();
    const free = +S.freeOver || 0, fee = +S.deliveryFee || 0;
    const left = Math.max(0, free - sub);
    const ship = free && sub >= free ? 0 : fee;
    const ck = JSON.parse(localStorage.getItem(CK) || "{}");
    foot.innerHTML =
      (free ? '<div style="font-size:12px;color:var(--muted)">' + (left ? "ناقص " + money(left) + " " + CUR + " ويبقى التوصيل مجاني" : "التوصيل مجاني على الطلب ده ✓") + "</div>" +
        '<div class="freebar"><i style="width:' + Math.min(100, sub / free * 100) + '%"></i></div>' : "") +
      '<div style="margin:10px 0 6px"><div class="field"><label>الاسم</label><input id="ckName" value="' + esc(ck.name || "") + '" placeholder="اسمك"></div>' +
      '<div class="field"><label>رقم الموبايل</label><input id="ckPhone" inputmode="tel" value="' + esc(ck.phone || "") + '" placeholder="01xxxxxxxxx"></div>' +
      '<div class="field"><label>العنوان أو ملاحظة</label><input id="ckAddr" value="' + esc(ck.addr || "") + '" placeholder="الحي / الشارع / ملاحظة"></div></div>' +
      '<div class="sum"><span>الإجمالي</span><span>' + money(sub) + " " + CUR + "</span></div>" +
      '<div class="sum"><span>التوصيل</span><span>' + (ship ? money(ship) + " " + CUR : "مجاني") + "</span></div>" +
      '<div class="sum total"><span>المطلوب دفعه</span><span>' + money(sub + ship) + " " + CUR + "</span></div>" +
      '<button class="btn wa block" id="sendOrder" style="margin-top:10px">' + I.wa + " ابعت الطلب على واتساب</button>" +
      '<div style="font-size:11.5px;color:var(--muted);text-align:center;margin-top:6px">الدفع عند الاستلام – هنأكد الطلب على واتساب.</div>';

    foot.querySelectorAll("input").forEach(inp => inp.addEventListener("input", () => {
      localStorage.setItem(CK, JSON.stringify({ name: foot.querySelector("#ckName").value, phone: foot.querySelector("#ckPhone").value, addr: foot.querySelector("#ckAddr").value }));
    }));
    const btn = foot.querySelector("#sendOrder");
    if (btn) btn.addEventListener("click", () => sendOrder());
  }

  function orderText(S) {
    const ck = JSON.parse(localStorage.getItem(CK) || "{}");
    const sub = Cart.subtotal();
    const free = +S.freeOver || 0, fee = +S.deliveryFee || 0;
    const ship = free && sub >= free ? 0 : fee;
    let t = "طلب جديد من موقع " + S.storeName + "\n\n";
    Cart.items.forEach((i, n) => {
      t += (n + 1) + ") " + i.name + "\n   الكمية: " + i.qty + " × " + money(i.price) + " = " + money(i.price * i.qty) + " " + CUR + "\n";
    });
    t += "\nالإجمالي: " + money(sub) + " " + CUR;
    t += "\nالتوصيل: " + (ship ? money(ship) + " " + CUR : "مجاني");
    t += "\nالمطلوب دفعه: " + money(sub + ship) + " " + CUR;
    if (ck.name) t += "\n\nالاسم: " + ck.name;
    if (ck.phone) t += "\nالموبايل: " + ck.phone;
    if (ck.addr) t += "\nالعنوان: " + ck.addr;
    return t;
  }
  function sendOrder() {
    const ck = JSON.parse(localStorage.getItem(CK) || "{}");
    if (!Cart.items.length) return;
    if (!ck.name || !ck.name.trim()) { toast("اكتب اسمك الأول"); return; }
    if (!ck.phone || ck.phone.replace(/\D/g, "").length < 10) { toast("اكتب رقم موبايل صح"); return; }
    const url = waHref(SETTINGS, orderText(SETTINGS));
    window.open(url, "_blank");
    toast("فتحنا واتساب – دوس إرسال هناك ✅");
  }

  function openCart() { document.getElementById("drawer").classList.add("on"); document.getElementById("ovl").classList.add("on"); document.body.style.overflow = "hidden"; }
  function closeCart() { document.getElementById("drawer").classList.remove("on"); document.getElementById("ovl").classList.remove("on"); document.body.style.overflow = ""; }

  let tTimer;
  function toast(msg) {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove("on"), 2600);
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
      '<a class="ph" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<img src="' + esc(img(p)) + '" alt="' + esc(p.name) + '" loading="lazy" width="600" height="600">' +
      (o ? '<span class="off">-' + o + "%</span>" : "") +
      (out ? '<span class="oos"><span>خلص</span></span>' : "") + "</a>" +
      '<div class="bd"><a class="nm" href="product.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + "</a>" +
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
    });
  }

  return { esc, money, priceHTML, qtyWord, catOf, off, img, card, boot, toast, waHref, normWa, fmtPhone, Cart, I, renderCart, openCart, closeCart, orderText };
})();
