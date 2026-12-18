(async function () {
  const S = await DB.getSettings();
  UI.boot(S, "");
  let products = [];
  try { products = await DB.getProducts(); } catch (e) { console.warn(e); }
  window.__PRODUCTS = products;

  const grid = document.getElementById("wishGrid");
  const empty = document.getElementById("wishEmpty");
  const sub = document.getElementById("wishSub");

  function render() {
    const ids = X.Wish.ids();
    const list = ids.map(id => products.find(p => p.id === id)).filter(Boolean);
    grid.innerHTML = list.map(UI.card).join("");
    grid.style.display = list.length ? "" : "none";
    empty.style.display = list.length ? "none" : "block";
    if (list.length) sub.textContent = list.length + " منتج محفوظ على الجهاز ده.";
  }
  render();

  document.addEventListener("click", e => {
    if (e.target.closest("[data-wish]")) setTimeout(render, 0);
  });
})();
