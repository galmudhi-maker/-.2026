
/* ==========================================
   عَون | منصة التمكين والدعم المدرسي
   JavaScript
   التخزين المحلي + الأدوات التفاعلية
========================================== */

const $ = (selector) => document.querySelector(selector);

const STORAGE_KEY = "awn_school_data";
const THEME_KEY = "awn_theme";
const SOUND_KEY = "awn_sound";

let db = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
let soundEnabled = localStorage.getItem(SOUND_KEY) !== "off";
let currentSection = "home";
let toastTimer;

// حفظ البيانات
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  localStorage.setItem("awn_last_saved", new Date().toLocaleString("ar-SA"));
  updateStats();
}

// قراءة السجلات
function getRecords(key) {
  return Array.isArray(db[key]) ? db[key] : [];
}

// إضافة سجل
function addRecord(key, record) {
  const records = getRecords(key);
  records.unshift({
    ...record,
    id: Date.now(),
    date: new Date().toLocaleDateString("ar-SA")
  });

  db[key] = records;
  saveData();
  showToast("تم الحفظ بنجاح ✨");
}

// حذف سجل
function deleteRecord(key, id) {
  db[key] = getRecords(key).filter(item => item.id !== id);
  saveData();
  openTool(currentTool);
}

// حماية النصوص المعروضة
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// إشعار صغير
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);

  playSound();
}

// صوت اختياري
function playSound() {
  if (!soundEnabled) return;

  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.frequency.value = 620;
    gain.gain.setValueAtTime(0.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001, audio.currentTime + 0.09
    );

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.09);
    oscillator.onended = () => audio.close();
  } catch (error) {
    // يستمر الموقع بالعمل حتى لو لم يدعم الجهاز الصوت
  }
}

// ==========================================
// بيانات الأدوات
// ==========================================

const tools = {
  teachers: [
    ["understanding", "قياس فهم الدرس", "قياس مستوى استيعاب الطالبات للدرس.", "◉"],
    ["exit", "تقييم ختام الحصة", "تقييم سريع لما تم تعلمه.", "✓"],
    ["points", "مسابقة نقاط الفصول", "إضافة نقاط للفصول ومتابعة المنافسة.", "★"],
    ["groups", "تحفيز مجموعات الصف", "إضافة إنجازات وشارات للمجموعات.", "♛"],
    ["questions", "توليد أسئلة سريعة", "إنشاء أسئلة متنوعة حسب الموضوع.", "?"],
    ["compare", "مقارنة مفهومين", "عرض مقارنة منظمة بين مفهومين.", "⇄"],
    ["mindmap", "خريطة مفاهيم تفاعلية", "بناء خريطة مفاهيم نصية.", "✧"],
    ["ideas", "بنك أفكار الدروس", "حفظ وتنظيم أفكارك التعليمية.", "✎"]
  ],

  counselor: [
    ["mood", "رصد مشاعر الطالبات", "تسجيل المشاعر بشكل عام دون بيانات تعريفية.", "♡"],
    ["message", "رسائل تشجيعية", "توليد عبارات تحفيزية.", "✉"],
    ["gratitude", "دفتر الامتنان", "تدوين الأشياء الإيجابية اليومية.", "✿"],
    ["behavior", "خطة تعديل السلوك", "إعداد خطة متابعة سلوكية.", "◎"],
    ["goals", "الأهداف الأسبوعية", "تقسيم الأهداف إلى خطوات.", "◷"],
    ["habits", "عادات المذاكرة", "تقييم عادات الدراسة.", "▤"],
    ["calm", "تمرين تهدئة القلق", "تمرين تنفس واسترخاء بسيط.", "☁"],
    ["conflict", "حل الخلافات", "محاكاة خطوات حل الخلاف.", "⇄"],
    ["confidence", "قياس الثقة بالنفس", "استبيان تأملي غير تشخيصي.", "☆"],
    ["interests", "اكتشاف الميول", "استكشاف الاهتمامات والأنشطة.", "✧"]
  ],

  vice: [
    ["absence", "حساب نسب الغياب", "حساب نسبة الغياب والحضور.", "%"],
    ["daily", "إحصائيات يومية", "تسجيل مؤشرات اليوم المدرسي.", "▥"],
    ["duty", "توزيع المناوبات", "توزيع أسماء المناوبات تلقائياً.", "♧"],
    ["committees", "تقسيم اللجان", "تقسيم الأسماء إلى مجموعات عشوائية.", "⊞"],
    ["meetings", "تنظيم الاجتماعات", "تنظيم الوقت وتوزيع فقرات الاجتماع.", "◷"],
    ["announcements", "التعميمات الداخلية", "كتابة وحفظ التعميمات.", "▤"],
    ["calendar", "تقويم المبادرات", "تنظيم المبادرات والتواريخ.", "▦"],
    ["outcomes", "نتائج المبادرات", "متابعة نتائج المبادرات.", "↗"],
    ["performance", "ملخص الأداء", "إعداد ملخص مؤشرات الأداء.", "★"]
  ],

  shared: [
    ["certificate", "تصميم شهادة فورية", "إنشاء شهادة تقدير قابلة للطباعة.", "✧"],
    ["banner", "إعلان مدرسي", "إنشاء إعلان منسق.", "▣"],
    ["broadcast", "إذاعة مدرسية", "كتابة فقرات إذاعية.", "♫"],
    ["excellence", "نقاط التميز", "تسجيل نقاط التميز.", "★"],
    ["report", "كاتب التقارير", "صياغة تقارير جاهزة.", "✎"],
    ["clubs", "دليل الأندية", "تنظيم الأندية الطلابية.", "♧"],
    ["classification", "تصنيف البلاغات", "تصنيف الملاحظات الإدارية.", "▤"],
    ["countdown", "عداد المناسبات", "متابعة الأيام المتبقية للمناسبات.", "◷"]
  ]
};

