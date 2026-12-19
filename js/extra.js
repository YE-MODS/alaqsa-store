/* إضافات المتجر: المفضلة، شوهد مؤخرًا، البحث، الوضع الليلي، المشاركة، حالة المحل، تكبير الصور */
window.X = (function () {
  const K = { wish: "aqsa_wish_v1", seen: "aqsa_seen_v1", theme: "aqsa_theme", ordered: "aqsa_ordered_v1" };
  const esc = s => UI.esc(s);
  const money = UI.money;

  /* ------------------------------ الوضع الليلي ------------------------------ */
  const Theme = {
    get() {
      const saved = localStorage.getItem(K.theme);
      if (saved === "dark" || saved === "light") return saved;
      return (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    },
    apply(t) {
      document.documentElement.setAttribute("data-theme", t);
      try { localStorage.setItem(K.theme, t); } catch (e) {}
      Theme.sync(t);
    },
    toggle() { Theme.apply(Theme.get() === "dark" ? "light" : "dark"); },
    sync(t) {
      t = t || Theme.get();
      document.querySelectorAll("[data-theme-btn]").forEach(b => {
        b.innerHTML = t === "dark" ? UI.I.sun : UI.I.moon;
        b.setAttribute("aria-label", t === "dark" ? "الوضع النهاري" : "الوضع الليلي");
        b.setAttribute("aria-pressed", t === "dark");
      });
    },
    init() { document.documentElement.setAttribute("data-theme", Theme.get()); }
  };

  /* ------------------------------ المفضلة ------------------------------ */
  const Wish = {
    ids() { try { const a = JSON.parse(localStorage.getItem(K.wish) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    has(id) { return Wish.ids().indexOf(id) > -1; },
    toggle(id) {
      const a = Wish.ids(), i = a.indexOf(id);
      if (i > -1) a.splice(i, 1); else a.unshift(id);
      try { localStorage.setItem(K.wish, JSON.stringify(a)); } catch (e) {}
      Wish.sync();
      return i === -1;
    },
    remove(id) {
      const a = Wish.ids().filter(x => x !== id);
      try { localStorage.setItem(K.wish, JSON.stringify(a)); } catch (e) {}
      Wish.sync();
    },
    sync() {
      const a = Wish.ids();
      document.querySelectorAll("[data-wish-n]").forEach(el => {
        el.textContent = a.length; el.style.display = a.length ? "grid" : "none";
      });
      document.querySelectorAll("[data-wish]").forEach(b => {
        const on = a.indexOf(b.getAttribute("data-wish")) > -1;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
        if (b.classList.contains("wish")) b.innerHTML = on ? UI.I.heartOn : UI.I.heart;
        const t = b.querySelector(".wt");
        if (t) t.textContent = on ? "في المفضلة" : "أضف للمفضلة";
      });
    }
  };

  /* ------------------------------ شوهد مؤخرًا ------------------------------ */
  const Seen = {
    ids() { try { const a = JSON.parse(localStorage.getItem(K.seen) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    push(id) {
      const a = Seen.ids().filter(x => x !== id);
      a.unshift(id);
      try { localStorage.setItem(K.seen, JSON.stringify(a.slice(0, 12))); } catch (e) {}
    },
    list(products, except) {
      return Seen.ids().filter(id => id !== except)
        .map(id => products.find(p => p.id === id)).filter(Boolean).slice(0, 6);
    },
    renderHome() {
      const wrap = document.getElementById("seenWrap");
      if (!wrap) return;
      const items = Seen.list(window.__PRODUCTS || [], null);
      if (!items.length) { wrap.style.display = "none"; return; }
      wrap.style.display = "block";
      document.getElementById("seenGrid").innerHTML = items.map(UI.card).join("");
    }
  };

  /* ------------------------------ البحث الفوري ------------------------------ */
  async function ensureProducts() {
    if (window.__PRODUCTS && window.__PRODUCTS.length) return window.__PRODUCTS;
    try { window.__PRODUCTS = await DB.getProducts(); } catch (e) { window.__PRODUCTS = window.__PRODUCTS || []; }
    return window.__PRODUCTS;
  }

  const Search = {
    init() {
      const box = document.getElementById("srch");
      const inp = document.getElementById("hq");
      const res = document.getElementById("hsres");
      const btn = document.getElementById("srchBtn");
      if (!box || !inp || !res) return;
      if (btn) btn.addEventListener("click", () => {
        const on = box.classList.toggle("open");
        if (on) setTimeout(() => inp.focus(), 30);
      });
      let t;
      inp.addEventListener("input", () => {
        clearTimeout(t);
        t = setTimeout(() => Search.show(inp.value), 110);
      });
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); const q = inp.value.trim(); if (q) location.href = AQSA_BASE + "category/?q=" + encodeURIComponent(q); }
        if (e.key === "Escape") Search.close();
      });
      document.addEventListener("click", e => {
        if (!box.contains(e.target) && e.target !== btn && !(btn && btn.contains(e.target))) Search.close();
      });
    },
    async show(q) {
      const res = document.getElementById("hsres");
      const inp = document.getElementById("hq");
      if (!res) return;
      q = String(q || "").trim();
      if (q.length < 2) { res.hidden = true; res.innerHTML = ""; return; }
      const all = await ensureProducts();
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = all.filter(p => {
        const hay = (p.name + " " + (p.desc || "") + " " + UI.catOf(p.cat).name).toLowerCase();
        return words.every(w => hay.indexOf(w) > -1);
      }).slice(0, 6);
      if (!hits.length) {
        res.innerHTML = '<div class="sempty">مفيش نتايج لـ «' + esc(q) + '»</div>';
      } else {
        res.innerHTML = hits.map(p =>
          '<a class="sitem" href="' + AQSA_BASE + 'product/?id=' + encodeURIComponent(p.id) + '">' +
          '<img src="' + esc(UI.thumb(UI.img(p))) + '" alt="" loading="lazy">' +
          '<span class="sn">' + esc(p.name) + '<small>' + money(p.price) + " " + AQSA.currency + "</small></span></a>").join("") +
          '<a class="sall" href="' + AQSA_BASE + 'category/?q=' + encodeURIComponent(q) + '">شوف كل النتايج</a>';
      }
      res.hidden = false;
      if (inp) inp.setAttribute("aria-expanded", "true");
    },
    close() {
      const res = document.getElementById("hsres");
      const box = document.getElementById("srch");
      if (res) { res.hidden = true; }
      if (box && window.innerWidth < 1000) box.classList.remove("open");
    }
  };

  /* ------------------------------ حالة المحل ------------------------------ */
  function openStatus(S) {
    const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "")); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const o = toMin(S && S.openTime), c = toMin(S && S.closeTime);
    if (o === null || c === null) return null;
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    const open = o <= c ? (m >= o && m < c) : (m >= o || m < c);
    const fmt = x => {
      const h = Math.floor(x / 60), mi = x % 60, h12 = h % 12 === 0 ? 12 : h % 12;
      return h12 + ":" + String(mi).padStart(2, "0") + (h < 12 ? " ص" : " م");
    };
    return { open, label: open ? "مفتوح الآن" : "مقفل دلوقتي", sub: open ? "بيقفل " + fmt(c) : "بيفتح " + fmt(o) };
  }

  /* ------------------------------ حالة الطلب ------------------------------ */
  const OSTAT = {
    new: ["جديد", "st-new"],
    wait_confirm: ["بانتظار تأكيد التحويل", "st-wait"],
    confirmed: ["اتأكد التحويل", "st-ok"],
    rejected: ["التحويل مرفوض", "st-bad"],
    shipped: ["تم الشحن", "st-ship"],
    delivered: ["تم التسليم", "st-done"]
  };
  function statusPill(st) {
    const v = OSTAT[st] || OSTAT.new;
    return '<span class="stp ' + v[1] + '">' + v[0] + "</span>";
  }

  /* ------------------------------ مشاركة ------------------------------ */
  function shareWa(p) {
    const url = new URL(AQSA_BASE + "product/?id=" + encodeURIComponent(p.id), location.href).href;
    return "https://wa.me/?text=" + encodeURIComponent(p.name + " – " + money(p.price) + " " + AQSA.currency + "\n" + url);
  }
  function shareFb(p) {
    const url = new URL(AQSA_BASE + "product/?id=" + encodeURIComponent(p.id), location.href).href;
    return "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
  }

  /* ------------------------------ تكبير الصور ------------------------------ */
  function lightbox(imgs, i) {
    imgs = imgs || [];
    if (!imgs.length) return;
    let idx = i || 0;
    const ov = document.createElement("div");
    ov.className = "lbox";
    ov.innerHTML =
      '<button class="lx" aria-label="قفل">✕</button>' +
      (imgs.length > 1 ? '<button class="lp lprev" aria-label="السابق">' + UI.I.chevR + "</button>" : "") +
      '<div class="lwrap"><img id="lbImg" src="" alt=""></div>' +
      (imgs.length > 1 ? '<button class="lp lnext" aria-label="التالي">' + UI.I.chevL + "</button>" : "") +
      '<div class="lcount"><span id="lbi">1</span> / ' + imgs.length + "</div>";
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    const im = ov.querySelector("#lbImg"), cnt = ov.querySelector("#lbi");
    const set = () => { im.src = imgs[idx]; if (cnt) cnt.textContent = idx + 1; };
    const close = () => { ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); };
    const key = e => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight" && imgs.length > 1) { idx = (idx + 1) % imgs.length; set(); }
      if (e.key === "ArrowLeft" && imgs.length > 1) { idx = (idx - 1 + imgs.length) % imgs.length; set(); }
    };
    set();
    ov.querySelector(".lx").onclick = close;
    ov.addEventListener("click", e => { if (e.target === ov || e.target.classList.contains("lwrap")) close(); });
    const prev = ov.querySelector(".lprev"), next = ov.querySelector(".lnext");
    if (prev) prev.onclick = e => { e.stopPropagation(); idx = (idx - 1 + imgs.length) % imgs.length; set(); };
    if (next) next.onclick = e => { e.stopPropagation(); idx = (idx + 1) % imgs.length; set(); };
    im.addEventListener("click", e => {
      e.stopPropagation();
      ov.classList.toggle("zoom");
      if (ov.classList.contains("zoom")) {
        const r = im.getBoundingClientRect();
        im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%";
      }
    });
    document.addEventListener("keydown", key);
  }

  /* ------------------------------ كود أول طلب ------------------------------ */
  async function firstOrder(S) {
    try {
      if (!S || !S.firstOrderCoupon) return;
      if (localStorage.getItem(K.ordered)) return;
      if (UI.Cart.coupon) return;
      if (!UI.Cart.items.length) return;
      const c = await DB.getCoupon(S.firstOrderCoupon);
      if (!c || !c.active) return;
      if (c.expires && new Date(c.expires + "T23:59:59") < new Date()) return;
      if (c.maxUses > 0 && c.uses >= c.maxUses) return;
      if (c.minOrder > 0 && UI.Cart.subtotal() < c.minOrder) return;
      UI.Cart.saveCk({ coupon: c, auto: 1 });
      UI.renderCart();
    } catch (e) {}
  }
  function markOrdered() { try { localStorage.setItem(K.ordered, "1"); } catch (e) {} }

  return { Theme, Wish, Seen, Search, openStatus, shareWa, shareFb, lightbox, firstOrder, markOrdered, ensureProducts, statusPill, OSTAT };
})();
