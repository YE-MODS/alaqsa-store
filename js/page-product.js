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
    document.getElementById("crumb").innerHTML = '<a href="' + HOME + '">الرئيسية</a><span>/</span><span>المنتج</span>';
    pd.innerHTML = '<div class="empty" style="grid-column:1/-1"><span class="em">😕</span>المنتج ده مش موجود أو اتشال.<br><a class="btn sm" style="margin-top:12px" href="' + AQSA_BASE + 'category/">شوف المنتجات التانية</a></div>';
    return;
  }

  const c = UI.catOf(p.cat), o = UI.off(p), out = !(p.stock > 0);
  const imgs = ((p.imgs && p.imgs.length) ? p.imgs : [UI.img(p)]).map(UI.abs);
  document.title = p.name + " | " + S.storeName;
  document.getElementById("crumb").innerHTML =
    '<a href="' + HOME + '">الرئيسية</a><span>/</span><a href="' + AQSA_BASE + 'category/?c=' + p.cat + '">' + UI.esc(c.name) + "</a><span>/</span><span>" + UI.esc(p.name) + "</span>";

  const st = X.openStatus(S);

  const opts = p.opts || [];
  const sel = {};
  opts.forEach(g => { sel[g.name] = g.values[0]; });
  const optsHTML = opts.length ? '<div class="opts">' + opts.map(g =>
    '<div class="optgrp"><span class="ol">' + UI.esc(g.name) + '</span><div class="ochips">' +
    g.values.map(v => '<button type="button" class="ochip' + (v === g.values[0] ? " on" : "") +
      '" data-g="' + UI.esc(g.name) + '" data-v="' + UI.esc(v) + '">' + UI.esc(v) + "</button>").join("") +
    "</div></div>").join("") + "</div>" : "";

  const galHTML = '<div class="gal"><div class="main" id="mainBox">' +
    '<img id="mainImg" src="' + UI.esc(imgs[0]) + '" alt="' + UI.esc(p.name) + '" width="800" height="800">' +
    (o ? '<span class="off">-' + o + "%</span>" : "") +
    (out ? '<span class="oos"><span>خلص</span></span>' : "") +
    (imgs.length > 1 ? '<button type="button" class="gArrow gprev" aria-label="السابق">' + UI.I.chevR + "</button>" +
      '<button type="button" class="gArrow gnext" aria-label="التالي">' + UI.I.chevL + "</button>" : "") +
    '<button type="button" class="gzoom" aria-label="تكبير الصورة">' + UI.I.zoom + "</button>" +
    "</div>" +
    (imgs.length > 1 ? '<div class="thumbs">' + imgs.map((s, i) =>
      '<img class="' + (i ? "" : "on") + '" data-i="' + i + '" src="' + UI.esc(UI.thumb(s)) + '" alt="" loading="lazy">').join("") + "</div>" : "") +
    "</div>";

  const shareHTML = '<div class="share">' +
    '<a class="sbtn" href="' + X.shareWa(p) + '" target="_blank" rel="noopener">' + UI.I.wa + " واتساب</a>" +
    '<a class="sbtn" href="' + X.shareFb(p) + '" target="_blank" rel="noopener">' + UI.I.fb + " فيسبوك</a>" +
    '<button type="button" class="sbtn wishbtn" data-wish="' + UI.esc(p.id) + '"><span class="wi">' + UI.I.heart + '</span><span class="wt">أضف للمفضلة</span></button>' +
    "</div>";

  const videoHTML = p.video ? '<div class="vid" id="vid"><button type="button" class="vplay" id="vplay">' +
    '<img src="' + UI.esc(UI.thumb(UI.img(p))) + '" alt="" loading="lazy">' +
    '<span class="vp">' + UI.I.play + '</span><span class="vt">شوف فيديو المنتج</span></button></div>' : "";

  pd.innerHTML = galHTML +
    '<div class="pd-info"><span class="pill" style="background:' + c.color + '1a;color:' + c.color + '">' + UI.esc(c.name) + "</span>" +
    "<h1 style='margin-top:10px'>" + UI.esc(p.name) + "</h1>" +
    '<div class="pd-price">' + UI.priceHTML(p.price) +
    (o ? '<span class="old" style="font-size:15px">' + UI.money(p.old) + "</span>" +
         '<span class="pill" style="background:#FBE9E7;color:#B3261E">خصم ' + o + "٪</span>" : "") + "</div>" +
    '<div class="pd-meta">' +
    (out ? '<span class="pill bad">خلص من المخزون</span>'
         : (p.stock <= (S.lowStock || 5) ? '<span class="pill">آخر ' + p.stock + " " + UI.qtyWord(p.stock) + "</span>" : '<span class="pill ok">متوفر</span>')) +
    (S.payments.cash ? '<span class="pill">الدفع عند الاستلام</span>' : "") +
    '<span class="pill">توصيل لكل المحافظات</span>' +
    (st ? '<span class="pill ' + (st.open ? "grn" : "grey") + '"><i class="dot"></i>' + UI.esc(st.label) + "</span>" : "") + "</div>" +
    optsHTML +
    (out ? "" : '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px">' +
      '<div class="qty"><button type="button" id="minus" aria-label="أقل">−</button><span id="q">1</span><button type="button" id="plus" aria-label="أكتر">+</button></div>' +
      '<span style="font-size:12.5px;color:var(--muted)">متاح ' + p.stock + " " + UI.qtyWord(p.stock) + "</span></div>") +
    '<div class="buyrow">' +
    (out
      ? '<button class="btn block" disabled>خلص من المخزون</button>' +
        '<div class="alertbox" id="alertBox"><b>عرّفني لما يرجع</b>' +
        '<p>سيب رقمك وهنكلمك أول ما المنتج يرجع للمخزن.</p>' +
        '<div class="alrow"><input id="alName" placeholder="اسمك (اختياري)"><input id="alPhone" inputmode="tel" placeholder="01xxxxxxxxx" dir="ltr">' +
        '<button type="button" class="btn sm" id="alSend">عرّفني</button></div></div>' +
        '<a class="askwa" href="' + UI.waHref(S, "مرحبًا، عايز أعرف منتج " + p.name + " هيتوفر امتى؟") + '" target="_blank" rel="noopener">اسأل عن التوفر على واتساب</a>'
      : '<button class="btn block" id="add">أضف للسلة</button>' +
        '<a class="btn wa block" href="' + UI.waHref(S, "مرحبًا، عايز أطلب: " + p.name + " – " + UI.money(p.price) + " " + AQSA.currency + "\n" + location.href) + '" target="_blank" rel="noopener">' + UI.I.wa + " اطلب على واتساب</a>") +
    "</div>" + shareHTML +
    '<div class="pd-desc"><h3>الوصف</h3><p>' + UI.esc(p.desc || "منتج من " + c.name + ".") + "</p>" +
    '<div class="specs"><div><span>القسم</span><span>' + UI.esc(c.name) + "</span></div>" +
    "<div><span>الحالة</span><span>" + (out ? "غير متوفر" : "متوفر") + "</span></div>" +
    "<div><span>الدفع</span><span>" + (S.payments.cash ? "عند الاستلام" : "أونلاين") + "</span></div>" +
    "<div><span>التوصيل</span><span>" + UI.esc(S.delivery) + "</span></div></div>" + videoHTML + "</div></div>";

  let gi = 0;
  const mainImg = document.getElementById("mainImg");
  const setImg = i => {
    gi = (i + imgs.length) % imgs.length;
    mainImg.src = imgs[gi];
    document.querySelectorAll(".thumbs img").forEach(x => x.classList.toggle("on", +x.getAttribute("data-i") === gi));
    document.querySelectorAll(".gdots i").forEach(x => x.classList.toggle("on", +x.getAttribute("data-d") === gi));
  };
  document.querySelectorAll(".thumbs img").forEach(t => t.addEventListener("click", () => setImg(+t.getAttribute("data-i"))));
  document.querySelectorAll(".gdots i").forEach(d => d.addEventListener("click", () => setImg(+d.getAttribute("data-d"))));
  const gprev = document.querySelector(".gprev"), gnext = document.querySelector(".gnext");
  if (gprev) gprev.addEventListener("click", () => setImg(gi - 1));
  if (gnext) gnext.addEventListener("click", () => setImg(gi + 1));
  const gzoom = document.querySelector(".gzoom");
  if (gzoom) gzoom.addEventListener("click", () => X.lightbox(imgs, gi));
  if (mainImg) mainImg.addEventListener("click", () => X.lightbox(imgs, gi));

  document.querySelectorAll(".ochip").forEach(ch => ch.addEventListener("click", () => {
    const g = ch.getAttribute("data-g");
    sel[g] = ch.getAttribute("data-v");
    document.querySelectorAll(".ochip").forEach(x => { if (x.getAttribute("data-g") === g) x.classList.toggle("on", x === ch); });
  }));

  let qty = 1;
  const qEl = document.getElementById("q");
  if (qEl) {
    document.getElementById("plus").addEventListener("click", () => { qty = Math.min(p.stock || 1, qty + 1); qEl.textContent = qty; });
    document.getElementById("minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); qEl.textContent = qty; });
  }
  const add = document.getElementById("add");
  if (add) add.addEventListener("click", () => {
    if (UI.Cart.add(p, qty, sel)) { UI.toast("اتضاف للسلة ✓"); UI.openCart(); }
  });

  function ytId(url) {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : "";
  }
  const vplay = document.getElementById("vplay");
  if (vplay) vplay.addEventListener("click", () => {
    const vid = ytId(p.video);
    if (!vid) return;
    document.getElementById("vid").innerHTML = '<div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/' + vid +
      '?autoplay=1&rel=0" title="فيديو ' + UI.esc(p.name) + '" allow="accelerometer;autoplay;clipboard-write;encrypted-media;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
  });

  X.Seen.push(p.id);
  const seen = X.Seen.list(products, p.id).slice(0, 4);
  if (seen.length) {
    document.getElementById("seenWrap2").style.display = "block";
    document.getElementById("seenGrid2").innerHTML = seen.map(UI.card).join("");
  }
  const seenIds = seen.map(x => x.id);
  const rel = products.filter(x => x.cat === p.cat && x.id !== p.id && seenIds.indexOf(x.id) === -1)
    .sort((a, b) => (b.featured - a.featured) || (b.stock - a.stock)).slice(0, 4);
  if (rel.length) {
    document.getElementById("relatedWrap").style.display = "block";
    document.getElementById("related").innerHTML = rel.map(UI.card).join("");
  }

  /* ---------- التقييمات ---------- */
  const starsHTML = n => {
    let h = "";
    for (let i = 1; i <= 5; i++) h += '<span class="' + (i <= Math.round(n) ? "sf" : "se") + '">★</span>';
    return '<span class="stars">' + h + "</span>";
  };
  const fmtDate = ts => {
    try { return new Date(ts).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; }
  };

  (async function reviews() {
    let list = [];
    try { list = await DB.Reviews.forProduct(p.id); } catch (e) { console.warn(e); }
    const avg = list.length ? list.reduce((s, r) => s + (r.stars || 0), 0) / list.length : 0;
    const avgEl = document.getElementById("revAvg");
    if (avgEl) avgEl.innerHTML = list.length
      ? starsHTML(avg) + " <b>" + avg.toFixed(1) + "</b> (" + list.length + " تقييم)"
      : "لسه مفيش تقييمات";

    const listEl = document.getElementById("revList");
    if (listEl) listEl.innerHTML = list.length ? list.map(r =>
      '<div class="rev"><div class="rh"><b>' + UI.esc(r.name || "عميل") + "</b>" + starsHTML(r.stars) +
      '<span class="rd">' + fmtDate(r.ts) + "</span></div>" +
      (r.text ? '<p class="rt">' + UI.esc(r.text) + "</p>" : "") + "</div>").join("")
      : '<div class="empty" style="margin-bottom:14px">كن أول واحد يقيّم المنتج ده.</div>';

    const user = (DB.Users && DB.Users.current) ? DB.Users.current() : null;
    let stars = 5;
    const formEl = document.getElementById("revForm");
    if (!formEl) return;
    formEl.innerHTML = '<div class="revform"><b>قيّم المنتج</b>' +
      '<div class="starpick" id="starPick">' + [1,2,3,4,5].map(i => '<button type="button" data-s="' + i + '" class="on">★</button>').join("") + "</div>" +
      '<input id="rvName" placeholder="اسمك" value="' + UI.esc(user ? user.name : "") + '">' +
      '<textarea id="rvText" rows="3" placeholder="رأيك في المنتج (اختياري)"></textarea>' +
      '<button class="btn sm" id="rvSend">ابعت التقييم</button></div>';
    document.querySelectorAll("#starPick button").forEach(b => b.onclick = () => {
      stars = +b.getAttribute("data-s");
      document.querySelectorAll("#starPick button").forEach(x => x.classList.toggle("on", +x.getAttribute("data-s") <= stars));
    });
    document.getElementById("rvSend").onclick = async () => {
      const name = document.getElementById("rvName").value.trim();
      const text = document.getElementById("rvText").value.trim();
      if (!name) { UI.toast("اكتب اسمك"); return; }
      const btn = document.getElementById("rvSend");
      btn.disabled = true; btn.textContent = "بيبعت…";
      try {
        await DB.Reviews.submit(p.id, name, stars, text);
        formEl.innerHTML = '<div class="thanks">شكرًا! تقييمك هيظهر بعد المراجعة ✓</div>';
      } catch (e) { btn.disabled = false; btn.textContent = "ابعت التقييم"; UI.toast("مش قادرين نبعت التقييم"); }
    };
  })();

  /* ---------- عرّفني لما يرجع ---------- */
  const alBtn = document.getElementById("alSend");
  if (alBtn) alBtn.addEventListener("click", async () => {
    const inp = document.getElementById("alPhone");
    const phone = inp.value.replace(/\s/g, "");
    if (phone.replace(/\D/g, "").length < 10) { UI.toast("اكتب رقم موبايل صح"); return; }
    alBtn.disabled = true; alBtn.textContent = "بنحفظ…";
    try {
      const nm = document.getElementById("alName");
      await DB.Alerts.add(p.id, phone, nm ? nm.value.trim() : "");
      document.getElementById("alertBox").innerHTML = '<div class="thanks">تمام! هنكلمك على ' + UI.esc(phone) + " أول ما يرجع ✓</div>";
    } catch (e) { alBtn.disabled = false; alBtn.textContent = "عرّفني"; UI.toast("حصلت مشكلة، جرب تاني"); }
  });
})();
