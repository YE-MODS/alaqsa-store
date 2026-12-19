/* ==========================================================================
   إعدادات الموقع
   عدّل الجزء ده بس، ومتحطش فيه أي مفتاح سري.
   الـ apiKey بتاع فايربيز مش سر – ده معرّف المشروع وبيظهر في أي موقع بيستخدم
   فايربيز. الحماية الحقيقية بتيجي من القواعد (firestore.rules).
   ========================================================================== */
/* المسارات: كل صفحة بقت في مجلد (product/ و category/ ...)، والرئيسية في الروت.
   data-depth="1" في الصفحات اللي جوه مجلد، ومنها بنحسب المسار النسبي. */
window.AQSA_BASE = document.documentElement.getAttribute("data-depth") === "1" ? "../" : "";
window.HOME = window.AQSA_BASE || "./";

window.AQSA = {
  // لو سيبت apiKey أو projectId فاضي، الموقع يشتغل "وضع تجريبي" على الجهاز
  firebase: {
    apiKey: "AIzaSyCg0xLL_FwK3WXay4LqrTaklsRdprt5qFI",
    authDomain: "alaqsa-store-1.firebaseapp.com",
    projectId: "alaqsa-store-1",
    // اسم قاعدة البيانات في Firestore. الافتراضي في المشاريع الجديدة "default".
    // لو عندك قاعدة باسم تاني، غيّرها هنا.
    databaseId: "(default)",
    storageBucket: "alaqsa-store-1.firebasestorage.app",
    messagingSenderId: "624327229410",
    appId: "1:624327229410:web:43660178ff3517647443bb",
    measurementId: "G-PKPBR2V8LV"
  },

  // رابط الـCloudflare Worker اللي بيحفظ مفاتيح بايموب (worker/worker.js).
  // سيبه فاضي لحد ما تنشره، وبعدها حط الرابط هنا (من غير / في الآخر).
  paymob: {
    workerUrl: "https://alaqsa-store.youssef3brahim.workers.dev"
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
