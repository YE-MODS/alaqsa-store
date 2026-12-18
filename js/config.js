/* ==========================================================================
   إعدادات الموقع
   عدّل الجزء ده بس، ومتحطش فيه أي مفتاح سري.
   الـ apiKey بتاع فايربيز مش سر – ده معرّف المشروع وبيظهر في أي موقع بيستخدم
   فايربيز. الحماية الحقيقية بتيجي من القواعد (firebase/database.rules.json).
   ========================================================================== */
window.AQSA = {
  // لو سيبتها فاضية، الموقع يشتغل "وضع تجريبي" بالبيانات اللي في js/demo.js
  firebase: {
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },

  currency: "ج.م",

  categories: [
    { id: "school", name: "أدوات مدرسية", short: "مدرسة", color: "#0E7C6B",
      img: "assets/img/pencilcase.jpg",
      blurb: "أقلام وكشاكيل وشنط وكل مستلزمات المدرسة" },
    { id: "toys", name: "ألعاب وهدايا", short: "ألعاب", color: "#EF6A5A",
      img: "assets/img/teddy.jpg",
      blurb: "ألعاب آمنة وهدايا للصغيرين والكبار" },
    { id: "beauty", name: "مستحضرات تجميل", short: "تجميل", color: "#C09055",
      img: "assets/img/perfume.jpg",
      blurb: "مكياج وعطور وعناية بالبشرة" }
  ]
};
