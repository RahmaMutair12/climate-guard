/* =====================================
   MANAKH - CLIMATE GUARD
   Real Weather + Experimental Lab
===================================== */

let readings = [];
let climateChart = null;

// =====================================
// 1. LOAD SAVED EXPERIMENTAL READINGS
// =====================================

try {
  readings = JSON.parse(
    localStorage.getItem("climateReadings")
  ) || [];

  if (!Array.isArray(readings)) readings = [];

} catch (error) {
  readings = [];
}

function saveReadings() {
  localStorage.setItem(
    "climateReadings",
    JSON.stringify(readings)
  );
}


// =====================================
// 2. REAL WEATHER DATA
// =====================================

async function getWeather() {

  const cityInput = document.getElementById("weatherCity");
  const status = document.getElementById("weatherStatus");
  const result = document.getElementById("weatherResult");

  const city = cityInput.value.trim();

  if (!city) {
    status.textContent = "من فضلك اكتبي اسم المدينة.";
    return;
  }

  status.textContent = "جاري البحث عن بيانات المنطقة...";
  result.classList.add("hidden");

  try {

    // Search for city coordinates

    const geoURL =
      "https://geocoding-api.open-meteo.com/v1/search" +
      "?name=" + encodeURIComponent(city) +
      "&count=1&language=ar&format=json";

    const geoResponse = await fetch(geoURL);

    if (!geoResponse.ok) {
      throw new Error("تعذر الوصول إلى خدمة تحديد المنطقة.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("لم يتم العثور على المنطقة.");
    }

    const place = geoData.results[0];

    // Get weather data

    const weatherURL =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min" +
      "&forecast_days=5" +
      "&timezone=auto";

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      throw new Error("تعذر تحميل بيانات الطقس.");
    }

    const data = await weatherResponse.json();

    displayWeather(place, data);

    status.textContent = "تم تحميل البيانات بنجاح.";

    result.classList.remove("hidden");

  } catch (error) {

    status.textContent =
      error.message ||
      "حدث خطأ أثناء تحميل البيانات. حاولي مرة أخرى.";

  }
}


// =====================================
// 3. DISPLAY REAL WEATHER
// =====================================

function displayWeather(place, data) {

  const current = data.current;

  document.getElementById("weatherLocation").textContent =
    place.name + " - " + (place.country || " ");

  document.getElementById("weatherTime").textContent =
    "آخر تحديث: " + current.time.replace("T", " ");

  document.getElementById("liveTemp").textContent =
    current.temperature_2m + "°";

  document.getElementById("liveHumidity").textContent =
    current.relative_humidity_2m;

  document.getElementById("liveWind").textContent =
    current.wind_speed_10m;

  document.getElementById("liveFeels").textContent =
    current.apparent_temperature + "°";

  // Five-day forecast

  const forecast = document.getElementById("forecastGrid");

  forecast.replaceChildren();

  data.daily.time.forEach((date, index) => {

    const card = document.createElement("div");

    card.className = "forecast-card";

    const day = document.createElement("small");
    day.textContent = date;

    const icon = document.createElement("span");
    icon.textContent = "🌤️";

    const max = document.createElement("strong");
    max.textContent =
      data.daily.temperature_2m_max[index] + "°";

    const min = document.createElement("small");
    min.textContent =
      "الصغرى: " +
      data.daily.temperature_2m_min[index] + "°";

    card.append(day, icon, max, min);

    forecast.appendChild(card);

  });

}


// =====================================
// 4. ADD EXPERIMENTAL READING
// =====================================