// ==========================================
// إنشاء بطاقات الأدوات
// ==========================================

function renderTools() {
  const sections = {
    teachers: "teacherTools",
    counselor: "counselorTools",
    vice: "viceTools",
    shared: "sharedTools"
  };

  Object.entries(sections).forEach(([section, elementId]) => {
    const container = document.getElementById(elementId);

    container.innerHTML = tools[section].map(tool => `
      <article class="tool-card" data-search="${escapeHTML(tool[1])} ${escapeHTML(tool[2])}"
        tabindex="0" role="button"
        onclick="openTool('${tool[0]}')"
        onkeydown="if(event.key==='Enter')openTool('${tool[0]}')">

        <span class="tool-icon">${tool[3]}</span>
        <h3>${escapeHTML(tool[1])}</h3>
        <p>${escapeHTML(tool[2])}</p>
        <b>فتح الأداة ←</b>
      </article>
    `).join("");
  });

  const allTools = Object.values(tools).flat();

  $("#toolCount").textContent = allTools.length;

  $("#quickLinks").innerHTML = [
    allTools[0], allTools[4], allTools[8], allTools[19]
  ].map(tool => `
    <button class="quick-link" onclick="openTool('${tool[0]}')">
      ${tool[3]} ${escapeHTML(tool[1])} ←
    </button>
  `).join("");
}

// ==========================================
// التنقل بين الأقسام
// ==========================================

function navigate(section) {
  const target = document.getElementById(section);
  if (!target) return;

  currentSection = section;

  document.querySelectorAll(".page-section").forEach(page => {
    page.classList.toggle("active", page.id === section);
  });

  document.querySelectorAll(".nav-link[data-section]").forEach(link => {
    link.classList.toggle("active", link.dataset.section === section);
  });

  const names = {
    home: "الرئيسية",
    teachers: "قسم المعلمات",
    counselor: "الموجهة الطلابية",
    vice: "قسم الوكيلة",
    shared: "الخدمات المشتركة"
  };

  $("#pageCrumb").textContent = names[section];
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-section]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.section));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.go));
});

$("#menuBtn").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

// ==========================================
// البحث الفوري
// ==========================================

$("#globalSearch").addEventListener("input", event => {
  const query = event.target.value.trim().toLowerCase();

  if (!query) {
    document.querySelectorAll(".tool-card").forEach(card => {
      card.style.display = "";
    });
    return;
  }

  // إظهار الأقسام التي تحتوي على نتائج
  let firstMatch = null;

  document.querySelectorAll(".tool-card").forEach(card => {
    const match = card.dataset.search.toLowerCase().includes(query);
    card.style.display = match ? "" : "none";

    if (match && !firstMatch) {
      firstMatch = card;
    }
  });

  if (firstMatch) {
    const section = firstMatch.closest(".page-section");
    navigate(section.id);
  }
});

// ==========================================
// الوضع الليلي والنهاري
// ==========================================

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#themeBtn").textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

$("#themeBtn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark"
    ? "light" : "dark";
  applyTheme(next);
});

// ==========================================
// تشغيل وإيقاف الصوت
// ==========================================

function updateSoundButton() {
  $("#soundBtn").textContent = soundEnabled ? "♫" : "♪";
  $("#soundBtn").title = soundEnabled ? "إيقاف الصوت" : "تشغيل الصوت";
}

updateSoundButton();

$("#soundBtn").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem(SOUND_KEY, soundEnabled ? "on" : "off");
  updateSoundButton();
  showToast(soundEnabled ? "تم تشغيل الصوت" : "تم إيقاف الصوت");
});

// ==========================================
// النافذة التفاعلية
// ==========================================

let currentTool = "";
let currentToolName = "";

const modalTitles = {};

Object.values(tools).flat().forEach(tool => {
  modalTitles[tool[0]] = tool[1];
});

function openTool(id) {
  currentTool = id;
  currentToolName = modalTitles[id] || "الأداة";

  $("#modalTitle").textContent = currentToolName;
  $("#modalCategory").textContent = getCategory(id);
  $("#modalBody").innerHTML = buildTool(id);

  $("#modalBackdrop").classList.add("open");
  $("#modalBackdrop").setAttribute("aria-hidden", "false");

  document.body.style.overflow = "hidden";
}

