(async function () {
  const S = await DB.getSettings();
  UI.boot(S, "");
  const box = document.getElementById("accBody");
  const money = UI.money;

  async function render() {
    const u = DB.Users.current();
    if (!u) { auth(); return; }
    const full = DB.Users.find(u.email) || u;
    let orders = [];
    try { orders = await DB.Orders.forEmail(u.email); } catch (e) {}
    const wishN = X.Wish.ids().length;

    box.innerHTML =
      '<div class="acctop"><div><b>أهلًا، ' + UI.esc(full.name) + "</b><small>" + UI.esc(u.email) + "</small></div>" +
      '<button class="mini" id="out">خروج</button></div>' +
      '<div class="statrow">' +
      '<div class="stat"><span>نقاطك</span><b>' + (full.points || 0) + "</b><small>كل " + Math.round(1 / (S.pointsRate || 0.1)) + " ج.م = نقطة</small></div>" +
      '<div class="stat"><span>طلباتك</span><b>' + orders.length + "</b><small>من أول طلب لحد دلوقتي</small></div>" +
      '<div class="stat"><span>المفضلة</span><b>' + wishN + '</b><small><a href="' + AQSA_BASE + 'wishlist/">افتح المفضلة</a></small></div>' +
      "</div>" +
      '<div class="sec-head" style="margin-top:22px"><h2>طلباتي</h2><a class="link" href="' + AQSA_BASE + 'track/">تتبع طلب</a></div>' +
      (orders.length ? '<div class="ordlist">' + orders.map(o =>
        '<div class="ordrow"><div class="oh"><b>' + UI.esc(o.num) + "</b>" + X.statusPill(o.status) + "</div>" +
        '<div class="od">' + (o.items || []).map(i => UI.esc(i.name) + " ×" + i.qty).join(" · ") + "</div>" +
        '<div class="of"><span>' + money(o.total) + " " + AQSA.currency + "</span>" +
        '<span class="muted">' + (o.points ? "+" + o.points + " نقطة" : "") + "</span></div></div>").join("") + "</div>"
        : '<div class="empty">مفيش طلبات لسه – أول ما تبعت طلب هيظهر هنا.</div>');

    document.getElementById("out").onclick = () => { DB.Users.signOut(); render(); };
  }

  function auth(mode, msg) {
    mode = mode || "in";
    box.innerHTML = '<div class="authbox">' +
      '<div class="authtabs"><button data-m="in" class="' + (mode === "in" ? "on" : "") + '">دخول</button>' +
      '<button data-m="up" class="' + (mode === "up" ? "on" : "") + '">حساب جديد</button></div>' +
      (msg ? '<div class="err">' + UI.esc(msg) + "</div>" : "") +
      (mode === "up" ? '<div class="field"><label>الاسم</label><input id="aName"></div>' : "") +
      '<div class="field"><label>الإيميل</label><input id="aMail" type="email" dir="ltr" autocomplete="email"></div>' +
      '<div class="field"><label>الباسورد</label><input id="aPass" type="password" dir="ltr" autocomplete="current-password"></div>' +
      '<button class="btn block" id="aGo">' + (mode === "up" ? "أنشئ الحساب" : "دخول") + "</button>" +
      '<p class="hint" style="margin-top:10px">الحساب محفوظ على المتصفح ده في الوضع التجريبي، وهيتحول لحساب فايربيز لما نربط.</p>' +
      "</div>";
    box.querySelectorAll("[data-m]").forEach(b => b.onclick = () => auth(b.getAttribute("data-m")));
    const go = async () => {
      const btn = document.getElementById("aGo");
      btn.disabled = true; btn.textContent = "لحظة…";
      try {
        if (mode === "up") await DB.Users.signUp(document.getElementById("aName").value.trim(), document.getElementById("aMail").value, document.getElementById("aPass").value);
        else await DB.Users.signIn(document.getElementById("aMail").value, document.getElementById("aPass").value);
        render();
      } catch (e) { auth(mode, e.message); }
    };
    document.getElementById("aGo").onclick = go;
    box.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") go(); }));
  }

  render();
})();
