
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>مناخك | Climate Guard</title>

<style>
:root {
  --black: #101416;
  --dark: #171e21;
  --gray: #64727a;
  --light: #f1f4f2;
  --green: #8bcf42;
  --green2: #b4f36b;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: Tahoma, Arial, sans-serif;
}

body {
  background: var(--black);
  color: white;
  line-height: 1.8;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 7%;
  background: #151b1e;
  border-bottom: 1px solid #303b40;
  position: sticky;
  top: 0;
  z-index: 10;
}

.logo {
  font-size: 23px;
  font-weight: bold;
  color: var(--green);
}

nav a {
  color: white;
  text-decoration: none;
  margin: 0 10px;
  font-size: 14px;
}

nav a:hover {
  color: var(--green);
}

.hero {
  min-height: 460px;
  padding: 75px 8%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  background:
    radial-gradient(circle at 80% 40%, #33532b 0%, transparent 32%),
    linear-gradient(120deg, #101719, #1c292b);
}

.hero-content {
  max-width: 600px;
}

.hero h1 {
  font-size: clamp(40px, 7vw, 68px);
  color: var(--green);
  line-height: 1.3;
}

.hero h2 {
  font-size: 25px;
  margin-bottom: 15px;
}

.hero p {
  color: #c5ceca;
  margin-bottom: 25px;
  font-size: 17px;
}

.hero-art {
  font-size: clamp(100px, 20vw, 190px);
  filter: drop-shadow(0 0 25px #8bcf4260);
  text-align: center;
}

.btn {
  display: inline-block;
  background: var(--green);
  color: #101416;
  padding: 11px 24px;
  border: none;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  text-decoration: none;
}

.btn:hover {
  background: var(--green2);
  transform: translateY(-2px);
}

section {
  padding: 55px 7%;
}

.section-title {
  text-align: center;
  font-size: 30px;
  margin-bottom: 30px;
}

.section-title span {
  color: var(--green);
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 18px;
}

.card {
  background: var(--dark);
  border: 1px solid #354146;
  border-radius: 17px;
  padding: 24px;
  text-align: center;
  transition: .3s;
}

.card:hover {
  border-color: var(--green);
  transform: translateY(-5px);
}

.card .emoji {
  font-size: 38px;
}

.card h3 {
  color: var(--green);
  margin: 8px 0;
}

.card p {
  color: #bdc7c2;
  font-size: 14px;
}

.about {
  background: #171e21;
  text-align: center;
}

.about p {
  max-width: 800px;
  margin: auto;
  color: #c4ceca;
  font-size: 17px;
}

.data-area {
  background: #101719;
}

.data-box {
  max-width: 700px;
  margin: auto;
  background: var(--dark);
  padding: 25px;
  border-radius: 18px;
  border: 1px solid #39464b;
}

.data-box label {
  display: block;
  margin: 12px 0 5px;
  color: var(--green2);
}

.data-box input {
  width: 100%;
  padding: 12px;
  border-radius: 9px;
  border: 1px solid #59676d;
  background: #101719;
  color: white;
  font-size: 16px;
}

.data-box button {
  margin-top: 18px;
  width: 100%;
}

#result {
  margin-top: 18px;
  color: var(--green2);
  text-align: center;
}

.records {
  margin-top: 20px;
  color: #d5ddd8;
}

.record {
  padding: 10px;
  border-bottom: 1px solid #354146;
}

.chart-wrap {
  max-width: 800px;
  margin: 30px auto 0;
  padding: 20px;
  background: var(--dark);
  border-radius: 15px;
}

canvas {
  width: 100%;
  height: 220px;
}

.tips {
  background: #171e21;
}

.tip {
  background: #20292c;
  border-right: 4px solid var(--green);
  padding: 17px;
  border-radius: 10px;
  margin-bottom: 13px;
}

footer {
  text-align: center;
  padding: 25px;
  background: #0b1012;
  color: #aebbb4;
}

footer span {
  color: var(--green);
}

@media(max-width:650px) {
  header {
    flex-direction: column;
    gap: 10px;
  }

  nav a {
    margin: 0 5px;
    font-size: 12px;
  }

  .hero {
    flex-direction: column;
    text-align: center;
    padding: 55px 7%;
  }

  .hero-art {
    font-size: 115px;
  }
}
</style>
</head>

<body>

<header>
  <div class="logo">🌍 مناخك</div>
  <nav>
    <a href="#home">الرئيسية</a>
    <a href="#data">البيانات</a>
    <a href="#solutions">الحلول</a>
    <a href="#about">عن المشروع</a>
  </nav>
</header>

<main>

<section class="hero" id="home">
  <div class="hero-content">
    <h1>مناخك</h1>
    <h2>Climate Guard</h2>
    <p>
      التكنولوجيا من أجل كوكب أفضل.
      اكتشف التغيرات المناخية، وتابع البيانات،
      وتعرّف على حلول تساعد في حماية بيئتنا.
    </p>
    <a class="btn" href="#data">اكتشف المزيد ←</a>
  </div>

  <div class="hero-art">🌍🌱</div>
</section>

<section id="features">
  <h2 class="section-title">استكشف <span>منصتنا</span></h2>

  <div class="cards">
    <div class="card">
      <div class="emoji">🌡️</div>
      <h3>درجات الحرارة</h3>
      <p>سجل درجات الحرارة وتابع تغيرها عبر القراءات.</p>
    </div>

    <div class="card">
      <div class="emoji">🌤️</div>
      <h3>حالة الطقس</h3>
      <p>تعرف على أهمية متابعة الأحوال الجوية.</p>
    </div>

    <div class="card">
      <div class="emoji">📊</div>
      <h3>تحليل البيانات</h3>
      <p>اعرض القراءات في صورة رسم بياني واضح.</p>
    </div>

    <div class="card">
      <div class="emoji">🍃</div>
      <h3>الحلول البيئية</h3>
      <p>اكتشف أفكارًا تساعد على تقليل التأثير البيئي.</p>
    </div>
  </div>
</section>

<section class="data-area" id="data">
  <h2 class="section-title">مركز <span>البيانات المناخية</span></h2>

  <div class="data-box">
    <h3>أضف قراءة مناخية جديدة</h3>
    <p style="color:#bdc7c2">
      أدخل قراءة درجة الحرارة لمتابعتها داخل المنصة.
    </p>

    <label for="city">اسم المنطقة</label>
    <input id="city" type="text" placeholder="مثال: دمنهور">

    <label for="temperature">درجة الحرارة (°C)</label>
    <input id="temperature" type="number" step="0.1"
      placeholder="مثال: 28">

    <button class="btn" onclick="addReading()">إضافة القراءة</button>

    <div id="result"></div>
    <div class="records" id="records"></div>
  </div>

  <div class="chart-wrap">
    <h3 style="color:#8bcf42;text-align:center">
      رسم توضيحي للقراءات المسجلة
    </h3>
    <canvas id="climateChart" width="800" height="240"></canvas>
    <p style="color:#aebbb4;font-size:12px;text-align:center">
      الرسم يعرض القراءات التي تضيفها بنفسك، وليس بيانات طقس مباشرة.
    </p>
  </div>
</section>

<section class="tips" id="solutions">
  <h2 class="section-title">حلول لمستقبل <span>أفضل</span></h2>

  <div class="cards">
    <div class="card">
      <div class="emoji">🌳</div>
      <h3>زراعة الأشجار</h3>
      <p>زيادة المساحات الخضراء والمساعدة في تحسين البيئة.</p>
    </div>

    <div class="card">
      <div class="emoji">☀️</div>
      <h3>الطاقة النظيفة</h3>
      <p>دعم استخدام مصادر الطاقة المتجددة مثل الشمس والرياح.</p>
    </div>

    <div class="card">
      <div class="emoji">💧</div>
      <h3>ترشيد المياه</h3>
      <p>الحفاظ على المياه وتجنب الإسراف في استخدامها.</p>
    </div>

    <div class="card">
      <div class="emoji">♻️</div>
      <h3>إعادة التدوير</h3>
      <p>تقليل المخلفات وإعادة استخدام المواد القابلة للتدوير.</p>
    </div>
  </div>
</section>

<section class="about" id="about">
  <h2 class="section-title">عن <span>مشروعنا</span></h2>
  <p>
    مناخك منصة تعليمية تكنولوجية تهدف إلى توظيف البرمجة
    في فهم التغير المناخي. تتيح المنصة تسجيل قراءات درجات
    الحرارة وعرضها وتحليلها بصريًا، إلى جانب تقديم حلول
    بيئية تساعد على بناء مستقبل أكثر استدامة.
  </p>
</section>

</main>

<footer>
  <p>🌍 <span>Climate Guard</span> | مناخك</p>
  <p>معًا نحو مستقبل أكثر استدامة</p>
</footer>

<script>
let readings = [];

try {
  readings = JSON.parse(localStorage.getItem("climateReadings")) || [];
} catch (error) {
  readings = [];
}

function addReading() {
  const city = document.getElementById("city").value.trim();
  const temperature = Number(
    document.getElementById("temperature").value
  );
  const result = document.getElementById("result");

  if (!city || document.getElementById("temperature").value === "") {
    result.textContent = "من فضلك أدخل اسم المنطقة ودرجة الحرارة.";
    return;
  }

  if (!Number.isFinite(temperature) || temperature < -90 || temperature > 65) {
    result.textContent = "تحقق من قيمة درجة الحرارة المدخلة.";
    return;
  }

  readings.push({
    city: city,
    temperature: temperature,
    date: new Date().toLocaleDateString("ar-EG")
  });

  localStorage.setItem("climateReadings", JSON.stringify(readings));

  document.getElementById("city").value = "";
  document.getElementById("temperature").value = "";

  result.textContent = "تمت إضافة القراءة بنجاح!";
  showReadings();
  drawChart();
}

function showReadings() {
  const records = document.getElementById("records");

  if (readings.length === 0) {
    records.innerHTML = "لا توجد قراءات مسجلة حتى الآن.";
    return;
  }

  records.innerHTML = "<h3>القراءات المسجلة</h3>" +
    readings.map((item, index) => `
      <div class="record">
        ${index + 1}. ${item.city} —
        ${item.temperature}°C
        <small>(${item.date})</small>
      </div>
    `).join("");
}

function drawChart() {
  const canvas = document.getElementById("climateChart");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const values = readings.slice(-10);
  if (values.length === 0) {
    ctx.fillStyle = "#bdc7c2";
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("أضف قراءات لعرض الرسم البياني", 400, 120);
    return;
  }

  const min = Math.min(0, ...values.map(v => v.temperature));
  const max = Math.max(40, ...values.map(v => v.temperature));
  const range = max - min || 1;

  ctx.strokeStyle = "#46545a";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = 25 + i * 45;
    ctx.beginPath();
    ctx.moveTo(45, y);
    ctx.lineTo(770, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8bcf42";
  ctx.lineWidth = 4;
  ctx.beginPath();

  values.forEach((item, index) => {
    const x = values.length === 1
      ? 400
      : 55 + index * (700 / (values.length - 1));

    const y = 205 - ((item.temperature - min) / range) * 165;

    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  values.forEach((item, index) => {
    const x = values.length === 1
      ? 400
      : 55 + index * (700 / (values.length - 1));

    const y = 205 - ((item.temperature - min) / range) * 165;

    ctx.fillStyle = "#b4f36b";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(item.temperature + "°", x, y - 13);
  });
}

showReadings();
drawChart();
</script>

</body>
</html>
