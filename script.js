
let readings = [];

try {
  readings = JSON.parse(
    localStorage.getItem("climateReadings")
  ) || [];
} catch (error) {
  readings = [];
}

function addReading() {
  const city = document.getElementById("city").value.trim();
  const input = document.getElementById("temperature");
  const temperature = Number(input.value);
  const result = document.getElementById("result");

  if (!city || input.value === "") {
    result.textContent =
      "من فضلك أدخل اسم المنطقة ودرجة الحرارة.";
    return;
  }

  if (!Number.isFinite(temperature) ||
      temperature < -90 || temperature > 65) {
    result.textContent =
      "تحقق من قيمة درجة الحرارة المدخلة.";
    return;
  }

  readings.push({
    city: city,
    temperature: temperature,
    date: new Date().toLocaleDateString("ar-EG")
  });

  localStorage.setItem(
    "climateReadings",
    JSON.stringify(readings)
  );

  document.getElementById("city").value = "";
  input.value = "";

  result.textContent = "تمت إضافة القراءة بنجاح!";

  showReadings();
  drawChart();
}

function showReadings() {
  const records = document.getElementById("records");

  if (readings.length === 0) {
    records.textContent =
      "لا توجد قراءات مسجلة حتى الآن.";
    return;
  }

  records.replaceChildren();

  const title = document.createElement("h3");
  title.textContent = "القراءات المسجلة";
  records.appendChild(title);

  readings.forEach((item, index) => {
    const record = document.createElement("div");
    record.className = "record";
    record.textContent =
      `${index + 1}. ${item.city} — ` +
      `${item.temperature}°C (${item.date})`;

    records.appendChild(record);
  });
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
    ctx.fillText(
      "أضف قراءات لعرض الرسم البياني",
      400, 120
    );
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

    const y = 205 -
      ((item.temperature - min) / range) * 165;

    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  values.forEach((item, index) => {
    const x = values.length === 1
      ? 400
      : 55 + index * (700 / (values.length - 1));

    const y = 205 -
      ((item.temperature - min) / range) * 165;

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
