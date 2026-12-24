let readings = [];

try {
  readings = JSON.parse(localStorage.getItem("climateReadings")) || [];
  if (!Array.isArray(readings)) readings = [];
} catch (error) {
  readings = [];
}

function saveReadings() {
  try {
    localStorage.setItem("climateReadings", JSON.stringify(readings));
  } catch (error) {
    document.getElementById("result").textContent =
      "تعذر حفظ البيانات على هذا الجهاز.";
  }
}

function addReading() {
  const cityInput = document.getElementById("city");
  const tempInput = document.getElementById("temperature");
  const result = document.getElementById("result");

  const city = cityInput.value.trim();
  const temperature = Number(tempInput.value);

  if (!city || tempInput.value.trim() === "") {
    result.textContent = "من فضلك أدخل اسم المنطقة ودرجة الحرارة.";
    return;
  }

  if (!Number.isFinite(temperature) ||
      temperature < -90 || temperature > 65) {
    result.textContent = "من فضلك أدخل درجة حرارة صحيحة.";
    return;
  }

  readings.push({
    city: city,
    temperature: temperature,
    date: new Date().toLocaleDateString("ar-EG")
  });

  saveReadings();

  cityInput.value = "";
  tempInput.value = "";

  result.textContent = "تم تسجيل القراءة بنجاح.";

  updateDashboard();
}

