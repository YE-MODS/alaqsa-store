(async function () {
  const S = await DB.getSettings();
  UI.boot(S, "home");
  let products = [];
  try { products = await DB.getProducts(); } catch (e) { console.warn(e); }
  window.__PRODUCTS = products;

  const heroImgs = [
    "assets/img/backpack.jpg", "assets/img/teddy.jpg",
    "assets/img/perfume.jpg", "assets/img/colorpencils.jpg"
  ];
  document.getElementById("hero").innerHTML =
    '<div class="hero-card"><div class="hero-txt">' +
    '<span class="kicker">● ' + UI.esc(S.branches.length) + " فروع – توصيل لكل مصر</span>" +
    "<h1>" + UI.esc(S.heroTitle) + "</h1><p>" + UI.esc(S.heroSub) + "</p>" +
    '<div class="hero-cta"><a class="btn" href="category.html">اتفرج على المنتجات ' + UI.I.arrow + "</a>" +
    '<a class="btn out" href="' + UI.waHref(S, "مرحبًا، عايز أطلب من " + S.storeName) + '" target="_blank" rel="noopener">' + UI.I.wa + " اطلب على واتساب</a></div>" +
    '<div style="display:flex;gap:14px;margin-top:16px;font-size:12.5px;color:#5B6169">' +
    "<span>✓ الدفع عند الاستلام</span><span>✓ استبدال خلال 3 أيام</span></div>" +
    "</div>" +
    '<div class="hero-visual">' + heroImgs.map((s, i) =>
      '<img src="' + s + '" alt="" width="300" height="300" loading="' + (i > 1 ? "lazy" : "eager") + '">').join("") +
    "</div></div>";

  const counts = {};
  products.forEach(p => counts[p.cat] = (counts[p.cat] || 0) + 1);
  document.getElementById("cats").innerHTML = AQSA.categories.map(c => {
    const from = products.filter(p => p.cat === c.id && p.stock > 0).reduce((m, p) => Math.min(m, p.price), Infinity);
    return '<a class="cat-card" href="category.html?c=' + c.id + '">' +
      '<img src="' + c.img + '" alt="' + UI.esc(c.name) + '" width="200" height="200" loading="lazy">' +
      '<div><div class="t">' + UI.esc(c.name) + '</div><div class="s">' + (counts[c.id] || 0) + " منتج" +
      (isFinite(from) ? " – من " + UI.money(from) + " ج.م" : "") + "</div></div>" +
      '<span class="go">' + UI.I.arrow + "</span></a>";
  }).join("");

  document.getElementById("trust").innerHTML = [
    [UI.I.truck, "توصيل لكل المحافظات"],
    [UI.I.cash, "الدفع عند الاستلام"],
    [UI.I.swap, "استبدال خلال 3 أيام"],
    [UI.I.pin, "3 فروع تزورها"]
  ].map(([ic, t]) => "<div>" + ic + "<span>" + t + "</span></div>").join("");

  const offers = products.filter(p => p.old > p.price && p.stock > 0).slice(0, 8);
  if (!offers.length) document.getElementById("secOffers").style.display = "none";
  document.getElementById("offers").innerHTML = offers.map(UI.card).join("");

  const feat = products.filter(p => p.featured).slice(0, 8);
  document.getElementById("featured").innerHTML = (feat.length ? feat : products.slice(0, 8)).map(UI.card).join("");

  document.getElementById("hours").textContent = S.hours;
  document.getElementById("branches").innerHTML = S.branches.map(b =>
    '<div class="bcard"><div class="n"><span class="dot"></span>' + UI.esc(b.name) + "</div>" +
    '<div class="a">' + UI.esc(b.addr) + "</div>" +
    '<div class="h">' + UI.esc(b.hours || S.hours) + "</div>" +
    (b.phone ? '<a class="link" style="font-size:13px;font-weight:700;color:var(--sand3);display:inline-block;margin-top:8px" href="tel:' + UI.esc(b.phone.replace(/\s/g, "")) + '">' + UI.esc(b.phone) + "</a>" : "") +
    "</div>").join("");
})();
