(async function () {
  const S = await DB.getSettings();
  const key = new URLSearchParams(location.search).get("p") || "about";
  const page = S.pages[key] || S.pages.about;
  UI.boot(S, "");
  document.title = page.title + " | " + S.storeName;

  document.getElementById("crumb").innerHTML =
    '<a href="index.html">الرئيسية</a><span>/</span><span>' + UI.esc(page.title) + "</span>";
  document.getElementById("pgTitle").textContent = page.title;

  function blocks(text) {
    return String(text || "").split(/\n{2,}/).map(b => {
      const lines = b.split("\n").map(x => x.trim()).filter(Boolean);
      if (lines.length && lines.every(l => /^[-•]\s/.test(l))) {
        return "<ul>" + lines.map(l => "<li>" + UI.esc(l.replace(/^[-•]\s*/, "")) + "</li>").join("") + "</ul>";
      }
      return "<p>" + UI.esc(b.trim()).replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }
  document.getElementById("pgBody").innerHTML = blocks(page.body);

  const extra = document.getElementById("pgExtra");
  if (key === "contact") {
    extra.innerHTML = '<div class="cbox">' +
      '<a class="row" href="' + UI.waHref(S, "مرحبًا، عايز أستفسر") + '" target="_blank" rel="noopener">' +
      '<span style="color:var(--wa)">' + UI.I.wa + "</span><span><b>واتساب</b><small>" + UI.esc(UI.fmtPhone(S.whatsapp)) + "</small></span></a>" +
      (S.phone ? '<a class="row" href="tel:' + UI.esc(String(S.phone).replace(/\s/g, "")) + '">' +
        '<span style="color:var(--ink2)">' + UI.I.cash + "</span><span><b>تليفون</b><small>" + UI.esc(S.phone) + "</small></span></a>" : "") +
      S.branches.map(b => '<div class="row"><span style="color:var(--teal)">' + UI.I.pin + "</span><span><b>" + UI.esc(b.name) +
        "</b><small>" + UI.esc(b.addr) + " · " + UI.esc(b.hours || S.hours) + "</small></span></div>").join("") +
      "</div>";
  } else if (key === "returns") {
    extra.innerHTML = '<div class="cbox"><a class="row" href="' + UI.waHref(S, "مرحبًا، عايز أستبدل أو أرجّع منتج") + '" target="_blank" rel="noopener">' +
      '<span style="color:var(--wa)">' + UI.I.wa + "</span><span><b>ابدأ طلب استبدال أو استرجاع</b><small>ابعتلنا رقم الطلب على واتساب</small></span></a></div>";
  }
})();
