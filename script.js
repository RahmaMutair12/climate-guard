
/* =====================================================
   MANAKH - CLIMATE GUARD
   REAL WEATHER + EXPERIMENTAL LAB
   النسخة الكاملة المعدلة
===================================================== */


/* =====================================================
   1. GLOBAL VARIABLES
===================================================== */

let readings = [];
let climateChart = null;

const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";


/* =====================================================
   2. EGYPTIAN CITIES
===================================================== */

const egyptianCities = [
  "شبراخيت",
  "دمنهور",
  "الإسكندرية",
  "القاهرة",
  "الجيزة",
  "طنطا",
  "كفر الشيخ",
  "المنصورة",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "مطروح",
  "الأقصر",
  "أسوان",
  "الغردقة"
];


/* =====================================================
   3. LOAD SAVED EXPERIMENTAL READINGS
===================================================== */

try {

  const savedData = localStorage.getItem("climateReadings");

  readings = savedData ? JSON.parse(savedData) : [];

  if (!Array.isArray(readings)) {
    readings = [];
  }

} catch (error) {

  readings = [];

}


function saveReadings() {

  try {

    localStorage.setItem(
      "climateReadings",
      JSON.stringify(readings)
    );

  } catch (error) {

    console.error("Save error:", error);

  }

}


/* =====================================================
   4. HELPER FUNCTIONS
===================================================== */

function getElement(id) {

  return document.getElementById(id);

}


function showMessage(id, message) {

  const element = getElement(id);

  if (element) {
    element.textContent = message;
  }

}


/* =====================================================
   5. REAL WEATHER SEARCH
===================================================== */

async function getWeather() {

  const cityInput = getElement("weatherCity");
  const status = getElement("weatherStatus");
  const result = getElement("weatherResult");

  if (!cityInput || !status || !result) return;

  const city = cityInput.value.trim();

  if (!city) {

    status.textContent = "من فضلك اكتبي اسم المدينة.";

    return;

  }

  status.textContent = "جاري البحث عن بيانات الطقس...";

  result.classList.add("hidden");

  try {

    const place = await getCityLocation(city);

    const data = await fetchWeather(place.latitude, place.longitude);

    displayWeather(place, data);

    status.textContent = "تم تحميل بيانات الطقس بنجاح.";

    result.classList.remove("hidden");

  } catch (error) {

    status.textContent =
      error.message || "حدث خطأ أثناء تحميل البيانات.";

  }

}


/* =====================================================
   6. GET CITY LOCATION
===================================================== */