function closeTool() {
  $("#modalBackdrop").classList.remove("open");
  $("#modalBackdrop").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function getCategory(id) {
  for (const [section, list] of Object.entries(tools)) {
    if (list.some(tool => tool[0] === id)) {
      return {
        teachers: "قسم المعلمات",
        counselor: "الموجهة الطلابية",
        vice: "قسم الوكيلة",
        shared: "الخدمات المشتركة"
      }[section];
    }
  }
  return "أداة";
}

$("#closeModal").addEventListener("click", closeTool);

document.querySelectorAll(".close-modal").forEach(btn => {
  btn.addEventListener("click", closeTool);
});

$("#modalBackdrop").addEventListener("click", event => {
  if (event.target === $("#modalBackdrop")) closeTool();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeTool();
});

// ==========================================
// عناصر النماذج
// ==========================================

function inputField(label, name, placeholder = "", type = "text") {
  return `
    <div class="field">
      <label for="${name}">${label}</label>
      <input id="${name}" name="${name}" type="${type}"
        placeholder="${placeholder}" required>
    </div>
  `;
}

function textareaField(label, name, placeholder = "") {
  return `
    <div class="field">
      <label for="${name}">${label}</label>
      <textarea id="${name}" name="${name}"
        placeholder="${placeholder}" required></textarea>
    </div>
  `;
}

function selectField(label, name, options) {
  return `
    <div class="field">
      <label for="${name}">${label}</label>
      <select id="${name}" name="${name}">
        ${options.map(option => `<option value="${escapeHTML(option)}">${escapeHTML(option)}</option>`).join("")}
      </select>
    </div>
  `;
}

function formButton(label = "حفظ البيانات") {
  return `
    <div class="form-actions">
      <button class="primary-btn" type="submit">${label}</button>
    </div>
  `;
}

function savedRecords(key) {
  const records = getRecords(key);

  if (!records.length) {
    return `<p class="muted">لا توجد سجلات محفوظة حتى الآن.</p>`;
  }

  return records.map(item => `
    <div class="result-box">
      <strong>${escapeHTML(item.title || item.name || "سجل")}</strong>
      <p>${escapeHTML(item.text || item.description || "")}</p>
      <small>${escapeHTML(item.date || "")}</small>
      <button class="text-btn" onclick="deleteRecord('${key}',${item.id})">حذف</button>
    </div>
  `).join("");
}

// ==========================================
// محتوى الأدوات
// ==========================================

function buildTool(id) {
  const forms = {

    understanding: `
      <form class="tool-form" onsubmit="submitForm(event,'understanding')">
        ${inputField("اسم الدرس","title","مثال: دورة الماء")}
        ${inputField("عدد الطالبات","total","30","number")}
        ${inputField("عدد من فهمن الدرس","success","25","number")}
        ${formButton("احسبي نسبة الفهم")}
      </form>
      <div id="toolResult" class="result-box"></div>`,

    exit: `
      <form class="tool-form" onsubmit="submitForm(event,'exit')">
        ${inputField("عنوان الحصة","title")}
        ${selectField("مستوى الاستفادة","level",["ممتاز","جيد جداً","جيد","أحتاج إلى مراجعة"])}
        ${textareaField("ماذا تعلمت اليوم؟","text")}
        ${formButton()}
      </form>
      <div id="toolResult">${savedRecords("exit")}</div>`,

    points: `
      <form class="tool-form" onsubmit="submitForm(event,'points')">
        ${inputField("اسم الفصل","title")}
        ${inputField("عدد النقاط","points","5","number")}
        ${textareaField("سبب إضافة النقاط","text")}
        ${formButton("إضافة النقاط")}
      </form>
      <div id="toolResult">${renderLeaderboard()}</div>`,

    groups: `
      <form class="tool-form" onsubmit="submitForm(event,'groups')">
        ${inputField("اسم المجموعة","title")}
        ${selectField("نوع الشارة","badge",["المجموعة المبدعة","المجموعة المتعاونة","المجموعة المتميزة","مجموعة المبادرة"])}
        ${textareaField("سبب التكريم","text")}
        ${formButton("إضافة الشارة")}
      </form>
      <div id="toolResult">${savedRecords("groups")}</div>`,

    questions: `
      <form class="tool-form" onsubmit="submitForm(event,'questions')">
        ${inputField("موضوع الدرس","title")}
        ${selectField("نوع الأسئلة","type",["اختيار من متعدد","صح أو خطأ","أسئلة قصيرة","أسئلة متنوعة"])}
        ${inputField("عدد الأسئلة","count","5","number")}
        ${formButton("توليد الأسئلة")}
      </form>
      <div id="toolResult"></div>`,

    compare: `
      <form class="tool-form" onsubmit="submitForm(event,'compare')">
        ${inputField("المفهوم الأول","first")}
        ${textareaField("وصف المفهوم الأول","desc1")}
        ${inputField("المفهوم الثاني","second")}
        ${textareaField("وصف المفهوم الثاني","desc2")}
        ${formButton("إنشاء المقارنة")}
      </form>
      <div id="toolResult"></div>`,

    mindmap: `
      <form class="tool-form" onsubmit="submitForm(event,'mindmap')">
        ${inputField("المفهوم الرئيسي","title")}
        ${textareaField("الفروع (افصلي بينها بفاصلة)","branches")}
        ${formButton("إنشاء الخريطة")}
      </form>
      <div id="toolResult"></div>`,

    ideas: `
      <form class="tool-form" onsubmit="submitForm(event,'ideas')">
        ${inputField("عنوان الفكرة","title")}
        ${selectField("المادة","category",["اللغة العربية","الرياضيات","العلوم","الدراسات الإسلامية","اللغة الإنجليزية","أخرى"])}
        ${textareaField("تفاصيل الفكرة","text")}
        ${formButton("حفظ الفكرة")}
      </form>
      <div id="toolResult">${savedRecords("ideas")}</div>`,

    mood: `
      <form class="tool-form" onsubmit="submitForm(event,'mood')">
        ${selectField("المشاعر المرصودة بشكل عام","title",["سعيدة","هادئة","متحمسة","قلقة","حزينة","متعبة"])}
        ${selectField("الفترة","period",["بداية اليوم","منتصف اليوم","نهاية اليوم"])}
        ${formButton("تسجيل الرصد")}
      </form>
      <div id="toolResult">${savedRecords("mood")}</div>`,

    message: `
      <div class="field">
        <label>اختاري نوع الرسالة</label>
        <select id="messageType">
          <option>تشجيعية</option>
          <option>عن الثقة بالنفس</option>
          <option>عن الاجتهاد</option>
          <option>عن التعاون</option>
        </select>
      </div>
      <button class="primary-btn" onclick="generateMessage()">توليد رسالة</button>
      <div id="toolResult" class="result-box"></div>`,

    gratitude: `
      <form class="tool-form" onsubmit="submitForm(event,'gratitude')">
        ${textareaField("أشياء أشعر بالامتنان لها اليوم","text","أمتن اليوم لـ...")}
        ${formButton("حفظ الامتنان")}
      </form>
      <div id="toolResult">${savedRecords("gratitude")}</div>`,

    behavior: `
      <form class="tool-form" onsubmit="submitForm(event,'behavior')">
        ${inputField("السلوك المستهدف (دون اسم الطالبة)","title")}
        ${textareaField("السلوك المرغوب","desired")}
        ${textareaField("خطوات الدعم والتعزيز","text")}
        ${inputField("مدة المتابعة بالأيام","days","7","number")}
        ${formButton("إنشاء الخطة")}
      </form>
      <div id="toolResult">${savedRecords("behavior")}</div>`,

    goals: `
      <form class="tool-form" onsubmit="submitForm(event,'goals')">
        ${inputField("الهدف الأسبوعي","title")}
        ${textareaField("خطوات تحقيق الهدف","text")}
        ${formButton("حفظ الهدف")}
      </form>
      <div id="toolResult">${savedRecords("goals")}</div>`,

    habits: `
      <form class="tool-form" onsubmit="submitForm(event,'habits')">
        ${selectField("تنظيم وقت المذاكرة","time",["منتظم","أحياناً","غير منتظم"])}
        ${selectField("المراجعة اليومية","review",["دائماً","أحياناً","نادراً"])}
        ${selectField("مكان المذاكرة","place",["هادئ ومنظم","متوسط","مليء بالمشتتات"])}
        ${selectField("الاستعداد للاختبارات","exam",["مبكر","قبل الاختبار بأيام","قبل الاختبار مباشرة"])}
        ${formButton("تقييم العادات")}
      </form>
      <div id="toolResult"></div>`,

    calm: `
      <div class="result-box">
        <h3>تمرين التنفس الهادئ 🌿</h3>
        <p>خذي شهيقاً بهدوء لمدة 4 ثوانٍ، ثم زفيراً لمدة 6 ثوانٍ.</p>
        <p>كرري التمرين عدة مرات دون إجهاد.</p>
        <strong id="breathCounter">جاهزة؟</strong>
        <button class="primary-btn" onclick="startBreathing()">ابدئي التمرين</button>
      </div>`,

    conflict: `
      <form class="tool-form" onsubmit="submitForm(event,'conflict')">
        ${selectField("الموقف","title",["اختلاف في الرأي","سوء فهم بين زميلتين","عدم التعاون","خلاف أثناء نشاط جماعي"])}
        ${selectField("الخطوة الأولى","step",["الاستماع للطرفين","تهدئة الموقف","تحديد سبب الخلاف"])}
        ${textareaField("الحل المقترح","text")}
        ${formButton("حفظ السيناريو")}
      </form>
      <div id="toolResult"></div>`,

    confidence: `
      <form class="tool-form" onsubmit="submitForm(event,'confidence')">
        ${["أستطيع التعبير عن رأيي","أثق بقدراتي","أتقبل التعلم من أخطائي","أستطيع طلب المساعدة","أحاول رغم التحديات"].map((q,i)=>`
          <div class="field">
            <label>${q}</label>
            <select name="q${i}">
              <option value="3">غالباً</option>
              <option value="2">أحياناً</option>
              <option value="1">نادراً</option>
            </select>
          </div>
        `).join("")}
        ${formButton("عرض النتيجة التأملية")}
      </form>
      <div id="toolResult"></div>`,

    interests: `
      <form class="tool-form" onsubmit="submitForm(event,'interests')">
        ${selectField("المجال المفضل","title",["الفنون والتصميم","العلوم والتجارب","التقنية والبرمجة","القراءة والكتابة","الرياضة","القيادة والتنظيم","العمل التطوعي"])}
        ${textareaField("أنشطة تحبين تجربتها","text")}
        ${formButton("حفظ الاهتمامات")}
      </form>
      <div id="toolResult">${savedRecords("interests")}</div>`,

    absence: `
      <form class="tool-form" onsubmit="submitForm(event,'absence')">
        ${inputField("إجمالي أيام الدراسة","total","180","number")}
        ${inputField("أيام الغياب","absent","10","number")}
        ${formButton("حساب النسبة")}
      </form>
      <div id="toolResult"></div>`,

    daily: `
      <form class="tool-form" onsubmit="submitForm(event,'daily')">
        ${inputField("عدد الحاضرات","present","0","number")}
        ${inputField("عدد الغائبات","absent","0","number")}
        ${inputField("عدد المتأخرات","late","0","number")}
        ${textareaField("ملاحظات اليوم","text")}
        ${formButton("حفظ الإحصائيات")}
      </form>
      <div id="toolResult">${savedRecords("daily")}</div>`,

    duty: `
      <form class="tool-form" onsubmit="submitForm(event,'duty')">
        ${textareaField("أسماء المناوبات (كل اسم في سطر)","names")}
        ${inputField("عدد المناوبات","count","3","number")}
        ${formButton("توزيع عشوائي")}
      </form>
      <div id="toolResult"></div>`,

    committees: `
      <form class="tool-form" onsubmit="submitForm(event,'committees')">
        ${textareaField("أسماء العضوات (كل اسم في سطر)","names")}
        ${inputField("عدد اللجان","count","3","number")}
        ${formButton("تقسيم اللجان")}
      </form>
      <div id="toolResult"></div>`,

    meetings: `
      <form class="tool-form" onsubmit="submitForm(event,'meetings')">
        ${inputField("عنوان الاجتماع","title")}
        ${inputField("مدة الاجتماع بالدقائق","duration","60","number")}
        ${textareaField("موضوعات الاجتماع (كل موضوع في سطر)","topics")}
        ${formButton("تنظيم الاجتماع")}
      </form>
      <div id="toolResult"></div>`,

    announcements: `
      <form class="tool-form" onsubmit="submitForm(event,'announcements')">
        ${inputField("عنوان التعميم","title")}
        ${textareaField("نص التعميم","text")}
        ${formButton("نشر التعميم")}
      </form>
      <div id="toolResult">${savedRecords("announcements")}</div>`,

    calendar: `
      <form class="tool-form" onsubmit="submitForm(event,'calendar')">
        ${inputField("اسم المبادرة","title")}
        ${inputField("تاريخ المبادرة","date","", "date")}
        ${textareaField("وصف المبادرة","text")}
        ${formButton("إضافة للتقويم")}
      </form>
      <div id="toolResult">${savedRecords("calendar")}</div>`,

    outcomes: `
      <form class="tool-form" onsubmit="submitForm(event,'outcomes')">
        ${inputField("اسم المبادرة","title")}
        ${textareaField("النتائج والمخرجات","text")}
        ${formButton("حفظ النتائج")}
      </form>
      <div id="toolResult">${savedRecords("outcomes")}</div>`,

    performance: `
      <button class="primary-btn" onclick="showOverallSummary()">إنشاء ملخص الأداء</button>
      <div id="toolResult" class="result-box"></div>`,

    certificate: `
      <form class="tool-form" onsubmit="submitForm(event,'certificate')">
        ${inputField("اسم المكرمة","name")}
        ${inputField("سبب التكريم","title")}
        ${inputField("اسم المدرسة","school")}
        ${inputField("التاريخ","date","","date")}
        ${formButton("إنشاء الشهادة")}
      </form>
      <div id="toolResult"></div>`,

    banner: `
      <form class="tool-form" onsubmit="submitForm(event,'banner')">
        ${inputField("عنوان الإعلان","title")}
        ${textareaField("نص الإعلان","text")}
        ${inputField("الجهة المنظمة","organizer")}
        ${formButton("إنشاء الإعلان")}
      </form>
      <div id="toolResult"></div>`,

    broadcast: `
      <form class="tool-form" onsubmit="submitForm(event,'broadcast')">
        ${inputField("موضوع الإذاعة","title")}
        ${selectField("نوع الفقرة","type",["مقدمة","كلمة الصباح","معلومة","خاتمة","إذاعة متكاملة"])}
        ${formButton("إعداد الفقرة")}
      </form>
      <div id="toolResult"></div>`,

    excellence: `
      <form class="tool-form" onsubmit="submitForm(event,'excellence')">
        ${inputField("اسم المستفيدة أو الفصل","title")}
        ${inputField("نقاط التميز","points","5","number")}
        ${textareaField("سبب منح النقاط","text")}
        ${formButton("إضافة النقاط")}
      </form>
      <div id="toolResult">${savedRecords("excellence")}</div>`,

    report: `
      <form class="tool-form" onsubmit="submitForm(event,'report')">
        ${inputField("عنوان التقرير","title")}
        ${inputField("الجهة المعنية","recipient")}
        ${textareaField("تفاصيل التقرير","text")}
        ${textareaField("التوصيات","recommendations")}
        ${formButton("صياغة التقرير")}
      </form>
      <div id="toolResult"></div>`,

    clubs: `
      <form class="tool-form" onsubmit="submitForm(event,'clubs')">
        ${inputField("اسم النادي","title")}
        ${selectField("المجال","category",["ثقافي","علمي","فني","رياضي","تقني","تطوعي"])}
        ${textareaField("وصف النادي وأنشطته","text")}
        ${formButton("إضافة النادي")}
      </form>
      <div id="toolResult">${savedRecords("clubs")}</div>`,

    classification: `
      <form class="tool-form" onsubmit="submitForm(event,'classification')">
        ${inputField("عنوان الملاحظة","title")}
        ${selectField("التصنيف","category",["إدارية","تعليمية","تنظيمية","صيانة","مرافق","أخرى"])}
        ${textareaField("التفاصيل","text")}
        ${formButton("حفظ البلاغ")}
      </form>
      <div id="toolResult">${savedRecords("classification")}</div>`,

    countdown: `
      <form class="tool-form" onsubmit="submitForm(event,'countdown')">
        ${inputField("اسم المناسبة","title")}
        ${inputField("تاريخ المناسبة","date","","date")}
        ${formButton("حساب الأيام")}
      </form>
      <div id="toolResult"></div>`
  };

  return forms[id] || "<p>الأداة غير متاحة حالياً.</p>";
}

// ==========================================
// استقبال البيانات ومعالجتها
// ==========================================

function submitForm(event, type) {
  event.preventDefault();

  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());

  const result = $("#toolResult");

  const number = (value) => Math.max(0, Number(value) || 0);

  switch (type) {

    case "understanding": {
      const total = number(data.total);
      const success = number(data.success);

      if (!total || success > total) {
        showToast("راجعي عدد الطالبات والنتائج");
        return;
      }

      const percentage = Math.round(success / total * 100);

      result.textContent =
        `نسبة فهم الدرس: ${percentage}%\n` +
        `عدد الطالبات: ${total}\n` +
        `عدد من فهمن: ${success}\n` +
        `عدد من يحتجن إلى دعم: ${total - success}`;

      addRecord("understanding", {
        title: data.title,
        text: `نسبة الفهم ${percentage}%`
      });
      break;
    }

    case "questions": {
      const count = Math.min(20, Math.max(1, number(data.count)));
      const questions = Array.from({ length: count }, (_, i) =>
        `${i + 1}. ${makeQuestion(data.title, data.type, i)}`
      );

      result.textContent = questions.join("\n");
      break;
    }

    case "compare": {
      result.textContent =
        `المفهوم الأول: ${data.first}\n${data.desc1}\n\n` +
        `المفهوم الثاني: ${data.second}\n${data.desc2}\n\n` +
        `أوجه المقارنة: راجعي الخصائص المشتركة والمختلفة بين المفهومين.`;
      break;
    }

    case "mindmap": {
      const branches = data.branches.split(/[،,\n]/).map(x => x.trim()).filter(Boolean);
      result.textContent =
        `             ✦ ${data.title} ✦\n\n` +
        branches.map((x, i) => `   ├── ${x}`).join("\n");
      break;
    }

    case "absence": {
      const total = number(data.total);
      const absent = number(data.absent);

      if (!total || absent > total) {
        showToast("تحققي من الأرقام المدخلة");
        return;
      }

      const rate = (absent / total * 100).toFixed(2);
      result.textContent =
        `نسبة الغياب: ${rate}%\nنسبة الحضور: ${(100 - rate).toFixed(2)}%`;

      addRecord("absence", {
        title: "حساب الغياب",
        text: `الغياب ${rate}%`
      });
      break;
    }

    case "duty":
    case "committees": {
      const names = data.names.split("\n").map(x => x.trim()).filter(Boolean);

      if (!names.length) {
        showToast("أدخلي الأسماء أولاً");
        return;
      }

      const count = Math.min(names.length, Math.max(1, number(data.count)));
      const shuffled = shuffle([...names]);
      const groups = Array.from({ length: count }, () => []);

      shuffled.forEach((name, index) => {
        groups[index % count].push(name);
      });

      result.textContent = groups.map((group, i) =>
        `${type === "duty" ? "المناوبة" : "اللجنة"} ${i + 1}\n${group.join("، ")}`
      ).join("\n\n");

      addRecord(type, {
        title: type === "duty" ? "توزيع المناوبات" : "تقسيم اللجان",
        text: result.textContent
      });
      break;
    }

    case "meetings": {
      const topics = data.topics.split("\n").filter(x => x.trim());
      const duration = Math.max(1, number(data.duration));
      const perTopic = Math.floor(duration / Math.max(topics.length, 1));

      result.textContent =
        `الاجتماع: ${data.title}\nالمدة: ${duration} دقيقة\n\n` +
        topics.map((topic, i) => `${topic}: ${perTopic} دقيقة`).join("\n");

      break;
    }

    case "confidence": {
      const scores = Array.from(form.querySelectorAll("select"))
        .map(select => Number(select.value));

      const total = scores.reduce((a, b) => a + b, 0);
      const max = scores.length * 3;

      result.textContent =
        `نتيجة التأمل الذاتي: ${Math.round(total / max * 100)}%\n` +
        `هذه النتيجة مؤشر للتأمل ومناقشة جوانب القوة والاحتياج، وليست تشخيصاً نفسياً.`;

      break;
    }

    case "habits": {
      const score = Object.values(data).filter(value =>
        ["منتظم", "دائماً", "هادئ ومنظم", "مبكر"].includes(value)
      ).length;

      result.textContent =
        `مؤشر العادات: ${score} من 4\n` +
        (score >= 3 ? "استمري على عاداتك الجيدة." : "يمكنك تطوير عاداتك بخطوات صغيرة ومنتظمة.");
      break;
    }

    case "calendar":
    case "countdown": {
      const target = new Date(data.date + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (Number.isNaN(target.getTime())) {
        showToast("أدخلي تاريخاً صحيحاً");
        return;
      }

      const days = Math.ceil((target - today) / 86400000);

      if (type === "countdown") {
        result.textContent = days >= 0
          ? `باقي ${days} يوم على مناسبة: ${data.title}`
          : `مضى على المناسبة ${Math.abs(days)} يوم`;
      } else {
        addRecord(type, {
          title: data.title,
          text: `تاريخ المبادرة: ${data.date}\n${data.text || ""}`
        });
        result.textContent = "تمت إضافة المبادرة للتقويم.";
      }
      break;
    }

    case "certificate": {
      result.innerHTML = `
        <div class="certificate-print">
          <div class="certificate-border">
            <h2>شهادة شكر وتقدير</h2>
            <h3>تتقدم إدارة ${escapeHTML(data.school)}</h3>
            <p>بكل فخر واعتزاز إلى</p>
            <h2>${escapeHTML(data.name)}</h2>
            <p>تقديراً لـ ${escapeHTML(data.title)}</p>
            <p>مع خالص الأمنيات بدوام التميز والعطاء</p>
            <p>التاريخ: ${escapeHTML(data.date)}</p>
            <p>إدارة المدرسة</p>
          </div>
        </div>
        <button class="primary-btn" onclick="printCurrentResult()">طباعة الشهادة</button>`;
      break;
    }

    case "banner": {
      result.innerHTML = `
        <div class="result-box">
          <h2>${escapeHTML(data.title)}</h2>
          <p>${escapeHTML(data.text)}</p>
          <small>${escapeHTML(data.organizer)}</small>
        </div>
        <button class="primary-btn" onclick="printCurrentResult()">طباعة الإعلان</button>`;
      break;
    }

    case "broadcast": {
      result.textContent = generateBroadcast(data.title, data.type);
      break;
    }

    case "report": {
      result.innerHTML = `
        <h3>${escapeHTML(data.title)}</h3>
        <p>الجهة المعنية: ${escapeHTML(data.recipient)}</p>
        <p>${escapeHTML(data.text)}</p>
        <h4>التوصيات</h4>
        <p>${escapeHTML(data.recommendations)}</p>
        <button class="primary-btn" onclick="printCurrentResult()">طباعة التقرير</button>`;
      break;
    }

    case "performance": {
      showOverallSummary();
      break;
    }

    default: {
      const title = data.title || currentToolName;
      const text = Object.entries(data)
        .filter(([key]) => key !== "title")
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n");

      addRecord(type, { title, text });
      result.innerHTML = savedRecords(type);
    }
  }

  if (type !== "questions" && type !== "compare" &&
      type !== "mindmap" && type !== "absence" &&
      type !== "duty" && type !== "committees" &&
      type !== "meetings" && type !== "confidence" &&
      type !== "habits" && type !== "calendar" &&
      type !== "countdown" && type !== "certificate" &&
      type !== "banner" && type !== "broadcast" &&
      type !== "report") {
    result.innerHTML = savedRecords(type);
  }

  showToast("تم تنفيذ العملية بنجاح");
}

// ==========================================
// أدوات مساعدة
// ==========================================

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function makeQuestion(topic, type, index) {
  const templates = {
    "اختيار من متعدد": [
      `ما الفكرة الرئيسية في ${topic}؟`,
      `أي مما يلي يرتبط بـ ${topic}؟`,
      `ما أفضل وصف لـ ${topic}؟`
    ],
    "صح أو خطأ": [
      `صح أم خطأ: ${topic} من المفاهيم المهمة.`,
      `صح أم خطأ: يمكن تطبيق ${topic} في الحياة اليومية.`
    ],
    "أسئلة قصيرة": [
      `عرّفي ${topic}.`,
      `اذكري مثالاً على ${topic}.`,
      `ما أهمية ${topic}؟`
    ],
    "أسئلة متنوعة": [
      `اشرحي مفهوم ${topic}.`,
      `قارني بين جوانب ${topic}.`,
      `اذكري تطبيقاً عملياً لـ ${topic}.`
    ]
  };

  const list = templates[type] || templates["أسئلة متنوعة"];
  return list[index % list.length];
}

function generateBroadcast(topic, type) {
  const text = {
    "مقدمة": `بسم الله الرحمن الرحيم، صباح الخير. نقدم لكم إذاعتنا المدرسية اليوم عن ${topic}.`,
    "كلمة الصباح": `موضوعنا اليوم هو ${topic}. فلنجعل من العلم والعمل طريقاً للنجاح والتميز.`,
    "معلومة": `هل تعلمين؟ إن ${topic} من الموضوعات التي تستحق التأمل والاهتمام.`,
    "خاتمة": `وفي ختام إذاعتنا عن ${topic}، نتمنى أن نكون قد قدمنا ما ينفعكن. شكراً لحسن استماعكن.`,
    "إذاعة متكاملة":
      `المقدمة:\nصباح الخير، نرحب بكن في إذاعتنا عن ${topic}.\n\n` +
      `كلمة الصباح:\nإن ${topic} من الموضوعات المهمة في حياتنا.\n\n` +
      `معلومة:\nتعرفي على أهمية ${topic} وطرق الاستفادة منه.\n\n` +
      `الخاتمة:\nشكراً لحسن استماعكن، ونتمنى لكن يوماً مليئاً بالإنجاز.`
  };

  return text[type];
}

// ==========================================
// الرسائل التشجيعية
// ==========================================

function generateMessage() {
  const type = $("#messageType").value;

  const messages = {
    "تشجيعية": [
      "أنتِ قادرة على تحقيق الكثير، فقط ابدئي.",
      "كل محاولة تقربك من النجاح.",
      "تميزك يبدأ من إيمانك بقدراتك."
    ],
    "عن الثقة بالنفس": [
      "ثقي بنفسك، فلديك قدرات تستحق أن تكتشفيها.",
      "اختلافك هو ما يجعل لك بصمتك الخاصة.",
      "لا تقارني بدايتك بنهاية الآخرين."
    ],
    "عن الاجتهاد": [
      "النجاح نتيجة خطوات صغيرة تتكرر كل يوم.",
      "اجتهادك اليوم هو فخرك غداً.",
      "لا تستسلمي، فالتعلم رحلة مستمرة."
    ],
    "عن التعاون": [
      "بالتعاون نصنع إنجازاً أكبر.",
      "يد واحدة قد تبدأ، والأيدي المتعاونة تكمل.",
      "كوني سبباً في ابتسامة زميلتك."
    ]
  };

  const list = messages[type];
  $("#toolResult").textContent =
    list[Math.floor(Math.random() * list.length)];
}

// ==========================================
// تمرين التنفس
// ==========================================

let breathingTimer = null;

function startBreathing() {
  clearInterval(breathingTimer);

  const steps = [
    "خذي شهيقاً هادئاً... 4",
    "استمري بالشهيق... 3",
    "استمري... 2",
    "استمري... 1",
    "أخرجي الزفير بهدوء... 6",
    "تابعي الزفير... 5",
    "تابعي... 4",
    "تابعي... 3",
    "تابعي... 2",
    "تابعي... 1",
    "أحسنتِ، خذي وقتك 🌿"
  ];

  let index = 0;
  const counter = $("#breathCounter");

  counter.textContent = steps[index];

  breathingTimer = setInterval(() => {
    index++;

    if (index >= steps.length) {
      clearInterval(breathingTimer);
      counter.textContent = "انتهى التمرين. يمكنك تكراره متى احتجتِ.";
      return;
    }

    counter.textContent = steps[index];
  }, 1000);
}

// ==========================================
// لوحة نقاط الفصول
// ==========================================

function renderLeaderboard() {
  const records = getRecords("points");
  const totals = {};

  records.forEach(record => {
    const name = record.title;
    totals[name] = (totals[name] || 0) + Number(record.points || 0);
  });

  const ranking = Object.entries(totals)
    .sort((a, b) => b[1] - a[1]);

  if (!ranking.length) return "لا توجد نقاط حتى الآن.";

  return ranking.map(([name, points], i) =>
    `${i + 1}. ${escapeHTML(name)} — ${points} نقطة`
  ).join("\n");
}

// ==========================================
// طباعة النتائج
// ==========================================

function printCurrentResult() {
  const body = $("#modalBody");
  const content = body.innerHTML;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    showToast("اسمحي بفتح نافذة الطباعة");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>${escapeHTML(currentToolName)}</title>
      <style>
        body {
          font-family: Tahoma, Arial;
          padding: 40px;
          color: #173B45;
          line-height: 2;
        }
        .certificate-border {
          border: 5px double #D7B978;
          padding: 45px;
          text-align: center;
          min-height: 400px;
        }
        h2 { color: #397F7A; }
        button { display: none; }
        .result-box { white-space: pre-wrap; }
        @media print { body { padding: 10px; } }
      </style>
    </head>
    <body>${content}</body>
    </html>
  `);

  printWindow.document.close();
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}

// ==========================================
// الملخص الشامل
// ==========================================

function showOverallSummary() {
  const allRecords = Object.entries(db)
    .filter(([key, value]) => Array.isArray(value));

  const total = allRecords.reduce((sum, [, records]) =>
    sum + records.length, 0);

  const summary = allRecords.map(([key, records]) =>
    `${modalTitles[key] || key}: ${records.length} سجل`
  );

  const output =
    `ملخص منصة عَون\n` +
    `تاريخ التقرير: ${new Date().toLocaleDateString("ar-SA")}\n\n` +
    `إجمالي السجلات: ${total}\n\n` +
    summary.join("\n");

  const result = $("#toolResult");

  if (result) {
    result.textContent = output;
  } else {
    $("#modalTitle").textContent = "الملخص الشامل";
    $("#modalCategory").textContent = "تقارير الأداء";
    $("#modalBody").innerHTML = `
      <div class="result-box">${escapeHTML(output)}</div>
      <button class="primary-btn" onclick="printCurrentResult()">طباعة الملخص</button>
    `;
    $("#modalBackdrop").classList.add("open");
    $("#modalBackdrop").setAttribute("aria-hidden", "false");
  }
}

$("#summaryBtn").addEventListener("click", showOverallSummary);

$("#printBtn").addEventListener("click", () => {
  window.print();
});

// ==========================================
// تحديث الإحصائيات
// ==========================================

function updateStats() {
  const total = Object.entries(db)
    .filter(([, value]) => Array.isArray(value))
    .reduce((sum, [, value]) => sum + value.length, 0);

  $("#savedCount").textContent = total;
  $("#ideaCount").textContent = getRecords("ideas").length;
  $("#lastSaved").textContent =
    total ? new Date().toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit"
    }) : "—";
}

// ==========================================
// بداية تشغيل المنصة
// ==========================================

function initializeApp() {
  renderTools();
  updateStats();

  $("#year").textContent = new Date().getFullYear();

  $("#todayLabel").textContent =
    new Date().toLocaleDateString("ar-SA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

  navigate("home");
}

initializeApp();