function addReading() {

  const cityInput = document.getElementById("city");
  const tempInput = document.getElementById("temperature");
  const result = document.getElementById("result");

  const city = cityInput.value.trim();
  const temperature = Number(tempInput.value);

  if (!city || tempInput.value.trim() === "") {

    result.textContent =
      "من فضلك أدخلي اسم المنطقة ودرجة الحرارة.";

    return;
  }

  if (
    !Number.isFinite(temperature) ||
    temperature < -90 ||
    temperature > 65
  ) {

    result.textContent =
      "درجة الحرارة المدخلة غير صحيحة.";

    return;
  }

  readings.push({

    id: Date.now(),

    city: city,

    temperature: temperature,

    date: new Date().toLocaleString("ar-EG")

  });

  saveReadings();

  cityInput.value = "";
  tempInput.value = "";

  result.textContent =
    "تم تسجيل القراءة التجريبية بنجاح.";

  updateDashboard();

}


// =====================================
// 5. CALCULATE STATISTICS
// =====================================

function calculateStatistics() {

  const total = readings.length;

  document.getElementById("totalReadings").textContent =
    total;

  if (total === 0) {

    document.getElementById("averageTemp").textContent = "--";
    document.getElementById("maxTemp").textContent = "--";
    document.getElementById("minTemp").textContent = "--";

    return;

  }

  const values = readings.map(
    item => item.temperature
  );

  const sum = values.reduce(
    (total, value) => total + value,
    0
  );

  const average = sum / total;

  const max = Math.max(...values);
  const min = Math.min(...values);

  document.getElementById("averageTemp").textContent =
    average.toFixed(1) + "°";

  document.getElementById("maxTemp").textContent =
    max + "°";

  document.getElementById("minTemp").textContent =
    min + "°";

}


// =====================================
// 6. DISPLAY EXPERIMENTAL RECORDS
// =====================================

function showReadings() {

  const records = document.getElementById("records");

  records.replaceChildren();

  if (readings.length === 0) {

    records.textContent =
      "لا توجد قراءات مسجلة حتى الآن.";

    return;
  }

  readings.slice().reverse().forEach(item => {

    const record = document.createElement("div");

    record.className = "record";

    const info = document.createElement("span");

    info.textContent =
      item.city + " — " + item.date;

    const temperature = document.createElement("strong");

    temperature.textContent =
      item.temperature + "°C";

    record.append(info, temperature);

    records.appendChild(record);

  });

}


// =====================================
// 7. DRAW CHART
// =====================================

