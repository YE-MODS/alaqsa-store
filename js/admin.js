/* لوحة الإدارة */
(function () {
  const app = document.getElementById("app");
  const esc = UI.esc, money = UI.money;
  const state = { settings: null, products: [], tab: "products", editing: null, q: "" };
  let toastT;
  function toast(m) {
    const t = document.getElementById("toast");
    t.textContent = m; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800);
  }

  /* ---------------- دخول ---------------- */
  function login(msg) {
    app.innerHTML = '<div class="login"><h1>دخول لوحة الإدارة</h1>' +
      '<p class="hint">بإيميل وباسورد المشرف اللي عملتهم في Firebase ← Authentication.</p>' +
      (msg ? '<div class="err">' + esc(msg) + "</div>" : "") +
      '<div class="field"><label>الإيميل</label><input id="em" type="email" autocomplete="username" dir="ltr"></div>' +
      '<div class="field"><label>الباسورد</label><input id="pw" type="password" autocomplete="current-password" dir="ltr"></div>' +
      '<button class="btn block" id="go" style="margin-top:8px">دخول</button>' +
      '<p class="hint" style="margin-top:12px">نسيت الباسورد؟ يتعمل من Firebase Console ← Authentication ← المستخدم ← Reset password.</p></div>';
    const go = async () => {
      const b = document.getElementById("go");
      b.disabled = true; b.textContent = "بيدخل…";
      try { await DB.signIn(document.getElementById("em").value.trim(), document.getElementById("pw").value); await boot(); }
      catch (e) { b.disabled = false; b.textContent = "دخول"; login(e.message); }
    };
    document.getElementById("go").onclick = go;
    app.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") go(); }));
  }

  /* ---------------- الهيكل ---------------- */
  function shell() {
    const tabs = [["products", "المنتجات"], ["settings", "إعدادات المتجر"], ["private", "ملاحظات خاصة"]];
    app.innerHTML =
      '<div class="tabs">' + tabs.map(([k, t]) =>
        '<button data-tab="' + k + '" class="' + (state.tab === k ? "on" : "") + '">' + t + "</button>").join("") + "</div>" +
      '<div id="tabBody"></div>';
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { state.tab = b.getAttribute("data-tab"); state.editing = null; shell(); });
    if (state.tab === "products") tabProducts();
    else if (state.tab === "settings") tabSettings();
    else tabPrivate();
  }

  /* ---------------- المنتجات ---------------- */
  function tabProducts() {
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' +
      '<div style="flex:1"><h2>المنتجات (' + state.products.length + ")</h2>" +
      '<div class="hint" style="margin:0">اللي بتضيفه هنا بيظهر في الموقع فورًا.</div></div>' +
      '<input id="pq" placeholder="دوّر بالاسم…" value="' + esc(state.q) + '" style="border:1px solid var(--line);border-radius:10px;padding:9px 11px;font-size:13.5px;width:170px">' +
      '<button class="btn sm" id="newP">+ منتج جديد</button></div>' +
      '<div id="formWrap"></div><div class="plist" id="plist"></div></div>';
    document.getElementById("newP").onclick = () => openForm(null);
    document.getElementById("pq").oninput = e => { state.q = e.target.value; renderList(); };
    renderList();
    if (state.editing !== null) openForm(state.editing === "new" ? null : state.editing, true);
  }

  function renderList() {
    const el = document.getElementById("plist"); if (!el) return;
    const q = state.q.trim().toLowerCase();
    const list = state.products.filter(p => !q || p.name.toLowerCase().includes(q));
    if (!list.length) { el.innerHTML = '<div class="empty">مفيش منتجات' + (q ? " بالاسم ده" : " لسه – اضغط «+ منتج جديد»") + ".</div>"; return; }
    el.innerHTML = list.map(p => {
      const c = UI.catOf(p.cat);
      return '<div class="prow"><img src="' + esc(UI.img(p)) + '" alt="">' +
        '<div><div class="nm">' + esc(p.name) + "</div>" +
        '<div class="mt"><span class="tag">' + esc(c.short) + "</span>" +
        '<span class="tag">' + money(p.price) + " ج.م</span>" +
        (p.old > p.price ? '<span class="tag red">خصم ' + UI.off(p) + "%</span>" : "") +
        (p.stock > 0 ? '<span class="tag grn">' + p.stock + " " + UI.qtyWord(p.stock) + "</span>" : '<span class="tag red">خلص</span>') +
        (p.featured ? '<span class="tag">مميز</span>' : "") + "</div></div>" +
        '<div class="ac"><button class="mini" data-ed="' + p.id + '">تعديل</button>' +
        '<button class="mini del" data-del="' + p.id + '">حذف</button></div></div>';
    }).join("");
    el.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => openForm(b.getAttribute("data-ed")));
    el.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
      const id = b.getAttribute("data-del");
      const p = state.products.find(x => x.id === id);
      if (!confirm("تحذف «" + (p ? p.name : "") + "»؟ مش هيرجع تاني.")) return;
      try { await DB.deleteProduct(id); state.products = state.products.filter(x => x.id !== id); renderList(); toast("اتحذف"); }
      catch (e) { alert(e.message); }
    });
  }

  function openForm(id, keep) {
    const p = id ? state.products.find(x => x.id === id) : null;
    state.editing = p ? p.id : "new";
    const v = p || { name: "", cat: "school", price: "", old: "", stock: "", desc: "", imgs: [], featured: 0 };
    const wrap = document.getElementById("formWrap");
    wrap.innerHTML = '<div class="card" style="background:#FBFAF7;margin-bottom:14px"><h2>' + (p ? "تعديل منتج" : "منتج جديد") + "</h2>" +
      '<div class="hint">املأ البيانات واحفظ – بيظهر في الموقع على طول.</div>' +
      '<div class="frow"><div class="field"><label>اسم المنتج *</label><input id="fName" value="' + esc(v.name) + '"></div>' +
      '<div class="field"><label>القسم</label><select id="fCat">' + AQSA.categories.map(c => '<option value="' + c.id + '"' + (v.cat === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") + "</select></div></div>" +
      '<div class="three"><div class="field"><label>السعر (ج.م) *</label><input id="fPrice" inputmode="decimal" value="' + (v.price || "") + '"></div>' +
      '<div class="field"><label>السعر قبل الخصم</label><input id="fOld" inputmode="decimal" value="' + (v.old || "") + '" placeholder="سيبه فاضي لو مفيش خصم"></div>' +
      '<div class="field"><label>العدد المتبقي</label><input id="fStock" inputmode="numeric" value="' + (v.stock === "" ? "" : v.stock) + '" placeholder="0 = خلص"></div></div>' +
      '<div class="field"><label>الوصف</label><textarea id="fDesc" rows="3">' + esc(v.desc) + "</textarea></div>" +
      '<div class="field"><label>الصور</label>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="fUrl" placeholder="لينك صورة (https://…)" dir="ltr" style="flex:1;min-width:180px">' +
      '<button class="mini" id="addUrl" type="button">أضف لينك</button>' +
      '<label class="mini" style="cursor:pointer">ارفع من الجهاز<input id="fFile" type="file" accept="image/*" hidden></label></div>' +
      '<div class="imgs" id="fImgs"></div></div>' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;margin-top:6px"><input type="checkbox" id="fFeat" ' + (v.featured ? "checked" : "") + "> يظهر في «مختارات المحل»</label>" +
      '<div class="btns"><button class="btn sm" id="saveP">حفظ المنتج</button>' +
      '<button class="btn sm ghost" id="cancelP">إلغاء</button>' +
      (p ? '<button class="mini del" id="delP" style="margin-inline-start:auto">حذف المنتج</button>' : "") + "</div></div>";

    let imgs = (v.imgs || []).slice();
    const drawImgs = () => {
      const box = document.getElementById("fImgs");
      box.innerHTML = imgs.length ? imgs.map((s, i) => '<div class="im"><img src="' + esc(s) + '" alt=""><button type="button" data-x="' + i + '">×</button></div>').join("")
        : '<span class="hint">مفيش صور – الصورة الأولى هي اللي تظهر في الكارت.</span>';
      box.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { imgs.splice(+b.getAttribute("data-x"), 1); drawImgs(); });
    };
    drawImgs();

    document.getElementById("addUrl").onclick = () => {
      const u = document.getElementById("fUrl").value.trim();
      if (!u) return;
      imgs.push(u); document.getElementById("fUrl").value = ""; drawImgs();
    };
    document.getElementById("fFile").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      toast("بصغّر الصورة…");
      try { imgs.push(await shrink(f)); drawImgs(); toast("الصورة اتضافت"); }
      catch (err) { alert("مش قادر أقرا الصورة دي."); }
    };
    document.getElementById("cancelP").onclick = () => { state.editing = null; document.getElementById("formWrap").innerHTML = ""; };
    if (document.getElementById("delP")) document.getElementById("delP").onclick = async () => {
      if (!confirm("تحذف المنتج ده؟")) return;
      try { await DB.deleteProduct(p.id); state.products = state.products.filter(x => x.id !== p.id); state.editing = null; tabProducts(); toast("اتحذف"); }
      catch (e) { alert(e.message); }
    };
    document.getElementById("saveP").onclick = async () => {
      const btn = document.getElementById("saveP");
      const obj = {
        id: p ? p.id : "",
        name: document.getElementById("fName").value.trim(),
        cat: document.getElementById("fCat").value,
        price: document.getElementById("fPrice").value,
        old: document.getElementById("fOld").value,
        stock: document.getElementById("fStock").value === "" ? 0 : document.getElementById("fStock").value,
        desc: document.getElementById("fDesc").value,
        imgs: imgs,
        featured: document.getElementById("fFeat").checked ? 1 : 0,
        createdAt: p ? p.createdAt : 0
      };
      if (!obj.name) { alert("اكتب اسم المنتج."); return; }
      if (!obj.price) { alert("اكتب السعر."); return; }
      btn.disabled = true; btn.textContent = "بيحفظ…";
      try {
        const id = await DB.saveProduct(obj);
        state.products = await DB.getProducts();
        state.editing = null;
        toast("اتحفظ ✓");
        tabProducts();
        void id;
      } catch (e) {
        alert(e.message); btn.disabled = false; btn.textContent = "حفظ المنتج";
      }
    };
    if (!keep) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function shrink(file, max) {
    max = max || 900;
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const s = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.72));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ---------------- الإعدادات ---------------- */
  const SF = [
    ["storeName", "اسم المحل", "الأقصى"],
    ["tagline", "وصف قصير تحت الاسم", ""],
    ["whatsapp", "رقم واتساب الطلبات (بصيغة دولية 20…)", "201000000000"],
    ["phone", "رقم تليفون للعرض", ""],
    ["announcement", "الشريط اللي فوق (إعلان)", ""],
    ["hours", "مواعيد العمل", ""],
    ["delivery", "نص التوصيل", ""],
    ["heroTitle", "عنوان الصفحة الرئيسية", ""],
    ["heroSub", "الجملة اللي تحته", ""]
  ];

  async function tabSettings() {
    const s = state.settings;
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="card"><h2>إعدادات المتجر</h2>' +
      '<div class="hint">اللي تغيّره هنا بيتحدّث في الموقع على طول.</div>' +
      (String(s.whatsapp).replace(/\D/g, "") === "201000000000" ?
        '<div class="note">رقم الواتساب لسه الرقم التجريبي – حطّ رقم المحل الحقيقي عشان الطلبات توصلك.</div>' : "") +
      '<div class="frow">' + SF.map(([k, t]) => '<div class="field"><label>' + t + "</label>" +
        '<input id="s_' + k + '" value="' + esc(s[k] || "") + '"' + (k === "whatsapp" || k === "phone" ? ' dir="ltr"' : "") + "></div>").join("") +
      '<div class="field"><label>سعر التوصيل (ج.م)</label><input id="s_deliveryFee" inputmode="decimal" value="' + s.deliveryFee + '"></div>' +
      '<div class="field"><label>التوصيل مجاني فوق (ج.م)</label><input id="s_freeOver" inputmode="decimal" value="' + s.freeOver + '"></div>' +
      "</div></div>" +
      '<div class="card"><h2>الفروع</h2><div class="hint">تعديل بيانات كل فرع.</div>' +
      s.branches.map((b, i) => '<div class="frow" style="margin-bottom:10px"><div class="field"><label>اسم الفرع ' + (i + 1) + '</label><input id="b' + i + '_name" value="' + esc(b.name) + '"></div>' +
        '<div class="field"><label>العنوان</label><input id="b' + i + '_addr" value="' + esc(b.addr) + '"></div>' +
        '<div class="field"><label>التليفون</label><input id="b' + i + '_phone" dir="ltr" value="' + esc(b.phone || "") + '"></div>' +
        '<div class="field"><label>المواعيد</label><input id="b' + i + '_hours" value="' + esc(b.hours || "") + '"></div></div>').join("") +
      "</div>" +
      '<div class="btns"><button class="btn" id="saveS">حفظ الإعدادات</button></div>';

    document.getElementById("saveS").onclick = async () => {
      const out = Object.assign({}, s);
      SF.forEach(([k]) => { const el = document.getElementById("s_" + k); if (el) out[k] = el.value; });
      out.deliveryFee = document.getElementById("s_deliveryFee").value;
      out.freeOver = document.getElementById("s_freeOver").value;
      out.branches = s.branches.map((b, i) => ({
        name: document.getElementById("b" + i + "_name").value,
        addr: document.getElementById("b" + i + "_addr").value,
        phone: document.getElementById("b" + i + "_phone").value,
        hours: document.getElementById("b" + i + "_hours").value
      }));
      const btn = document.getElementById("saveS");
      btn.disabled = true; btn.textContent = "بيحفظ…";
      try {
        state.settings = await DB.saveSettings(out);
        document.getElementById("abStore").textContent = state.settings.storeName;
        toast("الإعدادات اتحفظت ✓"); tabSettings();
      } catch (e) { alert(e.message); btn.disabled = false; btn.textContent = "حفظ الإعدادات"; }
    };
  }

  /* ---------------- ملاحظات خاصة ---------------- */
  async function tabPrivate() {
    const body = document.getElementById("tabBody");
    let data = { notes: "" };
    let err = "";
    try { data = await DB.getPrivate(); } catch (e) { err = e.message; }
    body.innerHTML = '<div class="card"><h2>ملاحظات خاصة</h2>' +
      '<div class="hint">الجزء ده مخزّن في <code dir="ltr">settings/private</code> – القواعد بتمنع أي حد غير المشرف إنه يقرأه، حتى لو فتح أدوات المتصفح.</div>' +
      (err ? '<div class="err">' + esc(err) + "</div>" : "") +
      '<div class="field"><label>ملاحظات داخلية</label><textarea id="pv" rows="6" placeholder="مثال: أسعار الموردين، مفاتيح الدفع لاحقًا…">' + esc(data.notes || "") + "</textarea></div>" +
      '<div class="btns"><button class="btn" id="savePv">حفظ</button></div></div>';
    document.getElementById("savePv").onclick = async () => {
      try { await DB.savePrivate({ notes: document.getElementById("pv").value }); toast("اتحفظ ✓"); }
      catch (e) { alert(e.message); }
    };
  }

  /* ---------------- تشغيل ---------------- */
  async function boot() {
    const mode = document.getElementById("mode");
    mode.className = "mode" + (DB.live ? " live" : "");
    mode.textContent = DB.live ? "متصل بفايربيز" : "وضع تجريبي";
    document.getElementById("logout").style.display = (DB.live && DB.user()) ? "inline-block" : "none";
    document.getElementById("logout").onclick = () => { DB.signOut(); location.reload(); };
    try { state.settings = await DB.getSettings(); } catch (e) { state.settings = AQSA_DEMO.settings; }
    document.getElementById("abStore").textContent = state.settings.storeName;
    document.title = "لوحة إدارة " + state.settings.storeName;

    if (DB.live && !DB.user()) return login();
    try { state.products = await DB.getProducts(); } catch (e) { state.products = []; }
    shell();
    if (location.hash === "#new") { state.tab = "products"; shell(); openForm(null); }
    if (DB.live && DB.user()) {
      const u = DB.user();
      document.getElementById("app").insertAdjacentHTML("afterbegin",
        '<div class="note">UID حسابك: <b dir="ltr">' + esc(u.uid) + '</b> – لازم يكون مضاف في فايربيز: Data ← admins ← ' +
        '<span dir="ltr">' + esc(u.uid) + ': true</span></div>');
    }
    if (!DB.live) {
      document.getElementById("app").insertAdjacentHTML("afterbegin",
        '<div class="note">وضع تجريبي: البيانات على الجهاز ده بس (مش هتظهر لحد تاني). لما تحط بيانات فايربيز في <code dir="ltr">js/config.js</code> هيتحوّل تلقائي للوضع الحقيقي.</div>');
    }
  }
  boot();
})();
