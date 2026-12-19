(async function () {
  const S = await DB.getSettings();
  UI.boot(S, "");
  const inp = document.getElementById("tnum");
  const res = document.getElementById("tres");
  const q = new URLSearchParams(location.search).get("n");
  if (q) inp.value = q;

  async function go() {
    const num = inp.value.trim().toUpperCase();
    if (!num) return;
    res.innerHTML = '<div class="hintline">بندور على الطلب…</div>';
    let o = null;
    try { o = await DB.Orders.byNum(num); } catch (e) {}
    if (!o) {
      res.innerHTML = '<div class="empty">مفيش طلب بالرقم ده. راجع الرقم اللي وصلك على واتساب.</div>';
      return;
    }
    const steps = [["new", "اتسجل"], ["shipped", "اتشحن"], ["delivered", "اتسلّم"]];
    const idx = o.status === "delivered" ? 2 : o.status === "shipped" ? 1 : 0;
    const payNote = o.status === "wait_confirm"
      ? '<div class="hintline" style="margin-top:8px">مستنيين نأكد التحويل – عادةً بنأكده في نفس اليوم. لو اتأخر كلمنا على واتساب.</div>'
      : o.status === "rejected"
        ? '<div class="hintline" style="margin-top:8px">التحويل مااتأكدش. كلمنا على واتساب عشان نراجع معاك صورة التحويل.</div>'
        : "";
    res.innerHTML =
      '<div class="trackcard">' +
      '<div class="th"><b>طلب ' + UI.esc(o.num) + "</b>" + X.statusPill(o.status) + "</div>" +
      '<div class="steps">' + steps.map((s, i) =>
        '<div class="step' + (i <= idx ? " on" : "") + '"><i></i><span>' + s[1] + "</span></div>").join("") + "</div>" +
      payNote +
      '<div class="titems">' + (o.items || []).map(i =>
        '<div class="ti"><span>' + UI.esc(i.name) + (i.opt ? " <small>(" + UI.esc(i.opt) + ")</small>" : "") + " ×" + i.qty +
        "</span><span>" + UI.money(i.price * i.qty) + " " + AQSA.currency + "</span></div>").join("") + "</div>" +
      '<div class="tsum"><span>التوصيل (' + UI.esc(o.gov || "") + ")</span><span>" + (o.shipping ? UI.money(o.shipping) + " " + AQSA.currency : "مجاني") + "</span></div>" +
      (o.discount ? '<div class="tsum"><span>خصم</span><span>− ' + UI.money(o.discount) + " " + AQSA.currency + "</span></div>" : "") +
      '<div class="tsum total"><span>الإجمالي</span><span>' + UI.money(o.total) + " " + AQSA.currency + "</span></div>" +
      '<a class="sbtn" style="margin-top:10px;display:inline-flex" href="' + UI.waHref(S, "مرحبًا، استفسار عن الطلب " + o.num) + '" target="_blank" rel="noopener">' + UI.I.wa + " كلمنا عن الطلب</a>" +
      "</div>";
  }
  document.getElementById("tgo").onclick = go;
  inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  if (q) go();
})();