async function getCityLocation(cityName) {

  const url =
    GEO_API +
    "?name=" + encodeURIComponent(cityName) +
    "&count=10&language=ar&format=json";

  const response = await fetch(url);

  if (!response.ok) {

    throw new Error("تعذر الوصول إلى خدمة تحديد المنطقة.");

  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {

    throw new Error("لم يتم العثور على المنطقة.");

  }

  const place =
    data.results.find(item => item.country_code === "EG") ||
    data.results[0];

  return place;

}


/* =====================================================
   7. FETCH WEATHER DATA
===================================================== */

async function fetchWeather(latitude, longitude) {

  const url =
    WEATHER_API +
    "?latitude=" + latitude +
    "&longitude=" + longitude +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m" +
    "&daily=temperature_2m_max,temperature_2m_min" +
    "&forecast_days=5" +
    "&timezone=auto";

  const response = await fetch(url);

  if (!response.ok) {

    throw new Error("تعذر تحميل بيانات الطقس.");

  }

  return await response.json();

}


/* =====================================================
   8. DISPLAY REAL WEATHER
===================================================== */

function displayWeather(place, data) {

  const current = data.current;

  const location = getElement("weatherLocation");
  const time = getElement("weatherTime");
  const temp = getElement("liveTemp");
  const humidity = getElement("liveHumidity");
  const wind = getElement("liveWind");
  const feels = getElement("liveFeels");

  if (location) {

    location.textContent =
      place.name + " - " + (place.country || "مصر");

  }

  if (time) {

    time.textContent =
      "آخر تحديث: " + current.time.replace("T", " ");

  }

  if (temp) {
    temp.textContent = current.temperature_2m + "°";
  }

  if (humidity) {
    humidity.textContent = current.relative_humidity_2m;
  }

  if (wind) {
    wind.textContent = current.wind_speed_10m;
  }

  if (feels) {
    feels.textContent = current.apparent_temperature + "°";
  }

  displayForecast(data.daily);

}


/* =====================================================
   9. FIVE DAY FORECAST
===================================================== */

function displayForecast(daily) {

  const forecast = getElement("forecastGrid");

  if (!forecast) return;

  forecast.replaceChildren();

  daily.time.forEach((date, index) => {

    const card = document.createElement("div");

    card.className = "forecast-card";

    const day = document.createElement("small");

    day.textContent = date;

    const icon = document.createElement("span");

    icon.textContent = "🌤️";

    const max = document.createElement("strong");

    max.textContent =
      daily.temperature_2m_max[index] + "°";

    const min = document.createElement("small");

    min.textContent =
      "الصغرى: " +
      daily.temperature_2m_min[index] + "°";

    card.append(day, icon, max, min);

    forecast.appendChild(card);

  });

}


/* =====================================================
   10. ADD EXPERIMENTAL READING
===================================================== */

function addReading() {

  const cityInput = getElement("city");
  const tempInput = getElement("temperature");
  const result = getElement("result");

  if (!cityInput || !tempInput || !result) return;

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


/* =====================================================
   11. CALCULATE STATISTICS
===================================================== */

function calculateStatistics() {

  const totalElement = getElement("totalReadings");

  const averageElement = getElement("averageTemp");

  const maxElement = getElement("maxTemp");

  const minElement = getElement("minTemp");

  if (totalElement) {

    totalElement.textContent = readings.length;

  }

  if (readings.length === 0) {

    if (averageElement) averageElement.textContent = "--";

    if (maxElement) maxElement.textContent = "--";

    if (minElement) minElement.textContent = "--";

    return;

  }

  const values = readings.map(
    item => item.temperature
  );

  const sum = values.reduce(
    (total, value) => total + value,
    0
  );

  const average = sum / readings.length;

  const max = Math.max(...values);

  const min = Math.min(...values);

  if (averageElement) {

    averageElement.textContent =
      average.toFixed(1) + "°";

  }

  if (maxElement) {

    maxElement.textContent = max + "°";

  }

  if (minElement) {

    minElement.textContent = min + "°";

  }

}


/* =====================================================
   12. DISPLAY EXPERIMENTAL RECORDS
===================================================== */

function showReadings() {

  const records = getElement("records");

  if (!records) return;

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


/* =====================================================
   13. DRAW CLIMATE CHART
===================================================== */

function drawChart() {

  const canvas = getElement("climateChart");

  if (!canvas) return;

  if (typeof Chart === "undefined") {

    console.warn("Chart.js is not loaded.");

    return;

  }

  if (climateChart) {

    climateChart.destroy();

    climateChart = null;

  }

  const labels = readings.map(
    item => item.city
  );

  const values = readings.map(
    item => item.temperature
  );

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


/* =====================================================
   14. GROUP EXPERIMENTAL DATA BY CITY
===================================================== */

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


/* =====================================================
   15. UPDATE EGYPTIAN CITY SELECT BOXES
===================================================== */

function updateCityOptions() {

  const first = getElement("cityOne");

  const second = getElement("cityTwo");

  if (!first || !second) return;

  const oldFirst = first.value;

  const oldSecond = second.value;

  [first, second].forEach(select => {

    select.replaceChildren();

    const option = document.createElement("option");

    option.value = "";

    option.textContent = "اختر المنطقة";

    select.appendChild(option);

    egyptianCities.forEach(city => {

      const cityOption = document.createElement("option");

      cityOption.value = city;

      cityOption.textContent = city;

      select.appendChild(cityOption);

    });

  });

  if (egyptianCities.includes(oldFirst)) {

    first.value = oldFirst;

  }

  if (egyptianCities.includes(oldSecond)) {

    second.value = oldSecond;

  }

}


/* =====================================================
   16. COMPARE REAL WEATHER DATA
===================================================== */

async function compareCities() {

  const firstName = getElement("cityOne")?.value;

  const secondName = getElement("cityTwo")?.value;

  const output = getElement("comparisonResult");

  if (!output) return;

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

  const loading = document.createElement("p");

  loading.textContent =
    "جاري تحميل بيانات الطقس الحقيقية للمنطقتين...";

  output.appendChild(loading);

  const button = getElement("compareButton");

  if (button) button.disabled = true;

  try {

    const [firstPlace, secondPlace] = await Promise.all([

      getCityLocation(firstName),

      getCityLocation(secondName)

    ]);

    const [firstData, secondData] = await Promise.all([

      fetchWeather(firstPlace.latitude, firstPlace.longitude),

      fetchWeather(secondPlace.latitude, secondPlace.longitude)

    ]);

    const first = calculateWeatherAverage(firstData);

    const second = calculateWeatherAverage(secondData);

    first.name = firstName;

    second.name = secondName;

    output.replaceChildren();

    const heading = document.createElement("h3");

    heading.textContent = "نتيجة تحليل ومقارنة المناطق";

    output.appendChild(heading);

    function createCompareCard(city) {

      const card = document.createElement("div");

      card.className = "compare-card";

      const name = document.createElement("h4");

      name.textContent = city.name;

      const average = document.createElement("p");

      average.textContent =
        "متوسط الحرارة خلال 5 أيام: " +
        city.average.toFixed(1) + "°C";

      const current = document.createElement("p");

      current.textContent =
        "درجة الحرارة الحالية: " +
        city.current + "°C";

      const humidity = document.createElement("p");

      humidity.textContent =
        "الرطوبة الحالية: " +
        city.humidity + "%";

      const wind = document.createElement("p");

      wind.textContent =
        "سرعة الرياح: " +
        city.wind + " كم/ساعة";

      card.append(
        name,
        average,
        current,
        humidity,
        wind
      );

      return card;

    }

    output.appendChild(createCompareCard(first));

    output.appendChild(createCompareCard(second));

    const difference = Math.abs(
      first.average - second.average
    );

    const warmer =
      first.average > second.average
        ? first.name
        : second.name;

    const summary = document.createElement("p");

    summary.textContent =
      "الفرق بين متوسطي الحرارة: " +
      difference.toFixed(1) +
      "°C. المنطقة ذات المتوسط الأعلى هي: " +
      warmer + ".";

    output.appendChild(summary);

    const note = document.createElement("small");

    note.textContent =
      "المصدر: Open-Meteo | متوسط حسابي لدرجات الحرارة اليومية خلال 5 أيام، محسوب من العظمى والصغرى.";

    output.appendChild(note);

  } catch (error) {

    output.replaceChildren();

    output.textContent =
      error.message ||
      "حدث خطأ أثناء المقارنة. حاولي مرة أخرى.";

  } finally {

    if (button) button.disabled = false;

  }

}


/* =====================================================
   17. CALCULATE FIVE DAY WEATHER AVERAGE
===================================================== */

function calculateWeatherAverage(data) {

  const daily = data.daily;

  const dailyAverages = daily.time.map((date, index) => {

    const max = daily.temperature_2m_max[index];

    const min = daily.temperature_2m_min[index];

    return (max + min) / 2;

  });

  const average =
    dailyAverages.reduce((sum, value) => sum + value, 0) /
    dailyAverages.length;

  return {

    average: average,

    current: data.current.temperature_2m,

    humidity: data.current.relative_humidity_2m,

    wind: data.current.wind_speed_10m

  };

}


/* =====================================================
   18. ENVIRONMENTAL ADVICE
===================================================== */

function updateAdvice() {

  const advice = getElement("adviceText");

  if (!advice) return;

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


/* =====================================================
   19. CLEAR EXPERIMENTAL DATA
===================================================== */

function clearReadings() {

  if (readings.length === 0) {

    showMessage(
      "result",
      "لا توجد بيانات لمسحها."
    );

    return;

  }

  if (!confirm("هل تريدين مسح جميع القراءات التجريبية؟")) {

    return;

  }

  readings = [];

  saveReadings();

  showMessage(
    "result",
    "تم مسح القراءات بنجاح."
  );

  const comparison = getElement("comparisonResult");

  if (comparison) {

    comparison.replaceChildren();

  }

  updateDashboard();

}


/* =====================================================
   20. UPDATE DASHBOARD
===================================================== */

function updateDashboard() {

  calculateStatistics();

  showReadings();

  drawChart();

  updateCityOptions();

  updateAdvice();

}


/* =====================================================
   21. CONNECT ALL BUTTONS
===================================================== */

function connectButtons() {

  const weatherButton = getElement("weatherSearch");

  const weatherInput = getElement("weatherCity");

  const addButton = getElement("addReading");

  const compareButton = getElement("compareButton");

  const clearButton = getElement("clearReadings");


  if (weatherButton) {

    weatherButton.addEventListener("click", getWeather);

  }


  if (weatherInput) {

    weatherInput.addEventListener("keydown", event => {

      if (event.key === "Enter") {

        getWeather();

      }

    });

  }


  if (addButton) {

    addButton.addEventListener("click", addReading);

  }


  if (compareButton) {

    compareButton.addEventListener("click", compareCities);

  }


  if (clearButton) {

    clearButton.addEventListener("click", clearReadings);

  }

}


/* =====================================================
   22. START APPLICATION
===================================================== */

function startManakh() {

  connectButtons();

  updateDashboard();

  console.log("MANAKH Climate Guard Started Successfully");

}


if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    startManakh
  );

} else {

  startManakh();

}
/* =====================================
   MANAKH - ACTIVE NAVIGATION
   تغيير الزر النشط عند الضغط عليه
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const navLinks = document.querySelectorAll(".header .navbar a");

    navLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            // إزالة التحديد من كل الروابط
            navLinks.forEach(function (item) {
                item.classList.remove("active");
                item.removeAttribute("aria-current");
            });

            // تحديد الرابط الذي تم الضغط عليه
            this.classList.add("active");
            this.setAttribute("aria-current", "page");

        });

    });

});