function showReadings() {
  const records = document.getElementById("records");
  records.replaceChildren();

  if (readings.length === 0) {
    records.textContent = "لا توجد قراءات مسجلة حتى الآن.";
    return;
  }

  const title = document.createElement("h3");
  title.textContent = "القراءات المسجلة";
  records.appendChild(title);

  readings.slice().reverse().forEach((item, index) => {
    const record = document.createElement("div");
    record.className = "record";

    record.textContent =
      `${readings.length - index}. ${item.city} — ` +
      `${item.temperature}°C — ${item.date}`;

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
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("أضف قراءات لعرض الرسم البياني", 400, 155);
    return;
  }

  const temperatures = values.map(item => item.temperature);
  let min = Math.min(...temperatures);
  let max = Math.max(...temperatures);

  if (min === max) {
    min -= 5;
    max += 5;
  }

  const padding = 45;
  const chartWidth = canvas.width - padding * 2;
  const chartHeight = canvas.height - padding * 2;
  const range = max - min;

  ctx.font = "13px Arial";
  ctx.textAlign = "right";
  ctx.fillStyle = "#bdc7c2";
  ctx.strokeStyle = "#46545a";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = padding + (chartHeight / 4) * i;

    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(canvas.width - padding, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8bcf42";
  ctx.lineWidth = 4;
  ctx.beginPath();

  values.forEach((item, index) => {
    const x = values.length === 1
      ? canvas.width / 2
      : padding + index * (chartWidth / (values.length - 1));

    const y = canvas.height - padding -
      ((item.temperature - min) / range) * chartHeight;

    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();

  values.forEach((item, index) => {
    const x = values.length === 1
      ? canvas.width / 2
      : padding + index * (chartWidth / (values.length - 1));

    const y = canvas.height - padding -
      ((item.temperature - min) / range) * chartHeight;

    ctx.fillStyle = "#b4f36b";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(item.temperature + "°", x, y - 13);
  });
}

function getCityAverages() {
  const groups = {};

  readings.forEach(item => {
    const key = item.city.trim().toLowerCase();

    if (!groups[key]) {
      groups[key] = {
        name: item.city.trim(),
        total: 0,
        count: 0
      };
    }

    groups[key].total += item.temperature;
    groups[key].count++;
  });

  return Object.values(groups).map(group => ({
    name: group.name,
    average: group.total / group.count,
    count: group.count
  }));
}

function updateCityOptions() {
  const first = document.getElementById("cityOne");
  const second = document.getElementById("cityTwo");

  const oldFirst = first.value;
  const oldSecond = second.value;

  first.replaceChildren();
  second.replaceChildren();

  [first, second].forEach(select => {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "اختر المنطقة";
    select.appendChild(option);
  });

  getCityAverages().forEach(city => {
    [first, second].forEach(select => {
      const option = document.createElement("option");
      option.value = city.name;
      option.textContent = city.name;
      select.appendChild(option);
    });
  });

  if ([...first.options].some(option => option.value === oldFirst)) {
    first.value = oldFirst;
  }

  if ([...second.options].some(option => option.value === oldSecond)) {
    second.value = oldSecond;
  }
}

function compareCities() {
  const firstName = document.getElementById("cityOne").value;
  const secondName = document.getElementById("cityTwo").value;
  const output = document.getElementById("comparisonResult");

  if (!firstName || !secondName) {
    output.textContent = "اختَر منطقتين لإجراء المقارنة.";
    return;
  }

  if (firstName === secondName) {
    output.textContent = "اختَر منطقتين مختلفتين.";
    return;
  }

  const averages = getCityAverages();

  const first = averages.find(
    city => city.name === firstName
  );

  const second = averages.find(
    city => city.name === secondName
  );

  if (!first || !second) {
    output.textContent = "لا توجد بيانات كافية للمقارنة.";
    return;
  }

  const difference = Math.abs(first.average - second.average);
  let warmer = "";

  if (first.average > second.average) {
    warmer = first.name;
  } else {
    warmer = second.name;
  }

  output.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "نتيجة المقارنة";
  output.appendChild(heading);

  const firstCard = document.createElement("div");
  firstCard.className = "compare-card";
  firstCard.textContent =
    `${first.name}: متوسط ${first.average.toFixed(1)}°C ` +
    `من ${first.count} قراءة.`;
  output.appendChild(firstCard);

  const secondCard = document.createElement("div");
  secondCard.className = "compare-card";
  secondCard.textContent =
    `${second.name}: متوسط ${second.average.toFixed(1)}°C ` +
    `من ${second.count} قراءة.`;
  output.appendChild(secondCard);

  const summary = document.createElement("p");
  summary.textContent =
    `الفرق بين المتوسطين ${difference.toFixed(1)}°C. ` +
    `المنطقة ذات المتوسط الأعلى في القراءات المسجلة هي ${warmer}.`;

  output.appendChild(summary);
}

function updateAdvice() {
  const advice = document.getElementById("adviceText");

  if (readings.length === 0) {
    advice.textContent =
      "أضف قراءة لدرجة الحرارة لتحصل على اقتراح مناسب بناءً على بياناتك.";
    return;
  }

  const latest = readings[readings.length - 1];

  if (latest.temperature >= 35) {
    advice.textContent =
      `آخر قراءة مسجلة في ${latest.city} مرتفعة نسبيًا ` +
      `(${latest.temperature}°C). من الحلول المقترحة زيادة المساحات الخضراء ` +
      "وترشيد استهلاك الطاقة والمياه.";
  } else if (latest.temperature >= 25) {
    advice.textContent =
      `آخر قراءة مسجلة في ${latest.city} هي ${latest.temperature}°C. ` +
      "يمكن دعم الاستدامة من خلال زراعة الأشجار وترشيد استهلاك الكهرباء.";
  } else {
    advice.textContent =
      `آخر قراءة مسجلة في ${latest.city} هي ${latest.temperature}°C. ` +
      "استمر في تسجيل القراءات لمتابعة التغيرات، مع المحافظة على المياه والطاقة.";
  }
}

function clearReadings() {
  if (readings.length === 0) {
    document.getElementById("result").textContent =
      "لا توجد قراءات لمسحها.";
    return;
  }

  const confirmed = confirm("هل تريد مسح جميع القراءات المسجلة؟");

  if (!confirmed) return;

  readings = [];
  saveReadings();

  document.getElementById("result").textContent =
    "تم مسح القراءات.";

  document.getElementById("comparisonResult").textContent = "";

  updateDashboard();
}

function printReport() {
  if (readings.length === 0) {
    alert("أضف قراءة واحدة على الأقل قبل إنشاء التقرير.");
    return;
  }

  window.print();
}

function updateDashboard() {
  showReadings();
  drawChart();
  updateCityOptions();
  updateAdvice();
}

updateDashboard();
