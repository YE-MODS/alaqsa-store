/* بيانات تجريبية – بتظهر في "الوضع التجريبي" وكمان بتتحط في فايربيز كبداية */
window.AQSA_DEMO = {
  settings: {
    storeName: "الأقصى",
    tagline: "مستلزمات مدرسية وألعاب وتجميل – 3 فروع",
    whatsapp: "201000000000",
    phone: "0100 000 0000",
    announcement: "توصيل لكل محافظات مصر – الدفع عند الاستلام",
    hours: "يوميًا من 10 ص لـ 11 م",
    openTime: "10:00",
    closeTime: "23:00",
    lowStock: 5,
    pointsRate: 0.1,
    ownerEmail: "",
    firstOrderCoupon: "WELCOME10",
    delivery: "التوصيل حسب المحافظة، ومجانًا للطلبات فوق 500 ج.م",
    heroTitle: "كل اللي المدرسة والبيت محتاجينه",
    heroSub: "أقلام وشنط وألعاب ومكياج – اختار، ضيف للسلة، وابعت الطلب على واتساب.",
    branches: [
      { name: "فرع وسط البلد", phone: "0100 000 0001", hours: "10 ص – 11 م" },
      { name: "فرع مدينة نصر", phone: "0100 000 0002", hours: "10 ص – 11 م" },
      { name: "فرع المعادي", phone: "0100 000 0003", hours: "11 ص – 12 م" }
    ],

    shipping: {
      freeOver: 500,
      governorates: [
        { name: "القاهرة", fee: 35, freeOver: 0 },
        { name: "الجيزة", fee: 35, freeOver: 0 },
        { name: "القليوبية", fee: 40, freeOver: 0 },
        { name: "الإسكندرية", fee: 45, freeOver: 0 },
        { name: "الشرقية", fee: 45, freeOver: 0 },
        { name: "الدقهلية", fee: 45, freeOver: 0 },
        { name: "الغربية", fee: 45, freeOver: 0 },
        { name: "المنوفية", fee: 45, freeOver: 0 },
        { name: "كفر الشيخ", fee: 50, freeOver: 0 },
        { name: "البحيرة", fee: 50, freeOver: 0 },
        { name: "دمياط", fee: 50, freeOver: 0 },
        { name: "بورسعيد", fee: 50, freeOver: 0 },
        { name: "الإسماعيلية", fee: 50, freeOver: 0 },
        { name: "السويس", fee: 50, freeOver: 0 },
        { name: "الفيوم", fee: 55, freeOver: 0 },
        { name: "بني سويف", fee: 55, freeOver: 0 },
        { name: "المنيا", fee: 60, freeOver: 0 },
        { name: "أسيوط", fee: 60, freeOver: 0 },
        { name: "مطروح", fee: 60, freeOver: 0 },
        { name: "سوهاج", fee: 65, freeOver: 0 },
        { name: "قنا", fee: 65, freeOver: 0 },
        { name: "الأقصر", fee: 65, freeOver: 0 },
        { name: "أسوان", fee: 70, freeOver: 0 },
        { name: "البحر الأحمر", fee: 70, freeOver: 0 },
        { name: "شمال سيناء", fee: 75, freeOver: 0 },
        { name: "جنوب سيناء", fee: 75, freeOver: 0 },
        { name: "الوادي الجديد", fee: 75, freeOver: 0 }
      ]
    },

    payments: {
      cash: true, wallet: true, card: true, paymob: false,
      /* الدفع بالتحويل اليدوي – الأرقام بتتحط من لوحة الأدمن، مفيش أرقام ثابتة في الكود */
      transfer: {
        on: true,
        vodafone: { on: true, num: "", name: "" },
        etisalat: { on: true, num: "", name: "" },
        orange:   { on: true, num: "", name: "" },
        we:       { on: true, num: "", name: "" },
        instapay: { on: true, num: "", name: "" }
      }
    },

    pages: {
      about: {
        title: "من نحن",
        body: "الأقصى محل مصري في 3 فروع، بنبيع أدوات مدرسية وألعاب وهدايا ومستحضرات تجميل.\n\nبنختار كل حاجة بنبيعها بنفسنا، ونحاول نخلي أسعارنا في متناول كل بيت، ونساعد الطلبة وأولياء الأمور يلاقوا كل اللي محتاجينه في مكان واحد.\n\nكل فروعنا بتشتغل يوميًا، وتقدر تطلب أونلاين وتستلم من الفرع أو يوصلك لحد البيت."
      },
      returns: {
        title: "سياسة الاستبدال والاسترجاع",
        body: "الاستبدال أو الاسترجاع خلال 3 أيام من تاريخ الاستلام.\n\n- المنتج لازم يكون بحالته وعلبته الأصلية، ومستخدمش.\n- مستحضرات التجميل والمنتجات الشخصية مش بترجع لأسباب صحية، إلا لو فيها عيب صناعة.\n- لو المنتج وصل تالف أو غلط، بنستبدله على حسابنا.\n\nكلمنا على واتساب برقم الطلب وهنرتب معاك الاستبدال أو الاسترجاع."
      },
      contact: {
        title: "تواصل معنا",
        body: "عندك سؤال عن منتج أو طلب؟ كلمنا على واتساب وهنرد عليك في أسرع وقت.\n\nتقدر كمان تزور أقرب فرع ليك من الفروع اللي تحت، أو تطلب أونلاين ويوصلك لحد الباب."
      }
    }
  },

  coupons: [
    { code: "WELCOME10", type: "percent", value: 10, minOrder: 200, expires: "2027-06-30", maxUses: 100, uses: 0, active: 1 },
    { code: "SAVE50", type: "fixed", value: 50, minOrder: 400, expires: "2027-03-31", maxUses: 30, uses: 0, active: 1 }
  ],

  products: [
    { id: "p1", name: "أقلام رصاص HB – علبة 12 قلم", cat: "school", price: 45, old: 60, stock: 40, featured: 1, imgs: ["assets/img/pencils.jpg"],
      desc: "أقلام رصاص خشب طبيعي سن 2 مم، مناسبة للمدرسة والرسم. العلبة فيها 12 قلم." },
    { id: "p2", name: "مقلمة قماش بسحاب – 3 ألوان", cat: "school", price: 85, old: 0, stock: 18, featured: 0, imgs: ["assets/img/pencilcase.jpg"],
      desc: "مقلمة قماش متينة بسحاب كامل، تكفي الأقلام والمسطرة والأدوات الصغيرة." },
    { id: "p3", name: "شنطة مدرسية ظهر – مقاس متوسط", cat: "school", price: 480, old: 600, stock: 7, featured: 1, imgs: ["assets/img/backpack.jpg", "assets/img/backpack-2.jpg", "assets/img/backpack-3.jpg"],
      opts: [{ name: "المقاس", values: ["صغير", "متوسط", "كبير"] }, { name: "اللون", values: ["أحمر", "أزرق", "أسود"] }],
      video: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      desc: "شنطة بظهر مبطن وحمالات مريحة، جيب أمامي وجانبي، تنفع من الصف الأول لإعدادي." },
    { id: "p4", name: "كشكول سلك 200 ورقة", cat: "school", price: 55, old: 0, stock: 60, featured: 0, imgs: ["assets/img/notebook.jpg"],
      desc: "كشكول ورق أبيض 70 جم، سلك من الجنب، غلاف مقوى." },
    { id: "p5", name: "ألوان خشبية 24 لون", cat: "school", price: 120, old: 150, stock: 12, featured: 1, imgs: ["assets/img/colorpencils.jpg"],
      desc: "ألوان خشب سهلة السن، 24 لون في علبة معدنية." },
    { id: "p6", name: "ألوان مائية 12 لون + فرشاة", cat: "school", price: 95, old: 0, stock: 0, featured: 0, imgs: ["assets/img/watercolor.jpg"],
      desc: "باليت ألوان مائية 12 لون مع فرشاة، مناسبة لحصص الرسم." },
    { id: "p7", name: "دبدوب هدية – 40 سم", cat: "toys", price: 220, old: 0, stock: 9, featured: 1, imgs: ["assets/img/teddy.jpg"],
      opts: [{ name: "المقاس", values: ["30 سم", "40 سم", "60 سم"] }],
      desc: "دبدوب ناعم 40 سم بخامة آمنة للأطفال، مناسب كهدية في أي مناسبة." },
    { id: "p8", name: "مكعبات بناء 100 قطعة", cat: "toys", price: 180, old: 240, stock: 15, featured: 0, imgs: ["assets/img/blocks.jpg"],
      desc: "مكعبات بلاستيك آمنة 100 قطعة بألوان مختلفة، جاية في علبة للتخزين." },
    { id: "p9", name: "عربية لعبة معدنية", cat: "toys", price: 130, old: 0, stock: 22, featured: 0, imgs: ["assets/img/toycar.jpg"],
      desc: "عربية لعبة جسم معدني، حجم مناسب لليد، عجلات بتدور." },
    { id: "p10", name: "بازل 100 قطعة – حيوانات", cat: "toys", price: 90, old: 0, stock: 0, featured: 0, imgs: ["assets/img/puzzle.jpg"],
      desc: "بازل كرتون مقوى 100 قطعة بصورة حيوانات، مناسب من 5 سنين." },
    { id: "p11", name: "أحمر شفاه مطفي – درجة نيود", cat: "beauty", price: 150, old: 0, stock: 25, featured: 1, imgs: ["assets/img/lipstick.jpg"],
      opts: [{ name: "الدرجة", values: ["نيود", "أحمر", "وردي"] }],
      desc: "أحمر شفاه مطفي طويل الثبات، درجة نيود تناسب الاستخدام اليومي." },
    { id: "p12", name: "عطر 50 مل – مسك أبيض", cat: "beauty", price: 320, old: 400, stock: 11, featured: 0, imgs: ["assets/img/perfume.jpg"],
      opts: [{ name: "الحجم", values: ["50 مل", "100 مل"] }],
      desc: "عطر مسك أبيض 50 مل، ثبات متوسط، مناسب للاستخدام اليومي." },
    { id: "p13", name: "طلاء أظافر – أحمر كلاسيك", cat: "beauty", price: 65, old: 0, stock: 30, featured: 0, imgs: ["assets/img/nailpolish.jpg"],
      desc: "طلاء أظافر سريع الجفاف، لون أحمر كلاسيك." },
    { id: "p14", name: "كريم مرطب للوجه 50 مل", cat: "beauty", price: 110, old: 0, stock: 14, featured: 0, imgs: ["assets/img/cream.jpg"],
      desc: "كريم مرطب خفيف للاستخدام اليومي، 50 مل." }
  ]
};