function drawChart() {

  const canvas = document.getElementById("climateChart");

  const labels = readings.map(
    item => item.city
  );

  const values = readings.map(
    item => item.temperature
  );

  if (climateChart) {
    climateChart.destroy();
  }

  climateChart = new Chart(canvas, {

    type: "line",

    data: {

      labels: labels,

      datasets: [{

        label: "درجة الحرارة °C",

        data: values,

        borderColor: "#91ed35",

        backgroundColor: "rgba(145,237,53,0.15)",

        borderWidth: 3,

        fill: true,

        tension: 0.4,

        pointRadius: 5,

        pointBackgroundColor: "#b4f36b"

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      plugins: {

        legend: {

          labels: {

            color: "#ffffff"

          }

        }

      },

      scales: {

        x: {

          ticks: {
            color: "#c0c9c1"
          },

          grid: {
            color: "#26392a"
          }

        },

        y: {

          ticks: {
            color: "#c0c9c1"
          },

          grid: {
            color: "#26392a"
          },

          title: {

            display: true,

            text: "درجة الحرارة °C",

            color: "#91ed35"

          }

        }

      }

    }

  });

}


// =====================================
// 8. GROUP DATA BY CITY
// =====================================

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


// =====================================
// 9. UPDATE CITY SELECT BOXES
// =====================================

function updateCityOptions() {

  const first = document.getElementById("cityOne");

  const second = document.getElementById("cityTwo");

  const oldFirst = first.value;

  const oldSecond = second.value;

  [first, second].forEach(select => {

    select.replaceChildren();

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

  first.value = oldFirst;
  second.value = oldSecond;

}


// =====================================
// 10. COMPARE TWO CITIES
// =====================================

function compareCities() {

  const firstName = document.getElementById("cityOne").value;

  const secondName = document.getElementById("cityTwo").value;

  const output = document.getElementById("comparisonResult");

  output.replaceChildren();

  if (!firstName || !secondName) {

    output.textContent =
      "اختاري منطقتين لإجراء المقارنة.";

    return;

  }

  if (firstName === secondName) {

    output.textContent =
      "اختاري منطقتين مختلفتين.";

    return;

  }

  const averages = getCityAverages();

  const first = averages.find(
    item => item.name === firstName
  );

  const second = averages.find(
    item => item.name === secondName
  );

  if (!first || !second) return;

  const difference = Math.abs(
    first.average - second.average
  );

  const warmer =
    first.average > second.average
      ? first.name
      : second.name;

  const heading = document.createElement("h3");

  heading.textContent = "نتيجة التحليل";

  output.appendChild(heading);

  [first, second].forEach(city => {

    const card = document.createElement("div");

    card.className = "compare-card";

    card.textContent =
      city.name +
      " — متوسط الحرارة: " +
      city.average.toFixed(1) +
      "°C — عدد القراءات: " +
      city.count;

    output.appendChild(card);

  });

  const summary = document.createElement("p");

  summary.innerHTML =
    "الفرق بين المتوسطين: <strong>" +
    difference.toFixed(1) +
    "°C</strong><br>" +
    "المنطقة ذات المتوسط الأعلى: <strong>" +
    warmer +
    "</strong>";

  output.appendChild(summary);

}


// =====================================
// 11. ENVIRONMENTAL ADVICE
// =====================================

function updateAdvice() {

  const advice = document.getElementById("adviceText");

  if (readings.length === 0) {

    advice.textContent =
      "سجلي قراءات تجريبية لعرض توصيات مبنية على نتائجك.";

    return;

  }

  const latest = readings[readings.length - 1];

  if (latest.temperature >= 35) {

    advice.textContent =
      "آخر قراءة في " + latest.city +
      " بلغت " + latest.temperature +
      "°C. يمكن دعم التكيف مع الحرارة من خلال زيادة الظل " +
      "والمساحات الخضراء وترشيد الطاقة والمياه.";

  } else if (latest.temperature >= 25) {

    advice.textContent =
      "آخر قراءة في " + latest.city +
      " بلغت " + latest.temperature +
      "°C. استمري في متابعة القراءات، " +
      "مع الاهتمام بزراعة الأشجار وترشيد استهلاك الكهرباء.";

  } else {

    advice.textContent =
      "آخر قراءة في " + latest.city +
      " بلغت " + latest.temperature +
      "°C. استمري في تسجيل البيانات ومقارنتها " +
      "لفهم تغير درجات الحرارة.";

  }

}


// =====================================
// 12. CLEAR EXPERIMENTAL DATA
// =====================================

function clearReadings() {

  if (readings.length === 0) {

    document.getElementById("result").textContent =
      "لا توجد بيانات لمسحها.";

    return;

  }

  if (!confirm("هل تريدين مسح جميع القراءات التجريبية؟")) {
    return;
  }

  readings = [];

  saveReadings();

  document.getElementById("result").textContent =
    "تم مسح القراءات بنجاح.";

  document.getElementById("comparisonResult").replaceChildren();

  updateDashboard();

}


// =====================================
// 13. UPDATE ALL DASHBOARD ELEMENTS
// =====================================

function updateDashboard() {

  calculateStatistics();

  showReadings();

  drawChart();

  updateCityOptions();

  updateAdvice();

}


// =====================================
// 14. CONNECT BUTTONS
// =====================================

document.getElementById("weatherSearch")
  .addEventListener("click", getWeather);

document.getElementById("weatherCity")
  .addEventListener("keydown", event => {

    if (event.key === "Enter") {
      getWeather();
    }

  });

document.getElementById("addReading")
  .addEventListener("click", addReading);

document.getElementById("compareButton")
  .addEventListener("click", compareCities);

document.getElementById("clearReadings")
  .addEventListener("click", clearReadings);


// =====================================
// 15. START
// =====================================

updateDashboard();
