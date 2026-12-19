/* لوحة الإدارة */
(function () {
  const app = document.getElementById("app");
  const esc = UI.esc, money = UI.money;
  const state = { settings: null, products: [], tab: "products", editing: null, q: "", viewOnly: false, orders: [], staff: [] };
  let toastT;
  function toast(m) {
    const t = document.getElementById("toast");
    t.textContent = m; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800);
  }

  /* ---------------- دخول ---------------- */
  function login(msg) {
    if (!DB.live) {
      app.innerHTML = '<div class="login"><h1>دخول لوحة الإدارة</h1>' +
        '<p class="hint">الوضع التجريبي: باسورد محلي على الجهاز ده. أول مرة الباسورد <b dir="ltr">admin123</b> وتقدر تغيّره من الإعدادات.</p>' +
        (msg ? '<div class="err">' + esc(msg) + "</div>" : "") +
        '<div class="field"><label>الباسورد</label><input id="pw" type="password" autocomplete="current-password" dir="ltr"></div>' +
        '<button class="btn block" id="go" style="margin-top:8px">دخول</button></div>';
      const go0 = async () => {
        const b = document.getElementById("go");
        b.disabled = true; b.textContent = "بيدخل…";
        try { await DB.Admin.login(document.getElementById("pw").value); await boot(); }
        catch (e) { b.disabled = false; b.textContent = "دخول"; login(e.message); }
      };
      document.getElementById("go").onclick = go0;
      app.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") go0(); }));
      return;
    }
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

  /* ---------------- شاشة مشكلة الوصول ---------------- */
  function block(me) {
    const uid = me.uid || "";
    let title = "مش قادرين نفتح اللوحة";
    let body = "";
    if (me.reason === "missing") {
      title = "الحساب ده مش أدمن";
      body = '<p class="hint">سجّلت دخول تمام، بس مفيش مستند ليك في مجموعة <b dir="ltr">admins</b> في فايربيز.</p>' +
        '<p class="hint">افتح Firestore ← Data ← Start collection ← اسمها <b dir="ltr">admins</b> ← ' +
        'Document ID = <b dir="ltr">' + esc(uid) + '</b> ← ضيف حقل <b dir="ltr">role</b> = <b dir="ltr">admin</b> ← Save.</p>' +
        '<p class="hint">(ينفع كمان تحط الإيميل بدل الـ UID كـ Document ID، والاتنين شغالين.)</p>';
    } else if (me.reason === "rules") {
      title = "القواعد في فايربيز لسه محتاجة Publish";
      body = '<p class="hint">فايربيز رفضت القراءة. غالبًا القواعد اللي في ملف <b dir="ltr">firestore.rules</b> لسه مااتلصقتش أو مااتعملها Publish.</p>' +
        '<p class="hint">Firestore ← تبويب Rules ← الصق محتوى firestore.rules ← Publish، وبعدها اعمل تحديث للصفحة دي.</p>' +
        '<p class="hint">اتأكد كمان إن اسم القاعدة في <b dir="ltr">js/config.js</b> مطابق: <b dir="ltr">' + esc((window.AQSA.firebase.databaseId || "default")) + '</b>.</p>';
    } else {
      body = '<p class="hint">' + esc(me.message || "خطأ غير متوقع") + '</p>';
    }
    app.innerHTML = '<div class="login"><h1>' + esc(title) + '</h1>' + body +
      '<div class="field"><label>UID حسابك</label><input dir="ltr" value="' + esc(uid) + '" readonly></div>' +
      '<button class="btn block" id="reload" style="margin-top:8px">جرّب تاني</button>' +
      '<button class="btn block" id="out2" style="margin-top:8px;background:#EDEAE3;color:#14171C">خروج</button></div>';
    document.getElementById("reload").onclick = () => location.reload();
    document.getElementById("out2").onclick = () => { DB.Admin.logout(); location.reload(); };
  }

  /* ---------------- الهيكل ---------------- */
  function shell() {
    const tabs = [["products", "المنتجات"], ["orders", "الطلبات"], ["reviews", "التقييمات"], ["alerts", "تنبيهات المخزون"], ["report", "التقرير"], ["users", "المستخدمين"], ["settings", "إعدادات المتجر"], ["coupons", "الكوبونات"], ["pages", "الصفحات"], ["payments", "طرق الدفع"], ["private", "ملاحظات خاصة"]];
    app.innerHTML =
      (state.viewOnly ? '<div class="ro">أنت في وضع «مشاهدة بس» – مفيش تعديل ولا حذف. <button class="mini" id="unro">رجّع الصلاحية الكاملة</button></div>' : "") +
      '<div class="tabs">' + tabs.map(([k, t]) =>
        '<button data-tab="' + k + '" class="' + (state.tab === k ? "on" : "") + '">' + t + "</button>").join("") + "</div>" +
      '<div id="tabBody"></div>';
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { state.tab = b.getAttribute("data-tab"); state.editing = null; shell(); });
    const unro = document.getElementById("unro");
    if (unro) unro.onclick = () => { state.viewOnly = false; shell(); };
    if (state.tab === "products") { tabProducts(); const em = String(location.hash || "").match(/edit=([a-z0-9]+)/i); if (em && state.products.some(x => x.id === em[1])) openForm(em[1]); }
    else if (state.tab === "orders") tabOrders();
    else if (state.tab === "reviews") tabReviews();
    else if (state.tab === "alerts") tabAlerts();
    else if (state.tab === "report") tabReport();
    else if (state.tab === "users") tabUsers();
    else if (state.tab === "settings") tabSettings();
    else if (state.tab === "coupons") tabCoupons();
    else if (state.tab === "pages") tabPages();
    else if (state.tab === "payments") tabPayments();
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
      lowStockBanner() +
      '<div id="formWrap"></div><div class="plist" id="plist"></div></div>';
    document.getElementById("newP").onclick = () => openForm(null);
    document.getElementById("pq").oninput = e => { state.q = e.target.value; renderList(); };
    renderList();
    if (state.editing !== null) openForm(state.editing === "new" ? null : state.editing, true);
  }

  function lowStockBanner() {
    const thr = state.settings ? (state.settings.lowStock || 0) : 0;
    if (!thr) return "";
    const zero = state.products.filter(p => !(p.stock > 0));
    const low = state.products.filter(p => p.stock > 0 && p.stock <= thr);
    if (!zero.length && !low.length) return "";
    const names = low.concat(zero).slice(0, 6).map(p => p.name).join(" · ");
    return '<div class="lowbanner">' +
      '<span class="li">!</span><div><b>' +
      (low.length ? low.length + " منتج مخزونه أقل من " + thr : "") +
      (low.length && zero.length ? " و" : "") +
      (zero.length ? zero.length + " خلصوا خالص" : "") +
      "</b><small>" + esc(names) + (low.length + zero.length > 6 ? " …" : "") + "</small></div></div>";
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
      '<div class="field" style="margin-top:12px"><label>الخيارات (مقاسات / ألوان)</label>' +
      '<div class="hint" style="margin:0 0 6px">اسم الخيار وقيمه مفصولة بفاصلة، مثال: المقاس → S, M, L</div>' +
      '<div id="optBox"></div><button class="mini" id="addOpt" type="button" style="margin-top:4px">+ إضافة خيار</button></div>' +
      '<div class="field"><label>فيديو يوتيوب (اختياري)</label><input id="fVideo" dir="ltr" value="' + esc(v.video || "") + '" placeholder="https://youtu.be/…"></div>' +
      '<label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;margin-top:6px"><input type="checkbox" id="fFeat" ' + (v.featured ? "checked" : "") + "> يظهر في «مختارات المحل»</label>" +
      '<div class="btns"><button class="btn sm" id="saveP">حفظ المنتج</button>' +
      '<button class="btn sm ghost" id="cancelP">إلغاء</button>' +
      (p ? '<button class="mini del" id="delP" style="margin-inline-start:auto">حذف المنتج</button>' : "") + "</div></div>";

    let imgs = (v.imgs || []).slice();
    const drawImgs = () => {
      const box = document.getElementById("fImgs");
      box.innerHTML = imgs.length ? imgs.map((s, i) => '<div class="im"><img src="' + esc(UI.abs(s)) + '" alt=""><button type="button" data-x="' + i + '">×</button></div>').join("")
        : '<span class="hint">مفيش صور – الصورة الأولى هي اللي تظهر في الكارت.</span>';
      box.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { imgs.splice(+b.getAttribute("data-x"), 1); drawImgs(); });
    };
    drawImgs();

    let opts = (v.opts || []).map(g => ({ name: g.name || "", values: (g.values || []).join(", ") }));
    const drawOpts = () => {
      const box = document.getElementById("optBox");
      box.innerHTML = opts.length ? opts.map((g, i) =>
        '<div class="optrow"><input data-o="name" data-i="' + i + '" value="' + esc(g.name) + '" placeholder="المقاس">' +
        '<input data-o="values" data-i="' + i + '" value="' + esc(g.values) + '" placeholder="S, M, L">' +
        '<button class="mini del" data-od="' + i + '" type="button">حذف</button></div>').join("")
        : '<span class="hint">مفيش خيارات – المنتج بيتضاف للسلة من غير اختيار.</span>';
      box.querySelectorAll("[data-o]").forEach(inp => inp.oninput = () => {
        const i = +inp.getAttribute("data-i");
        opts[i][inp.getAttribute("data-o")] = inp.value;
      });
      box.querySelectorAll("[data-od]").forEach(b => b.onclick = () => { opts.splice(+b.getAttribute("data-od"), 1); drawOpts(); });
    };
    drawOpts();
    document.getElementById("addOpt").onclick = () => { opts.push({ name: "", values: "" }); drawOpts(); };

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
        video: document.getElementById("fVideo").value.trim(),
        opts: opts.map(g => ({ name: String(g.name || "").trim(), values: String(g.values || "").split(",").map(x => x.trim()).filter(Boolean) }))
                 .filter(g => g.name && g.values.length),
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
    ["storeName", "اسم المحل"],
    ["tagline", "وصف قصير تحت الاسم"],
    ["whatsapp", "رقم واتساب الطلبات (بصيغة دولية 20…)"],
    ["phone", "رقم تليفون للعرض"],
    ["announcement", "الشريط اللي فوق (إعلان)"],
    ["hours", "مواعيد العمل"],
    ["delivery", "نص التوصيل"],
    ["heroTitle", "عنوان الصفحة الرئيسية"],
    ["heroSub", "الجملة اللي تحته"]
  ];

  function govsFromDom() {
    return Array.from(document.querySelectorAll("#govBox .grow")).map(r => ({
      name: r.querySelector('[data-f="name"]').value.trim(),
      fee: r.querySelector('[data-f="fee"]').value,
      freeOver: r.querySelector('[data-f="freeOver"]').value
    }));
  }

  function renderGovs() {
    const box = document.getElementById("govBox");
    if (!box) return;
    box.innerHTML = state.govs.map((g, i) =>
      '<div class="grow">' +
      '<input data-f="name" value="' + esc(g.name) + '" placeholder="المحافظة">' +
      '<input data-f="fee" inputmode="decimal" value="' + (g.fee === 0 || g.fee ? g.fee : "") + '" placeholder="السعر">' +
      '<input data-f="freeOver" inputmode="decimal" value="' + (g.freeOver ? g.freeOver : "") + '" placeholder="مجاني فوق">' +
      '<button class="mini del" data-x="' + i + '" type="button">حذف</button>' +
      "</div>").join("") +
      '<button class="mini" id="addGov" type="button" style="margin-top:4px">+ إضافة محافظة</button>';
    box.querySelectorAll("[data-x]").forEach(b => b.onclick = () => {
      state.govs = govsFromDom(); state.govs.splice(+b.getAttribute("data-x"), 1); renderGovs();
    });
    const add = document.getElementById("addGov");
    if (add) add.onclick = () => {
      state.govs = govsFromDom(); state.govs.push({ name: "", fee: "", freeOver: "" }); renderGovs();
    };
  }

  async function tabSettings() {
    const s = state.settings;
    state.govs = (s.shipping.governorates || []).map(g => Object.assign({}, g));
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="card"><h2>إعدادات المتجر</h2>' +
      '<div class="hint">اللي تغيّره هنا بيتحدّث في الموقع على طول.</div>' +
      (String(s.whatsapp).replace(/\D/g, "") === "201000000000" ?
        '<div class="note">رقم الواتساب لسه الرقم التجريبي – حطّ رقم المحل الحقيقي عشان الطلبات توصلك.</div>' : "") +
      '<div class="frow">' + SF.map(([k, t]) => '<div class="field"><label>' + t + "</label>" +
        '<input id="s_' + k + '" value="' + esc(s[k] || "") + '"' + (k === "whatsapp" || k === "phone" ? ' dir="ltr"' : "") + "></div>").join("") +
      "</div></div>" +

      '<div class="card"><h2>الشحن والمحافظات</h2>' +
      '<div class="hint">سعر التوصيل لكل محافظة. «مجاني فوق» لكل محافظة اختياري – لو سِبته فاضي بيستخدم الرقم العام.</div>' +
      '<div class="field" style="max-width:280px"><label>توصيل مجاني فوق (ج.م) – 0 يعني مقفول</label>' +
      '<input id="shFree" inputmode="decimal" value="' + (s.shipping.freeOver || 0) + '"></div>' +
      '<div class="govhead"><span>المحافظة</span><span>السعر</span><span>مجاني فوق</span><span></span></div>' +
      '<div id="govBox"></div></div>' +

      '<div class="card"><h2>المواعيد والتنبيهات</h2>' +
      '<div class="hint">حالة «مفتوح / مقفل» في الموقع بتتحسب من المواعيد دي، والكود بيتطبق تلقائي على أول طلب من نفس المتصفح.</div>' +
      '<div class="frow"><div class="field"><label>يفتح الساعة</label><input type="time" id="s_openTime" value="' + esc(s.openTime) + '"></div>' +
      '<div class="field"><label>يقفل الساعة</label><input type="time" id="s_closeTime" value="' + esc(s.closeTime) + '"></div></div>' +
      '<div class="frow"><div class="field"><label>تنبيه لما المخزون يقل عن</label><input id="s_lowStock" inputmode="numeric" value="' + (s.lowStock || 0) + '"></div>' +
      '<div class="field"><label>كود خصم أول طلب (اختياري)</label><input id="s_firstOrderCoupon" dir="ltr" value="' + esc(s.firstOrderCoupon || "") + '" placeholder="WELCOME10"></div></div>' +
      '<div class="frow"><div class="field"><label>نقاط لكل جنيه (0.1 = نقطة كل 10 ج.م)</label><input id="s_pointsRate" inputmode="decimal" value="' + (s.pointsRate || 0) + '"></div>' +
      '<div class="field"><label>إيميل صاحب المتجر (الحساب الرئيسي)</label><input id="s_ownerEmail" dir="ltr" value="' + esc(s.ownerEmail || "") + '" placeholder="owner@mail.com"></div></div>' +
      (!DB.live ? '<div class="frow"><div class="field"><label>باسورد لوحة الإدارة (الوضع التجريبي)</label><input id="s_adminPw" type="text" dir="ltr" value="" placeholder="سيبه فاضي لو مش عايز تغيّره"></div></div>' : "") +
      "</div>" +

      '<div class="card"><h2>الفروع</h2><div class="hint">تعديل بيانات كل فرع.</div>' +
      s.branches.map((b, i) => '<div class="frow" style="margin-bottom:10px"><div class="field"><label>اسم الفرع ' + (i + 1) + '</label><input id="b' + i + '_name" value="' + esc(b.name) + '"></div>' +
        
        '<div class="field"><label>التليفون</label><input id="b' + i + '_phone" dir="ltr" value="' + esc(b.phone || "") + '"></div>' +
        '<div class="field"><label>المواعيد</label><input id="b' + i + '_hours" value="' + esc(b.hours || "") + '"></div></div>').join("") +
      "</div>" +
      '<div class="btns"><button class="btn" id="saveS">حفظ الإعدادات</button></div>';

    renderGovs();

    document.getElementById("saveS").onclick = async () => {
      const out = Object.assign({}, s);
      SF.forEach(([k]) => { const el = document.getElementById("s_" + k); if (el) out[k] = el.value; });
      out.shipping = { freeOver: document.getElementById("shFree").value, governorates: govsFromDom().filter(g => g.name) };
      out.openTime = document.getElementById("s_openTime").value || "10:00";
      out.closeTime = document.getElementById("s_closeTime").value || "23:00";
      out.lowStock = document.getElementById("s_lowStock").value || 0;
      out.firstOrderCoupon = document.getElementById("s_firstOrderCoupon").value;
      out.pointsRate = document.getElementById("s_pointsRate").value;
      out.ownerEmail = document.getElementById("s_ownerEmail").value;
      out.branches = s.branches.map((b, i) => ({
        name: document.getElementById("b" + i + "_name").value,
        phone: document.getElementById("b" + i + "_phone").value,
        hours: document.getElementById("b" + i + "_hours").value
      }));
      const btn = document.getElementById("saveS");
      btn.disabled = true; btn.textContent = "بيحفظ…";
      try {
        const pw = document.getElementById("s_adminPw");
        if (pw && pw.value.trim()) DB.Admin.setPass(pw.value.trim());
        state.settings = await DB.saveSettings(out);
        document.getElementById("abStore").textContent = state.settings.storeName;
        toast("الإعدادات اتحفظت ✓");
        tabSettings();
      } catch (e) { alert(e.message); btn.disabled = false; btn.textContent = "حفظ الإعدادات"; }
    };
  }

  /* ---------------- الكوبونات ---------------- */
  async function tabCoupons() {
    const body = document.getElementById("tabBody");
    let list = [], err = "";
    try { list = await DB.getCoupons(); } catch (e) { err = e.message; }
    state.coupons = list;
    body.innerHTML = '<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
      '<div style="flex:1"><h2>الكوبونات (' + list.length + ')</h2>' +
      '<div class="hint" style="margin:0">الكود بيتحقق في السلة. عدد مرات الاستخدام بيزيد لما العميل يبعت الطلب.</div></div>' +
      '<button class="btn sm" id="newC">+ كوبون جديد</button></div>' +
      (err ? '<div class="err">' + esc(err) + "</div>" : "") +
      '<div id="cForm"></div><div class="plist" id="clist"></div></div>';
    document.getElementById("newC").onclick = () => couponForm(null);
    renderCoupons();
  }

  function renderCoupons() {
    const el = document.getElementById("clist");
    if (!el) return;
    const list = state.coupons || [];
    if (!list.length) { el.innerHTML = '<div class="empty">مفيش كوبونات لسه – اضغط «+ كوبون جديد».</div>'; return; }
    el.innerHTML = list.map(c => {
      const val = c.type === "fixed" ? money(c.value) + " ج.م" : c.value + "%";
      const used = (c.maxUses > 0 ? c.uses + "/" + c.maxUses : c.uses + "/∞");
      return '<div class="prow"><div class="ccode" dir="ltr">' + esc(c.code) + "</div>" +
        '<div style="flex:1;min-width:0"><div class="mt"><span class="tag">' + esc(val) + "</span>" +
        (c.minOrder ? '<span class="tag">فوق ' + money(c.minOrder) + "</span>" : "") +
        (c.expires ? '<span class="tag">ينتهي <bdi dir="ltr">' + esc(c.expires) + "</bdi></span>" : "") +
        '<span class="tag">' + used + "</span>" +
        (c.active ? '<span class="tag grn">شغال</span>' : '<span class="tag red">موقوف</span>') + "</div></div>" +
        '<div class="ac"><button class="mini" data-ce="' + esc(c.code) + '">تعديل</button>' +
        '<button class="mini del" data-cd="' + esc(c.code) + '">حذف</button></div></div>';
    }).join("");
    el.querySelectorAll("[data-ce]").forEach(b => b.onclick = () => couponForm(b.getAttribute("data-ce")));
    el.querySelectorAll("[data-cd]").forEach(b => b.onclick = async () => {
      const code = b.getAttribute("data-cd");
      if (!confirm("تحذف الكود " + code + "؟")) return;
      try { await DB.deleteCoupon(code); state.coupons = state.coupons.filter(x => x.code !== code); renderCoupons(); toast("اتحذف"); }
      catch (e) { alert(e.message); }
    });
  }

  function couponForm(code) {
    const c = code ? (state.coupons || []).find(x => x.code === code) : null;
    const v = c || { code: "", type: "percent", value: "", minOrder: "", expires: "", maxUses: "", uses: 0, active: 1 };
    document.getElementById("cForm").innerHTML = '<div class="card" style="background:#FBFAF7;margin-bottom:14px">' +
      '<h2>' + (c ? "تعديل كوبون" : "كوبون جديد") + "</h2>" +
      '<div class="hint">النسبة بتتحسب من إجمالي السلة قبل التوصيل.</div>' +
      '<div class="frow"><div class="field"><label>الكود</label><input id="cCode" dir="ltr" value="' + esc(v.code) + '" placeholder="WELCOME10"' + (c ? " disabled" : "") + "></div>" +
      '<div class="field"><label>نوع الخصم</label><select id="cType">' +
      '<option value="percent"' + (v.type === "percent" ? " selected" : "") + ">نسبة %</option>" +
      '<option value="fixed"' + (v.type === "fixed" ? " selected" : "") + ">مبلغ ثابت</option></select></div></div>" +
      '<div class="three"><div class="field"><label>القيمة</label><input id="cVal" inputmode="decimal" value="' + (v.value || "") + '" placeholder="10"></div>' +
      '<div class="field"><label>أقل مبلغ للطلب</label><input id="cMin" inputmode="decimal" value="' + (v.minOrder || "") + '" placeholder="0"></div>' +
      '<div class="field"><label>أقصى عدد استخدام</label><input id="cMax" inputmode="numeric" value="' + (v.maxUses || "") + '" placeholder="0 = مفتوح"></div></div>' +
      '<div class="frow"><div class="field"><label>تاريخ الانتهاء</label><input id="cExp" type="date" value="' + esc(v.expires) + '"></div>' +
      '<div class="field" style="justify-content:end"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="cAct" ' + (v.active ? "checked" : "") + "> شغال</label></div></div>" +
      '<div class="btns"><button class="btn sm" id="saveC">حفظ الكوبون</button><button class="btn sm ghost" id="cancelC">إلغاء</button>' +
      (c ? '<span class="hint" style="margin:0;margin-inline-start:auto">اتستخدم ' + v.uses + " مرة</span>" : "") + "</div></div>";
    document.getElementById("cancelC").onclick = () => { document.getElementById("cForm").innerHTML = ""; };
    document.getElementById("saveC").onclick = async () => {
      const obj = {
        code: document.getElementById("cCode").value,
        type: document.getElementById("cType").value,
        value: document.getElementById("cVal").value,
        minOrder: document.getElementById("cMin").value,
        maxUses: document.getElementById("cMax").value,
        expires: document.getElementById("cExp").value,
        active: document.getElementById("cAct").checked ? 1 : 0,
        uses: v.uses || 0
      };
      if (!obj.code.trim()) { alert("اكتب الكود."); return; }
      if (!obj.value) { alert("اكتب قيمة الخصم."); return; }
      try {
        await DB.saveCoupon(obj);
        state.coupons = await DB.getCoupons();
        document.getElementById("cForm").innerHTML = "";
        renderCoupons();
        toast("الكوبون اتحفظ ✓");
      } catch (e) { alert(e.message); }
    };
  }

  /* ---------------- الصفحات ---------------- */
  async function tabPages() {
    const s = state.settings;
    const body = document.getElementById("tabBody");
    const keys = [["about", "من نحن"], ["returns", "سياسة الاستبدال والاسترجاع"], ["contact", "تواصل معنا"]];
    body.innerHTML = '<div class="card"><h2>صفحات الموقع</h2>' +
      '<div class="hint">النص ده بيظهر في صفحة لوحده وفي الفوتر. سطر فاضي = فقرة جديدة، و«- » في أول السطر = نقطة في قايمة.</div></div>' +
      keys.map(([k, label]) => '<div class="card"><div class="field"><label>عنوان الصفحة</label>' +
        '<input id="pg_' + k + '_t" value="' + esc(s.pages[k].title) + '"></div>' +
        '<div class="field"><label>النص</label><textarea id="pg_' + k + '_b" rows="7">' + esc(s.pages[k].body) + "</textarea></div>" +
        '<a class="mini" href="' + AQSA_BASE + 'page/?p=' + k + '" target="_blank" style="display:inline-block">معاينة الصفحة ↗</a></div>').join("") +
      '<div class="btns"><button class="btn" id="savePg">حفظ الصفحات</button></div>';
    document.getElementById("savePg").onclick = async () => {
      const out = Object.assign({}, s);
      out.pages = {};
      keys.forEach(([k]) => {
        out.pages[k] = {
          title: document.getElementById("pg_" + k + "_t").value,
          body: document.getElementById("pg_" + k + "_b").value
        };
      });
      const btn = document.getElementById("savePg");
      btn.disabled = true; btn.textContent = "بيحفظ…";
      try { state.settings = await DB.saveSettings(out); toast("الصفحات اتحفظت ✓"); tabPages(); }
      catch (e) { alert(e.message); btn.disabled = false; btn.textContent = "حفظ الصفحات"; }
    };
  }

  /* ---------------- طرق الدفع ---------------- */
  async function tabPayments() {
    const s = state.settings, p = s.payments;
    const body = document.getElementById("tabBody");
    const rows = [
      ["cash", "كاش عند الاستلام", "العميل بيدفع للمندوب وقت التسليم", true],
      ["wallet", "محفظة إلكترونية", "فودافون كاش / إنستاباي", !!p.paymob],
      ["card", "كارت (فيزا / ماستر)", "دفع أونلاين آمن", !!p.paymob]
    ];
    body.innerHTML = '<div class="card"><h2>طرق الدفع</h2>' +
      '<div class="hint">اللي تقفله مش بيظهر في السلة. طرق الدفع الأونلاين بتظهر بادج «قريبًا» لحد ما Paymob يتربط.</div>' +
      (p.paymob ? '<div class="note">Paymob متفعّل – الدفع الأونلاين بيظهر كطريقة شغالة.</div>'
                 : '<div class="note">Paymob لسه مش مربوط، فالمحفظة والكارت بيظهروا للعميل بادج «قريبًا» ومش بيتحسبوا كشغالين.</div>') +
      rows.map(([k, t, d, ok]) =>
        '<label class="swrow"><span class="swtxt"><b>' + t + "</b><small>" + d + "</small></span>" +
        (ok ? "" : '<span class="soon">قريبًا</span>') +
        '<span class="sw"><input type="checkbox" id="pay_' + k + '" ' + (p[k] ? "checked" : "") + '><i></i></span></label>').join("") +
      '<div class="btns"><button class="btn" id="savePay">حفظ طرق الدفع</button></div></div>' + paymobCard() + transferCard(s);
    const savePayments = async (btn) => {
      const out = Object.assign({}, s);
      const tf = { on: document.getElementById("tf_all").checked };
      TF_ROWS.forEach(([k]) => {
        tf[k] = {
          on: document.getElementById("tf_on_" + k).checked,
          num: document.getElementById("tf_num_" + k).value.trim(),
          name: document.getElementById("tf_name_" + k).value.trim()
        };
      });
      out.payments = {
        cash: document.getElementById("pay_cash").checked,
        wallet: document.getElementById("pay_wallet").checked,
        card: document.getElementById("pay_card").checked,
        paymob: p.paymob,
        transfer: tf
      };
      const old = btn.textContent;
      btn.disabled = true; btn.textContent = "بيحفظ…";
      try { state.settings = await DB.saveSettings(out); toast("طرق الدفع اتحفظت ✓"); tabPayments(); }
      catch (e) { alert(e.message); btn.disabled = false; btn.textContent = old; }
    };
    document.getElementById("savePay").onclick = function () { savePayments(this); };
    const b2 = document.getElementById("savePay2");
    if (b2) b2.onclick = function () { savePayments(this); };
    paymobWire();
  }

  /* ---------------- الدفع بالتحويل اليدوي ---------------- */
  const TF_ROWS = [
    ["vodafone", "فودافون كاش", "رقم المحفظة", "010xxxxxxxx"],
    ["etisalat", "اتصالات كاش", "رقم المحفظة", "011xxxxxxxx"],
    ["orange", "أورنج كاش", "رقم المحفظة", "012xxxxxxxx"],
    ["we", "WE كاش", "رقم المحفظة", "015xxxxxxxx"],
    ["instapay", "إنستاباي", "عنوان إنستاباي (IPA أو رقم موبايل)", "name@instapay"]
  ];
  function transferCard(s) {
    const t = (s.payments && s.payments.transfer) || {};
    return '<div class="card" style="margin-top:14px"><h2>الدفع بالتحويل</h2>' +
      '<div class="hint">العميل بيحوّل على الرقم اللي تكتبه هنا، بيرفع صورة التحويل ورقم العملية، والطلب يوصلك «بانتظار تأكيد التحويل» لحد ما تأكده من تبويب الطلبات.</div>' +
      '<div class="note">أي طريقة من غير رقم مش هتظهر للعميل خالص. الأرقام دي بس اللي بتظهر – مفيش أي رقم متخزن في كود الموقع.</div>' +
      '<label class="swrow"><span class="swtxt"><b>تشغيل الدفع بالتحويل</b><small>لو قفلته، كل الطرق اللي تحت تختفي من السلة</small></span>' +
      '<span class="sw"><input type="checkbox" id="tf_all" ' + (t.on !== false ? "checked" : "") + '><i></i></span></label>' +
      TF_ROWS.map(([k, name, lbl, ph]) => {
        const m = t[k] || {};
        return '<div class="tfrow"><label class="swrow"><span class="swtxt"><b>' + name + "</b><small>" + lbl + "</small></span>" +
          '<span class="sw"><input type="checkbox" id="tf_on_' + k + '" ' + (m.on !== false ? "checked" : "") + "><i></i></span></label>" +
          '<div class="field"><label>' + lbl + '</label><input id="tf_num_' + k + '" dir="ltr" value="' + esc(m.num || "") + '" placeholder="' + ph + '"></div>' +
          '<div class="field"><label>الاسم اللي بيظهر للعميل (اختياري)</label><input id="tf_name_' + k + '" value="' + esc(m.name || "") + '"></div></div>';
      }).join("") +
      '<div class="btns"><button class="btn" id="savePay2">حفظ بيانات التحويل</button></div></div>';
  }

  /* ---------------- مفاتيح الدفع (Cloudflare Worker) ---------------- */
  const PM_FIELDS = [["apiKey", "API Key", "من لوحة بايموب: Settings ← Account Info"], ["integrationId", "Integration ID", "رقم الـ Integration بتاع الأونلاين"], ["iframeId", "Iframe ID", "رقم الـ Iframe"], ["hmacSecret", "HMAC Secret", "للتأكد من إن الرد جاي من بايموب"]];
  function pmUrl() { return ((window.AQSA.paymob && AQSA.paymob.workerUrl) || "").replace(/\/+$/, ""); }
  function paymobCard() {
    const u = pmUrl();
    if (!u) {
      return '<div class="card" style="margin-top:14px"><h2>مفاتيح الدفع (بايموب)</h2>' +
        '<div class="note">لسه مش مربوط. المفاتيح بتتخزن في Cloudflare Worker، مش في كود الموقع ولا في قاعدة البيانات.</div>' +
        '<div class="hint" style="margin-top:8px">الخطوات (مرة واحدة):</div>' +
        '<ol class="pmsteps">' +
        '<li>حساب مجاني على <b dir="ltr">cloudflare.com</b>.</li>' +
        '<li>Workers &amp; Pages ← Create ← Worker ← الصق كود <b dir="ltr">worker/worker.js</b> ← Deploy.</li>' +
        '<li>Storage &amp; Databases ← KV ← Create namespace باسم <b dir="ltr">aqsa-paymob</b>، وبعدها في الـWorker: Settings ← Bindings ← KV namespace ← الاسم <b dir="ltr">PAYMOB_KV</b>.</li>' +
        '<li>Settings ← Variables: <b dir="ltr">ALLOWED_ORIGIN</b> = دومين موقعك، و<b dir="ltr">FIREBASE_PROJECT_ID</b> = <b dir="ltr">alaqsa-store-1</b>.</li>' +
        '<li>انسخ رابط الـWorker وحطه في <b dir="ltr">js/config.js</b> في السطر <b dir="ltr">paymob.workerUrl</b>.</li>' +
        '</ol></div>';
    }
    return '<div class="card" style="margin-top:14px"><h2>مفاتيح الدفع (بايموب)</h2>' +
      '<div class="hint">بتتخزن في Cloudflare Worker (KV). الموقع بيشوف أول 4 حروف بس، والباقي مقنّع.</div>' +
      '<div id="pmStat" class="note" style="margin-top:8px">بنجيب الحالة…</div>' +
      PM_FIELDS.map(([k, t, d]) =>
        '<div class="field" style="margin-top:10px"><label>' + t + '</label>' +
        '<input id="pm_' + k + '" dir="ltr" autocomplete="off" placeholder="' + d + '"></div>').join("") +
      '<div class="btns"><button class="btn" id="pmSave">حفظ المفاتيح</button>' +
      '<button class="mini" id="pmTest" style="margin-inline-start:8px">اختبار الاتصال</button></div>' +
      '<div class="hint" style="margin-top:8px">سيب الخانة فاضية لو مش عايز تغيّرها. القيم المحفوظة مش بتظهر كاملة تاني.</div></div>';
  }
  async function pmCall(path, body) {
    const u = pmUrl();
    if (!u) throw new Error("الـWorker لسه مش مربوط.");
    if (!DB.live) throw new Error("الشاشة دي بتشتغل بعد ربط فايربيز ونشر الـWorker.");
    const t = await DB.authToken();
    if (!t) throw new Error("سجّل دخول تاني.");
    const r = await fetch(u + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
      body: body ? JSON.stringify(body) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) throw new Error(d.error || ("HTTP " + r.status));
    return d;
  }
  function pmRender(d) {
    const box = document.getElementById("pmStat");
    if (!box) return;
    const any = PM_FIELDS.some(([k]) => d.has && d.has[k]);
    if (!any) { box.textContent = "مفيش مفاتيح محفوظة لسه."; return; }
    PM_FIELDS.forEach(([k, t]) => {
      const inp = document.getElementById("pm_" + k);
      if (inp && d.has && d.has[k]) inp.placeholder = "المتظبط: " + d.masked[k] + " (سيبها فاضية لو مش هتغيّرها)";
    });
    box.innerHTML = "المتظبط: " + PM_FIELDS.filter(([k]) => d.has[k]).map(([k, t]) => t + " <b dir=\"ltr\">" + esc(d.masked[k]) + "</b>").join(" · ") +
      (d.updatedAt ? "<br><small>آخر تحديث: " + new Date(d.updatedAt).toLocaleString("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "</small>" : "");
  }
  function paymobWire() {
    if (!pmUrl()) return;
    const stat = document.getElementById("pmStat");
    pmCall("/keys").then(pmRender).catch(e => { if (stat) stat.textContent = e.message; });
    const b = document.getElementById("pmSave");
    if (b) b.onclick = async () => {
      const body = {};
      PM_FIELDS.forEach(([k]) => { const v = document.getElementById("pm_" + k).value.trim(); if (v) body[k] = v; });
      if (!Object.keys(body).length) { alert("اكتب مفتاح واحد على الأقل."); return; }
      b.disabled = true; b.textContent = "بيحفظ…";
      try {
        const d = await pmCall("/keys", body);
        PM_FIELDS.forEach(([k]) => { document.getElementById("pm_" + k).value = ""; });
        pmRender(d); toast("المفاتيح اتحفظت ✓");
      } catch (e) { alert(e.message); }
      b.disabled = false; b.textContent = "حفظ المفاتيح";
    };
    const t = document.getElementById("pmTest");
    if (t) t.onclick = async () => {
      t.disabled = true; t.textContent = "بيختبر…";
      try { const d = await pmCall("/keys/test", {}); toast(d.message || "تمام ✓"); }
      catch (e) { alert(e.message); }
      t.disabled = false; t.textContent = "اختبار الاتصال";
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

  /* ---------------- الطلبات ---------------- */
  const OSTAT = {
    new: ["جديد", "st-new"],
    wait_confirm: ["بانتظار تأكيد التحويل", "st-wait"],
    confirmed: ["اتأكد التحويل", "st-ok"],
    rejected: ["التحويل مرفوض", "st-bad"],
    shipped: ["تم الشحن", "st-ship"],
    delivered: ["تم التسليم", "st-done"]
  };
  const TF_LABEL = { vodafone: "فودافون كاش", etisalat: "اتصالات كاش", orange: "أورنج كاش", we: "WE كاش", instapay: "إنستاباي" };
  const tfLabel = k => TF_LABEL[k] || k || "";
  const fmtDT = ts => { try { return new Date(ts).toLocaleString("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };

  async function tabOrders() {
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="hintline">بنحمّل الطلبات…</div>';
    let list = [];
    try { list = await DB.Orders.list(); } catch (e) {
      body.innerHTML = '<div class="card"><h2>الطلبات</h2><div class="err">' + esc(e.message) + "</div></div>";
      return;
    }
    state.orders = list;
    const c = { new: 0, wait_confirm: 0, confirmed: 0, rejected: 0, shipped: 0, delivered: 0 };
    list.forEach(o => { c[o.status] = (c[o.status] || 0) + 1; });
    body.innerHTML = '<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<div style="flex:1"><h2>الطلبات (' + list.length + ")</h2>" +
      '<div class="hint" style="margin:0">جديد ' + c.new + " · بانتظار التحويل " + c.wait_confirm + " · اتأكد " + c.confirmed + " · اتشحن " + c.shipped + " · اتسلّم " + c.delivered + "</div></div>" +
      '<select id="ofilter" style="border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:13px">' +
      '<option value="">كل الطلبات</option><option value="wait_confirm">بانتظار تأكيد التحويل</option>' +
      '<option value="new">جديد</option><option value="confirmed">اتأكد التحويل</option><option value="rejected">التحويل مرفوض</option>' +
      '<option value="shipped">تم الشحن</option><option value="delivered">تم التسليم</option></select></div>' +
      '<div class="ordlist" id="ordBox"></div></div>';
    const draw = () => {
      const f = document.getElementById("ofilter").value;
      const rows = list.filter(o => !f || o.status === f);
      document.getElementById("ordBox").innerHTML = rows.length ? rows.map(o => {
        const tf = o.transfer || null;
        const tfBox = tf ? '<div class="tfadmin">' +
          '<div class="tfl"><b>تحويل ' + esc(tfLabel(tf.method)) + "</b>" +
          (tf.num ? ' · <span dir="ltr">' + esc(tf.num) + "</span>" : "") +
          (tf.tx ? ' · رقم العملية <span dir="ltr">' + esc(tf.tx) + "</span>" : "") +
          (tf.from ? ' · من <span dir="ltr">' + esc(tf.from) + "</span>" : "") + "</div>" +
          '<div class="of">' +
          (tf.img ? '<button class="mini" data-img="' + esc(o.num) + '">صورة التحويل</button>' : '<span class="muted" style="font-size:12px">مفيش صورة</span>') +
          (o.status === "wait_confirm"
            ? '<button class="mini ok" data-ok="' + esc(o.num) + '">تأكيد التحويل</button>' +
              '<button class="mini del" data-rj="' + esc(o.num) + '">رفض</button>' : "") +
          "</div>" +
          '<div class="tfimg" id="tfimg-' + esc(o.num) + '"></div></div>' : "";
        return '<div class="ordrow admin"><div class="oh"><b>' + esc(o.num) + "</b>" + statusPill(o.status) +
        '<span class="muted" style="font-size:11.5px">' + fmtDT(o.ts) + "</span></div>" +
        '<div class="od"><b>' + esc(o.name) + "</b> · " + esc(o.phone) + " · " + esc(o.gov || "") + "</div>" +
        '<div class="od small">' + (o.items || []).map(i => esc(i.name) + " ×" + i.qty).join(" · ") + "</div>" +
        '<div class="of"><span class="tot">' + money(o.total) + " ج.م</span>" +
        '<select data-st="' + esc(o.num) + '">' + Object.keys(OSTAT).map(k => '<option value="' + k + '"' + (o.status === k ? " selected" : "") + ">" + OSTAT[k][0] + "</option>").join("") + "</select>" +
        '<a class="mini" href="' + waLink(o.phone, "مرحبًا " + o.name + "، بخصوص طلبك " + o.num) + '" target="_blank" rel="noopener">واتساب</a></div>' +
        tfBox + "</div>";
      }).join("")
        : '<div class="empty">مفيش طلبات في الفلتر ده.</div>';
      document.querySelectorAll("[data-st]").forEach(sel => sel.onchange = async () => {
        try { await DB.Orders.setStatus(sel.getAttribute("data-st"), sel.value); toast("حالة الطلب اتحدثت"); tabOrders(); }
        catch (e) { alert(e.message); }
      });
      document.querySelectorAll("[data-img]").forEach(b => b.onclick = async () => {
        const num = b.getAttribute("data-img");
        const o = list.find(x => x.num === num);
        const box = document.getElementById("tfimg-" + num);
        if (!o || !o.transfer || !box) return;
        if (box.innerHTML) { box.innerHTML = ""; return; }
        box.innerHTML = '<div class="hintline">بنجيب الصورة…</div>';
        try {
          const tr = await DB.Transfers.get(o.transfer.img);
          box.innerHTML = (tr && tr.data)
            ? '<a href="' + tr.data + '" target="_blank" rel="noopener" title="افتح بالحجم الكامل"><img src="' + tr.data + '" alt="صورة التحويل"></a>' +
              '<div class="muted" style="font-size:11.5px;margin-top:4px">دوس على الصورة تفتحها بالحجم الكامل</div>'
            : '<div class="err">مفيش صورة محفوظة للطلب ده.</div>';
        } catch (e) { box.innerHTML = '<div class="err">' + esc(e.message) + "</div>"; }
      });
      document.querySelectorAll("[data-ok]").forEach(b => b.onclick = async () => {
        const num = b.getAttribute("data-ok");
        if (!confirm("تأكيد التحويل معناه إن الفلوس وصلت: الطلب يبقى مؤكد والمخزون يتخصم. متأكد؟")) return;
        b.disabled = true;
        try {
          const miss = await confirmOrder(num);
          toast(miss.length ? "اتأكد الطلب، بس المخزون مكنش كفاية في: " + miss.join("، ") : "اتأكد التحويل والطلب، والمخزون اتخصم ✓");
          tabOrders();
        } catch (e) { alert(e.message); b.disabled = false; }
      });
      document.querySelectorAll("[data-rj]").forEach(b => b.onclick = async () => {
        const num = b.getAttribute("data-rj");
        if (!confirm("رفض التحويل؟ الطلب هيتعلّم «التحويل مرفوض».")) return;
        b.disabled = true;
        try { await DB.Orders.setStatus(num, "rejected"); toast("التحويل اترفض"); tabOrders(); }
        catch (e) { alert(e.message); b.disabled = false; }
      });
    };
    document.getElementById("ofilter").onchange = draw;
    draw();
  }
  /* تأكيد التحويل: يخصم المخزون الأول وبعدين يغيّر الحالة */
  async function confirmOrder(num) {
    const o = (state.orders || []).find(x => x.num === num);
    if (!o) throw new Error("الطلب مش موجود");
    const miss = await DB.deductStock(o.items || []);
    await DB.Orders.setStatus(num, "confirmed");
    return miss;
  }
  function waLink(phone, text) {
    let d = String(phone || "").replace(/\D/g, "");
    if (d.startsWith("00")) d = d.slice(2);
    if (d.startsWith("0")) d = "20" + d.slice(1);
    return "https://wa.me/" + d + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------------- التقييمات ---------------- */
  async function tabReviews() {
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="hintline">بنحمّل التقييمات…</div>';
    let pend = [], appr = [];
    try { pend = await DB.Reviews.pending(); appr = await DB.Reviews.approved(); } catch (e) {}
    body.innerHTML = '<div class="card"><h2>تقييمات مستنية الموافقة (' + pend.length + ")</h2>" +
      '<div class="hint">مش بتظهر للعملاء غير لما توافق عليها.</div>' +
      (pend.length ? pend.map(r =>
        '<div class="revrow"><div class="rh"><b>' + esc(r.name) + "</b>" + starsHTML(r.stars) +
        '<span class="muted" style="font-size:11.5px">' + fmtDT(r.ts) + "</span></div>" +
        '<div class="od small">' + esc(r.pid) + "</div>" +
        (r.text ? '<p class="rt">' + esc(r.text) + "</p>" : "") +
        '<div class="of"><button class="mini ok" data-ap="' + esc(r.id) + '">موافقة</button>' +
        '<button class="mini del" data-rd="' + esc(r.id) + '">حذف</button></div></div>').join("")
        : '<div class="empty">مفيش تقييمات مستنية.</div>') + "</div>" +
      '<div class="card"><h2>التقييمات المنشورة (' + appr.length + ")</h2>" +
      (appr.length ? appr.map(r =>
        '<div class="revrow"><div class="rh"><b>' + esc(r.name) + "</b>" + starsHTML(r.stars) +
        '<span class="muted" style="font-size:11.5px">' + esc(r.pid) + "</span></div>" +
        (r.text ? '<p class="rt">' + esc(r.text) + "</p>" : "") +
        '<div class="of"><button class="mini del" data-rd="' + esc(r.id) + '">حذف</button></div></div>').join("")
        : '<div class="empty">مفيش تقييمات منشورة.</div>') + "</div>";

    document.querySelectorAll("[data-ap]").forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await DB.Reviews.approve(b.getAttribute("data-ap")); toast("التقييم اتنشر ✓"); tabReviews(); }
      catch (e) { alert(e.message); b.disabled = false; }
    });
    document.querySelectorAll("[data-rd]").forEach(b => b.onclick = async () => {
      if (!confirm("تحذف التقييم؟")) return;
      try { await DB.Reviews.remove(b.getAttribute("data-rd")); tabReviews(); toast("اتحذف"); }
      catch (e) { alert(e.message); }
    });
  }

  /* ---------------- تنبيهات المخزون ---------------- */
  async function tabAlerts() {
    const body = document.getElementById("tabBody");
    body.innerHTML = '<div class="hintline">بنحمّل التنبيهات…</div>';
    let list = [];
    try { list = await DB.Alerts.list(); } catch (e) {}
    body.innerHTML = '<div class="card"><h2>«عرّفني لما يرجع» (' + list.length + ")</h2>" +
      '<div class="hint">عملاء سابوا أرقامهم على منتجات خلصت. كلمهم أول ما ترجّع المنتج.</div>' +
      (list.length ? list.map(a => {
        const p = state.products.find(x => x.id === a.pid);
        return '<div class="revrow"><div class="rh"><b>' + esc(a.name || "عميل") + "</b>" +
          '<span class="muted" style="font-size:11.5px">' + fmtDT(a.ts) + "</span></div>" +
          '<div class="od"><span dir="ltr">' + esc(a.phone) + "</span> · " + esc(p ? p.name : a.pid) + "</div>" +
          '<div class="of"><a class="mini" href="' + waLink(a.phone, "مرحبًا، المنتج " + (p ? p.name : "") + " رجع للمخزن تاني") + '" target="_blank" rel="noopener">واتساب</a>' +
          '<button class="mini del" data-ald="' + esc(a.id) + '">شيل</button></div></div>';
      }).join("") : '<div class="empty">مفيش تنبيهات لسه.</div>') + "</div>";
    document.querySelectorAll("[data-ald]").forEach(b => b.onclick = async () => {
      try { await DB.Alerts.remove(b.getAttribute("data-ald")); tabAlerts(); } catch (e) { alert(e.message); }
    });
  }

  /* ---------------- التقرير ---------------- */
  async function tabReport() {
    const body = document.getElementById("tabBody");
    const today = new Date();
    const iso = d => d.toISOString().slice(0, 10);
    const from = new Date(today.getTime() - 29 * 864e5);
    body.innerHTML = '<div class="card"><h2>تقرير المبيعات</h2>' +
      '<div class="hint">اختار الفترة، التقرير بيتحسب من الطلبات المسجلة.</div>' +
      '<div class="frow"><div class="field"><label>من</label><input type="date" id="rFrom" value="' + iso(from) + '"></div>' +
      '<div class="field"><label>إلى</label><input type="date" id="rTo" value="' + iso(today) + '"></div></div></div>' +
      '<div id="rBody"></div>';
    const draw = async () => {
      const f = new Date(document.getElementById("rFrom").value + "T00:00:00").getTime();
      const t = new Date(document.getElementById("rTo").value + "T23:59:59").getTime();
      let all = [];
      try { all = await DB.Orders.list(); } catch (e) {}
      const list = all.filter(o => (o.ts || 0) >= f && (o.ts || 0) <= t);
      const total = list.reduce((s, o) => s + (+o.total || 0), 0);
      const delivered = list.filter(o => o.status === "delivered").length;
      const items = {};
      list.forEach(o => (o.items || []).forEach(i => {
        const k = i.name;
        items[k] = items[k] || { qty: 0, rev: 0 };
        items[k].qty += +i.qty || 0;
        items[k].rev += (+i.qty || 0) * (+i.price || 0);
      }));
      const top = Object.keys(items).map(k => ({ name: k, qty: items[k].qty, rev: items[k].rev }))
        .sort((a, b) => b.qty - a.qty).slice(0, 6);
      const maxQ = top.length ? top[0].qty : 1;
      const days = {};
      list.forEach(o => {
        const d = new Date(o.ts).toISOString().slice(0, 10);
        days[d] = (days[d] || 0) + (+o.total || 0);
      });
      const dkeys = Object.keys(days).sort();
      const maxD = Math.max.apply(null, dkeys.map(k => days[k]).concat([1]));

      document.getElementById("rBody").innerHTML =
        '<div class="statrow">' +
        '<div class="stat"><span>إجمالي المبيعات</span><b>' + money(total) + " ج.م</b></div>" +
        '<div class="stat"><span>عدد الطلبات</span><b>' + list.length + "</b></div>" +
        '<div class="stat"><span>متوسط الطلب</span><b>' + money(list.length ? total / list.length : 0) + " ج.م</b></div>" +
        '<div class="stat"><span>اتسلّمت</span><b>' + delivered + "</b></div>" +
        "</div>" +
        '<div class="card" style="margin-top:14px"><h2>أكثر المنتجات مبيعًا</h2>' +
        (top.length ? top.map(x =>
          '<div class="barrow"><span class="bn">' + esc(x.name) + '</span><span class="bar"><i style="width:' + (x.qty / maxQ * 100) + '%"></i></span>' +
          '<span class="bv">' + x.qty + " قطعة</span></div>").join("")
          : '<div class="empty">مفيش مبيعات في الفترة دي.</div>') + "</div>" +
        '<div class="card"><h2>المبيعات يوم بيوم</h2>' +
        (dkeys.length ? '<div class="chart">' + dkeys.map(k =>
          '<div class="col" title="' + k + '"><i style="height:' + Math.max(4, days[k] / maxD * 100) + '%"></i><span>' + k.slice(5) + "</span></div>").join("") + "</div>"
          : '<div class="empty">مفيش بيانات.</div>') + "</div>";
    };
    document.getElementById("rFrom").onchange = draw;
    document.getElementById("rTo").onchange = draw;
    draw();
  }

  /* ---------------- المستخدمين ---------------- */
  async function tabUsers() {
    const body = document.getElementById("tabBody");
    let staff = [];
    try { staff = await DB.Staff.list(); } catch (e) {}
    state.staff = staff;
    const owner = state.settings.ownerEmail || "";
    body.innerHTML = '<div class="card"><h2>مستخدمين اللوحة</h2>' +
      '<div class="hint">الحساب الرئيسي (صاحب المتجر) صلاحيته كاملة ومينفعش يتشال. «مشاهدة بس» يشوف المنتجات والطلبات والتقرير من غير تعديل.</div>' +
      '<div class="revrow" style="background:#FBFAF7"><div class="rh"><b>' + (owner ? esc(owner) : "حساب المتجر الرئيسي") + "</b>" +
      '<span class="tag grn">صاحب المتجر</span></div>' +
      '<div class="od small">أدمن كامل · مينفعش يتشال</div></div>' +
      '<div id="staffBox"></div>' +
      '<div class="frow" style="margin-top:12px"><div class="field"><label>إيميل مستخدم جديد</label><input id="uMail" dir="ltr" placeholder="name@mail.com"></div>' +
      '<div class="field"><label>الصلاحية</label><select id="uRole"><option value="admin">أدمن كامل</option><option value="viewer">مشاهدة بس</option></select></div></div>' +
      '<div class="btns"><button class="btn sm" id="uAdd">+ ضيف المستخدم</button></div>' +
      '<div class="hint" style="margin-top:10px">في الوضع التجريبي القايمة دي للعرض بس. لما يتربط فايربيز، نفس الإيميلات بتتحول لـ admins والصلاحية بتتحقق من قواعد البيانات.</div>' +
      "</div>" +
      '<div class="card"><h2>معاينة الصلاحية</h2><div class="hint">جرّب شكل اللوحة لو كنت «مشاهدة بس».</div>' +
      '<button class="btn sm ghost" id="tryRO">' + (state.viewOnly ? "رجّع الصلاحية الكاملة" : "جرّب «مشاهدة بس»") + "</button></div>";

    document.getElementById("staffBox").innerHTML = staff.length ? staff.map(s =>
      '<div class="revrow"><div class="rh"><b dir="ltr">' + esc(s.email) + "</b>" +
      '<span class="tag ' + (s.role === "admin" ? "grn" : "") + '">' + (s.role === "admin" ? "أدمن كامل" : "مشاهدة بس") + "</span></div>" +
      '<div class="of"><button class="mini" data-sr="' + esc(s.email) + '">' + (s.role === "admin" ? "خلّيه مشاهدة" : "خلّيه أدمن") + "</button>" +
      '<button class="mini del" data-sd="' + esc(s.email) + '">حذف</button></div></div>').join("")
      : '<div class="empty">مفيش مستخدمين تانيين.</div>';

    document.getElementById("uAdd").onclick = async () => {
      const email = document.getElementById("uMail").value.trim().toLowerCase();
      const role = document.getElementById("uRole").value;
      if (!email || email.indexOf("@") < 1) { alert("اكتب إيميل صح."); return; }
      try { await DB.Staff.save(email, role); tabUsers(); toast("المستخدم اتضاف"); } catch (e) { alert(e.message); }
    };
    document.querySelectorAll("[data-sr]").forEach(b => b.onclick = async () => {
      const email = b.getAttribute("data-sr");
      const s = staff.find(x => x.email === email);
      try { await DB.Staff.save(email, s && s.role === "admin" ? "viewer" : "admin"); tabUsers(); } catch (e) { alert(e.message); }
    });
    document.querySelectorAll("[data-sd]").forEach(b => b.onclick = async () => {
      if (!confirm("تحذف المستخدم ده؟")) return;
      try { await DB.Staff.remove(b.getAttribute("data-sd")); tabUsers(); } catch (e) { alert(e.message); }
    });
    document.getElementById("tryRO").onclick = () => { state.viewOnly = !state.viewOnly; shell(); };
  }

  const starsHTML = n => {
    let h = "";
    for (let i = 1; i <= 5; i++) h += '<span class="' + (i <= Math.round(n) ? "sf" : "se") + '">★</span>';
    return '<span class="stars">' + h + "</span>";
  };
  const statusPill = st => {
    const v = OSTAT[st] || OSTAT.new;
    return '<span class="stp ' + v[1] + '">' + v[0] + "</span>";
  };

  /* ---------------- تشغيل ---------------- */
  async function boot() {
    const mode = document.getElementById("mode");
    mode.className = "mode" + (DB.live ? " live" : "");
    mode.textContent = DB.live ? "متصل بفايربيز" : "وضع تجريبي";
    document.getElementById("logout").style.display = DB.Admin.ok() ? "inline-block" : "none";
    document.getElementById("logout").onclick = () => { DB.Admin.logout(); location.reload(); };
    try { state.settings = await DB.getSettings(); } catch (e) { state.settings = AQSA_DEMO.settings; }
    document.getElementById("abStore").textContent = state.settings.storeName;
    document.title = "لوحة إدارة " + state.settings.storeName;

    if (!DB.Admin.ok()) return login();
    if (DB.live) {
      const me = await DB.whoami();
      if (!me.ok) return block(me);
      state.role = me.role;
      if (me.role === "viewer") state.viewOnly = true;
    }
    try { state.products = await DB.getProducts(); } catch (e) { state.products = []; }
    const m = String(location.hash || "").match(/^#tab=([a-z]+)/);
    if (m) state.tab = m[1];
    if (/ro=1/.test(location.hash)) state.viewOnly = true;
    const em = String(location.hash || "").match(/edit=([a-z0-9]+)/i);
    shell();
    if (location.hash === "#new") { state.tab = "products"; shell(); openForm(null); }
    if (DB.live && DB.user()) {
      const u = DB.user();
      document.getElementById("app").insertAdjacentHTML("afterbegin",
        '<div class="note">داخل كـ <b dir="ltr">' + esc(u.email || "") + '</b> – الـ UID: <b dir="ltr">' + esc(u.uid) + '</b>' +
        (state.role === "viewer" ? ' – صلاحيتك «مشاهدة بس».' : '') + '</div>');
    }
    if (!DB.live) {
      document.getElementById("app").insertAdjacentHTML("afterbegin",
        '<div class="note">وضع تجريبي: البيانات على الجهاز ده بس (مش هتظهر لحد تاني). لما تحط بيانات فايربيز في <code dir="ltr">js/config.js</code> هيتحوّل تلقائي للوضع الحقيقي.</div>');
    }
  }
  boot();
})();
