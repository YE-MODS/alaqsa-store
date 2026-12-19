(async function () {
  const S = await DB.getSettings();
  const qs = new URLSearchParams(location.search);
  const catId = qs.get("c") || "";
  UI.boot(S, catId || "all");
  document.getElementById("searchIcon").innerHTML = UI.I.search;

  let products = [];
  try { products = await DB.getProducts(); } catch (e) { console.warn(e); }
  window.__PRODUCTS = products;

  const cat = AQSA.categories.find(c => c.id === catId);
  const title = cat ? cat.name : "كل المنتجات";
  document.getElementById("catTitle").textContent = title;
  document.getElementById("crumbNow").textContent = title;
  document.title = title + " | " + S.storeName;

  const state = { f: qs.get("f") || "all", sort: "new", q: qs.get("q") || "" };
  const chipsEl = document.getElementById("chips");

  function chips() {
    const list = [["all", "الكل"], ["offers", "عروض"], ["in", "متوفر"]];
    let html = list.map(([k, t]) => '<button class="chip' + (state.f === k ? " on" : "") + '" data-f="' + k + '">' + t + "</button>").join("");
    if (!catId) html += AQSA.categories.map(c => '<a class="chip" href="' + AQSA_BASE + 'category/?c=' + c.id + '">' + UI.esc(c.name) + "</a>").join("");
    chipsEl.innerHTML = html;
  }

  function apply() {
    let list = products.filter(p => !catId || p.cat === catId);
    if (state.f === "offers") list = list.filter(p => p.old > p.price);
    if (state.f === "in") list = list.filter(p => p.stock > 0);
    if (state.q.trim()) {
      const q = state.q.trim().toLowerCase();
      list = list.filter(p => (p.name + " " + p.desc + " " + UI.catOf(p.cat).name).toLowerCase().includes(q));
    }
    if (state.sort === "cheap") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "exp") list.sort((a, b) => b.price - a.price);
    else if (state.sort === "off") list.sort((a, b) => UI.off(b) - UI.off(a));
    else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    document.getElementById("grid").innerHTML = list.map(UI.card).join("");
    document.getElementById("empty").innerHTML = list.length ? "" :
      '<div class="empty"><span class="em">🔍</span>مفيش منتجات بالفلتر ده. جرب حاجة تانية.</div>';
    document.getElementById("catSub").textContent = (cat ? cat.blurb + " – " : "") + list.length + " منتج";
  }

  chipsEl.addEventListener("click", e => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    state.f = b.getAttribute("data-f"); chips(); apply();
  });
  document.getElementById("sort").addEventListener("change", e => { state.sort = e.target.value; apply(); });
  const qi = document.getElementById("q");
  if (qi) { if (state.q) qi.value = state.q; qi.addEventListener("input", e => { state.q = e.target.value; apply(); }); }

  chips(); apply();
})();
