(async function () {
  const S = await DB.getSettings();
  const id = new URLSearchParams(location.search).get("id");
  UI.boot(S, "");
  let products = [];
  try { products = await DB.getProducts(); } catch (e) { console.warn(e); }
  window.__PRODUCTS = products;

  const p = products.find(x => x.id === id);
  const pd = document.getElementById("pd");
  if (!p) {
    document.getElementById("crumb").innerHTML = '<a href="index.html">الرئيسية</a><span>/</span><span>المنتج</span>';
    pd.innerHTML = '<div class="empty" style="grid-column:1/-1"><span class="em">😕</span>المنتج ده مش موجود أو اتشال.<br><a class="btn sm" style="margin-top:12px" href="category.html">شوف المنتجات التانية</a></div>';
    return;
  }

  const c = UI.catOf(p.cat), o = UI.off(p), out = !(p.stock > 0);
  const imgs = (p.imgs && p.imgs.length) ? p.imgs : [UI.img(p)];
  document.title = p.name + " | " + S.storeName;
  document.getElementById("crumb").innerHTML =
    '<a href="index.html">الرئيسية</a><span>/</span><a href="category.html?c=' + p.cat + '">' + UI.esc(c.name) + "</a><span>/</span><span>" + UI.esc(p.name) + "</span>";

  pd.innerHTML =
    '<div class="gal"><div class="main"><img id="mainImg" src="' + UI.esc(imgs[0]) + '" alt="' + UI.esc(p.name) + '" width="800" height="800">' +
    (o ? '<span class="off">-' + o + "%</span>" : "") + (out ? '<span class="oos"><span>خلص</span></span>' : "") + "</div>" +
    (imgs.length > 1 ? '<div class="thumbs">' + imgs.map((s, i) => '<img class="' + (i ? "" : "on") + '" data-i="' + i + '" src="' + UI.esc(s) + '" alt="">').join("") + "</div>" : "") +
    "</div>" +
    '<div class="pd-info"><span class="pill" style="background:' + c.color + '1a;color:' + c.color + '">' + UI.esc(c.name) + "</span>" +
    "<h1 style='margin-top:10px'>" + UI.esc(p.name) + "</h1>" +
    '<div class="pd-price">' + UI.priceHTML(p.price) +
    (o ? '<span class="old" style="font-size:15px">' + UI.money(p.old) + "</span>" +
         '<span class="pill" style="background:#FBE9E7;color:#B3261E">خصم ' + o + "٪</span>" : "") + "</div>" +
    '<div class="pd-meta">' +
    (out ? '<span class="pill bad">خلص من المخزون</span>'
         : (p.stock <= 5 ? '<span class="pill">آخر ' + p.stock + " " + UI.qtyWord(p.stock) + "</span>" : '<span class="pill ok">متوفر</span>')) +
    '<span class="pill">الدفع عند الاستلام</span><span class="pill">توصيل 2–4 أيام</span></div>' +
    (out ? "" : '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
    '<div class="qty"><button id="minus" aria-label="أقل">−</button><span id="q">1</span><button id="plus" aria-label="أكتر">+</button></div>' +
    '<span style="font-size:12.5px;color:var(--muted)">متاح ' + p.stock + " " + UI.qtyWord(p.stock) + "</span></div>") +
    '<div class="buyrow">' +
    (out ? '<button class="btn block" disabled>خلص من المخزون</button>'
         : '<button class="btn block" id="add">أضف للسلة</button>') +
    '<a class="btn wa block" href="' + UI.waHref(S, "مرحبًا، عايز أطلب: " + p.name + " – " + UI.money(p.price) + " " + AQSA.currency + "\n" + location.href) + '" target="_blank" rel="noopener">' + UI.I.wa + " اطلب على واتساب</a>" +
    "</div>" +
    '<div class="pd-desc"><h3>الوصف</h3><p>' + UI.esc(p.desc || "منتج من " + c.name + ".") + "</p>" +
    '<div class="specs"><div><span>القسم</span><span>' + UI.esc(c.name) + "</span></div>" +
    "<div><span>الحالة</span><span>" + (out ? "غير متوفر" : "متوفر") + "</span></div>" +
    "<div><span>الدفع</span><span>عند الاستلام</span></div>" +
    "<div><span>التوصيل</span><span>" + UI.esc(S.delivery) + "</span></div></div></div></div>";

  let qty = 1;
  const qEl = document.getElementById("q");
  if (qEl) {
    document.getElementById("plus").addEventListener("click", () => { qty = Math.min(p.stock || 1, qty + 1); qEl.textContent = qty; });
    document.getElementById("minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); qEl.textContent = qty; });
  }
  const add = document.getElementById("add");
  if (add) add.addEventListener("click", () => {
    if (UI.Cart.add(p, qty)) { UI.toast("اتضاف للسلة ✓"); UI.openCart(); }
  });
  document.querySelectorAll(".thumbs img").forEach(t => t.addEventListener("click", () => {
    document.getElementById("mainImg").src = imgs[+t.getAttribute("data-i")];
    document.querySelectorAll(".thumbs img").forEach(x => x.classList.remove("on"));
    t.classList.add("on");
  }));

  const rel = products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  if (rel.length) {
    document.getElementById("relatedWrap").style.display = "block";
    document.getElementById("related").innerHTML = rel.map(UI.card).join("");
  }
})();
