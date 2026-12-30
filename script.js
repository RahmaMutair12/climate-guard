// WMO weather interpretation codes (Open-Meteo)
function climateCondition(code) {
    if (Number(code) === 0 && code !== null && code !== undefined) return {icon:"☀️",label:"صافي ومشمس"};
    if ([1,2].includes(code)) return {icon:"🌤️",label:"غائم جزئيًا"};
    if (code === 3) return {icon:"☁️",label:"غائم"};
    if ([45,48].includes(code)) return {icon:"🌫️",label:"ضباب"};
    if ([51,53,55,56,57].includes(code)) return {icon:"🌦️",label:"رذاذ"};
    if ([61,63,65,66,67,80,81,82].includes(code)) return {icon:"🌧️",label:"ممطر"};
    if ([71,73,75,77,85,86].includes(code)) return {icon:"🌨️",label:"ثلوج"};
    if ([95,96,99].includes(code)) return {icon:"⛈️",label:"عواصف رعدية"};
    return {icon:"🌍",label:"حالة غير متاحة"};
}
const $ = id => document.getElementById(id);

// =========================
// المناطق والمدن المصرية
// =========================

const cities = [
    ["شبراخيت", 31.026, 30.681],
    ["دمنهور", 31.034, 30.469],
    ["القاهرة", 30.044, 31.236],
    ["الإسكندرية", 31.200, 29.918],
    ["الجيزة", 30.013, 31.208],
    ["كفر الدوار", 31.130, 30.130],
    ["إيتاي البارود", 30.898, 30.653],
    ["المحمودية", 31.177, 30.513],
    ["رشيد", 31.400, 30.416],
    ["إدكو", 31.300, 30.300],
    ["الدلنجات", 30.866, 30.466],
    ["أبو حمص", 31.100, 30.450],
    ["حوش عيسى", 30.850, 30.300],
    ["كوم حمادة", 30.883, 30.816],
    ["وادي النطرون", 30.407, 30.334],
    ["بدر", 30.966, 30.500],
    ["الرحمانية", 31.199, 30.649],
    ["طنطا", 30.787, 31.000],
    ["المنصورة", 31.040, 31.380],
    ["الزقازيق", 30.588, 31.502],
    ["دمياط", 31.417, 31.817],
    ["بورسعيد", 31.265, 32.302],
    ["الإسماعيلية", 30.596, 32.271],
    ["السويس", 29.967, 32.550],
    ["أسوان", 24.088, 32.899],
    ["الأقصر", 25.687, 32.639],
    ["أسيوط", 27.180, 31.183],
    ["المنيا", 28.087, 30.761],
    ["الفيوم", 29.309, 30.842],
    ["مرسى مطروح", 31.354, 27.237],
    ["الغردقة", 27.257, 33.812],
    ["شرم الشيخ", 27.915, 34.330],
    ["بنها", 30.466, 31.184],
    ["شبين الكوم", 30.558, 31.010],
    ["كفر الشيخ", 31.111, 30.938],
    ["بني سويف", 29.074, 31.097],
    ["سوهاج", 26.556, 31.694],
    ["قنا", 26.164, 32.716],
    ["المحلة الكبرى", 30.968, 31.166],
    ["بلطيم", 31.554, 31.091],
    ["العلمين", 30.825, 28.950],
    ["دهب", 28.496, 34.512],
    ["العريش", 31.131, 33.798],
    ["رأس البر", 31.510, 31.820],
    ["مرسى علم", 25.069, 34.890],
    ["الواحات الخارجة", 25.439, 30.558],
    ["سيوة", 29.203, 25.519],
    ["السلوم", 31.560, 25.155],
    ["الطور", 28.236, 33.622],
    ["الشيخ زايد", 30.045, 30.982],
    ["6 أكتوبر", 29.934, 30.912],
    ["العاشر من رمضان", 30.305, 31.741],
    ["العبور", 30.224, 31.460],
    ["السادات", 30.358, 30.515],
    ["دسوق", 31.130, 30.646],
    ["فوه", 31.207, 30.556],
    ["ميت غمر", 30.716, 31.264],
    ["زفتى", 30.716, 31.242],
    ["أبو كبير", 30.722, 31.737],
    ["فاقوس", 30.725, 31.804],
    ["أشمون", 30.298, 31.054],
    ["ملوي", 27.732, 30.842],
    ["جرجا", 26.338, 31.896],
    ["إدفو", 24.978, 32.873],
    ["أبو سمبل", 22.337, 31.625],
    ["المنيا الجديدة", 28.110, 30.807],
    ["القاهرة الجديدة", 30.030, 31.470]
];

// =========================
// المتغيرات الأساسية
// =========================

let readings = [];
let climateChart = null;

try {
    const saved = JSON.parse(
        localStorage.getItem("monakhakReadings") || "[]"
    );

    if (Array.isArray(saved)) {
        readings = saved.filter(r =>
            r && typeof r.city === "string" &&
            Number.isFinite(r.temperature)
        );
    }
} catch (error) {
    readings = [];
}

// =========================
// تحميل المناطق في القائمتين
// =========================

function loadCities() {
    const first = $("cityOne");
    const second = $("cityTwo");

    first.innerHTML = "";
    second.innerHTML = "";

    first.add(new Option("اختر المنطقة الأولى", ""));
    second.add(new Option("اختر المنطقة الثانية", ""));

    cities.forEach((city, index) => {
        first.add(new Option(city[0], String(index)));
        second.add(new Option(city[0], String(index)));
    });
}

// =========================
// الاتصال بمصدر بيانات الطقس
// =========================

async function getWeather(lat, lon) {
    const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "wind_speed_10m",
            "weather_code"
        ].join(","),
        daily: [
            "temperature_2m_max",
            "temperature_2m_min",
            "temperature_2m_mean",
            "weather_code",
            "precipitation_probability_max"
        ].join(","),
        timezone: "auto",
        forecast_days: "7"
    });

    const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?" + params
    );

    if (!response.ok) {
        throw new Error("فشل تحميل بيانات الطقس");
    }

    const data = await response.json();

    if (!data.current || !data.daily) {
        throw new Error("بيانات الطقس غير متاحة");
    }

    return data;
}

// =========================
// البحث عن منطقة
// =========================

async function searchWeather() {
    const name = $("weatherCity").value.trim();
    const status = $("weatherStatus");
    const button = $("weatherSearch");

    if (!name) {
        status.textContent = "اكتبي اسم المنطقة الأول.";
        return;
    }

    status.textContent = "جاري تحميل بيانات الطقس...";
    button.disabled = true;

    $("weatherResult").classList.add("hidden");

    try {
        let lat, lon, cityName;

        const localCity = cities.find(c => c[0] === name);

        if (localCity) {
            [cityName, lat, lon] = localCity;
        } else {
            const url =
                "https://geocoding-api.open-meteo.com/v1/search" +
                "?name=" + encodeURIComponent(name) +
                "&count=10&language=" + (document.documentElement.lang === "en" ? "en" : "ar") + "&format=json";

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("فشل البحث");
            }

            const data = await response.json();

            if (!data.results || !data.results.length) {
                throw new Error("المنطقة غير موجودة");
            }

            const city = data.results.find(
                c => c.country_code === "EG"
            ) || data.results[0];

            lat = city.latitude;
            lon = city.longitude;
            cityName = city.name;
        }

        const weather = await getWeather(lat, lon);
        const current = weather.current;
        const condition = climateCondition(current.weather_code);
        const heat = $("weatherHeat");
        if (heat) heat.textContent = current.apparent_temperature >= 32 ? "🌡️ حرارة محسوسة مرتفعة — اهتمي بشرب الماء والراحة في الظل." : "🌡️ الحرارة المحسوسة: " + current.apparent_temperature + "°C";
        $("weatherCondition").textContent = condition.icon + " " + condition.label;

        $("weatherLocation").textContent = cityName;

        $("weatherTime").textContent =
            current.time.replace("T", " ");

        $("liveTemp").textContent =
            current.temperature_2m ?? "--";

        $("liveHumidity").textContent =
            current.relative_humidity_2m ?? "--";

        $("liveWind").textContent =
            current.wind_speed_10m ?? "--";

        $("liveFeels").textContent =
            current.apparent_temperature ?? "--";

        const grid = $("forecastGrid");
        grid.innerHTML = "";

        weather.daily.time.forEach((day, i) => {
            const card = document.createElement("div");
            card.className = "weather-card";

            const date = new Date(day + "T12:00:00");

            const dayName = date.toLocaleDateString(
                document.documentElement.lang === "en" ? "en-US" : "ar-EG",
                { weekday: "long" }
            );

            card.innerHTML = `
                <small>${dayName}</small>
                <strong>${climateCondition(weather.daily.weather_code?.[i]).icon} ${climateCondition(weather.daily.weather_code?.[i]).label}</strong>
                <small>احتمال الهطول: ${weather.daily.precipitation_probability_max?.[i] ?? "—"}%</small>
                <small>${day}</small>
                <strong>
                    🌡️ ${weather.daily.temperature_2m_max[i]}°
                </strong>
                <small>
                    الصغرى:
                    ${weather.daily.temperature_2m_min[i]}°
                </small>
            `;

            grid.appendChild(card);
        });

        $("weatherResult").classList.remove("hidden");

        status.textContent = "تم تحميل بيانات الطقس بنجاح. الحالة الآن: " + condition.label;

    } catch (error) {
        status.textContent =
            "تعذر تحميل البيانات. تأكدي من الإنترنت واسم المنطقة.";
    } finally {
        button.disabled = false;
    }
}

// =========================
// تحليل ومقارنة المناطق
// =========================

async function compareCities() {
    const a = $("cityOne").value;
    const b = $("cityTwo").value;
    const result = $("comparisonResult");
    const button = $("compareButton");

    if (a === "" || b === "") {
        result.textContent = "اختاري منطقتين الأول.";
        return;
    }

    if (a === b) {
        result.textContent = "اختاري منطقتين مختلفتين.";
        return;
    }

    const cityA = cities[Number(a)];
    const cityB = cities[Number(b)];

    if (!cityA || !cityB) {
        result.textContent = "اختاري المناطق مرة تانية.";
        return;
    }

    result.textContent = "جاري تحليل ومقارنة البيانات...";
    button.disabled = true;

    try {
        const [dataA, dataB] = await Promise.all([
            getWeather(cityA[1], cityA[2]),
            getWeather(cityB[1], cityB[2])
        ]);

        const tempA = dataA.current.temperature_2m;
        const tempB = dataB.current.temperature_2m;

        const humA = dataA.current.relative_humidity_2m;
        const humB = dataB.current.relative_humidity_2m;

        const windA = dataA.current.wind_speed_10m;
        const windB = dataB.current.wind_speed_10m;

        const avgA = dataA.daily.temperature_2m_mean[0];
        const avgB = dataB.daily.temperature_2m_mean[0];

        const maxA = dataA.daily.temperature_2m_max[0];
        const maxB = dataB.daily.temperature_2m_max[0];

        const minA = dataA.daily.temperature_2m_min[0];
        const minB = dataB.daily.temperature_2m_min[0];

        const difference = Math.abs(tempA - tempB).toFixed(1);

        let analysis = "درجة الحرارة متساوية في المنطقتين.";

        if (tempA > tempB) {
            analysis = cityA[0] + " أعلى حرارة من " + cityB[0];
        } else if (tempB > tempA) {
            analysis = cityB[0] + " أعلى حرارة من " + cityA[0];
        }

        let humidityAnalysis = "الرطوبة متساوية.";

        if (humA > humB) {
            humidityAnalysis = "الرطوبة أعلى في " + cityA[0];
        } else if (humB > humA) {
            humidityAnalysis = "الرطوبة أعلى في " + cityB[0];
        }

        let windAnalysis = "سرعة الرياح متساوية.";

        if (windA > windB) {
            windAnalysis = "الرياح أسرع في " + cityA[0];
        } else if (windB > windA) {
            windAnalysis = "الرياح أسرع في " + cityB[0];
        }

        result.innerHTML = `
            <h3>📊 نتائج تحليل المقارنة</h3>

            <div class="weather-grid">

                <div class="weather-card">
                    <h3>📍 ${cityA[0]}</h3>
                    <small>درجة الحرارة الحالية</small>
                    <strong>${tempA}°C</strong>
                    <small>الرطوبة: ${humA}%</small>
                    <small>الرياح: ${windA} كم/ساعة</small>
                    <small>متوسط اليوم: ${avgA}°C</small>
                    <small>أعلى حرارة: ${maxA}°C</small>
                    <small>أقل حرارة: ${minA}°C</small>
                </div>

                <div class="weather-card">
                    <h3>📍 ${cityB[0]}</h3>
                    <small>درجة الحرارة الحالية</small>
                    <strong>${tempB}°C</strong>
                    <small>الرطوبة: ${humB}%</small>
                    <small>الرياح: ${windB} كم/ساعة</small>
                    <small>متوسط اليوم: ${avgB}°C</small>
                    <small>أعلى حرارة: ${maxB}°C</small>
                    <small>أقل حرارة: ${minB}°C</small>
                </div>

            </div>

            <h3>🔍 التحليل البيئي</h3>

            <p>🌡️ ${analysis}</p>

            <p>💧 ${humidityAnalysis}</p>

            <p>🌬️ ${windAnalysis}</p>

            <p>
                الفرق في الحرارة الحالية:
                <strong>${difference}°C</strong>
            </p>

            <p>
                الفرق في متوسط حرارة اليوم:
                <strong>
                    ${Math.abs(avgA - avgB).toFixed(1)}°C
                </strong>
            </p>

            <p class="note">
                البيانات من نماذج الطقس التابعة لـ Open-Meteo.
            </p>
        `;

        $("adviceText").textContent =
            "بناءً على المقارنة، يُنصح بزيادة المساحات الخضراء " +
            "وترشيد استهلاك الطاقة والمياه، خاصة في المناطق " +
            "الأعلى حرارة.";

    } catch (error) {
        result.textContent =
            "تعذر تحميل بيانات المقارنة. تأكدي من الإنترنت وحاولي تاني.";
    } finally {
        button.disabled = false;
    }
}

// =========================
// حفظ القراءات
// =========================

function saveReadings() {
    try {
        localStorage.setItem(
            "monakhakReadings",
            JSON.stringify(readings)
        );

        return true;

    } catch (error) {
        return false;
    }
}

// =========================
// إضافة قراءة جديدة
// =========================

function addReading() {
    const city = $("city").value.trim();
    const input = $("temperature").value;
    const temp = Number(input);
    const result = $("result");

    if (!city || input === "" || !Number.isFinite(temp)) {
        result.textContent =
            "اكتبي اسم المنطقة ودرجة الحرارة.";
        return;
    }

    readings.push({
        city: city,
        temperature: temp,
        date: new Date().toLocaleString("ar-EG")
    });

    const saved = saveReadings();

    result.textContent = saved
        ? "تم تسجيل القراءة وحفظها بنجاح."
        : "تمت الإضافة لكن تعذر الحفظ على الجهاز.";

    $("city").value = "";
    $("temperature").value = "";

    updateLab();
}

// =========================
// تحديث المختبر والإحصائيات
// =========================

function updateLab() {
    $("totalReadings").textContent = readings.length;

    const temps = readings.map(r => r.temperature);

    if (temps.length > 0) {
        const average = temps.reduce(
            (sum, value) => sum + value, 0
        ) / temps.length;

        $("averageTemp").textContent =
            average.toFixed(1) + "°C";

        $("maxTemp").textContent =
            Math.max(...temps) + "°C";

        $("minTemp").textContent =
            Math.min(...temps) + "°C";

        $("adviceText").textContent =
            "تساعد زراعة الأشجار وترشيد استهلاك الطاقة " +
            "على تقليل التأثيرات البيئية للحرارة.";

    } else {
        $("averageTemp").textContent = "--";
        $("maxTemp").textContent = "--";
        $("minTemp").textContent = "--";

        $("adviceText").textContent =
            "سجل بعض القراءات لتظهر التوصيات المناسبة لبياناتك.";
    }

    const records = $("records");
    records.innerHTML = "";

    if (readings.length === 0) {
        records.textContent = "لا توجد قراءات حتى الآن.";
    }

    readings.forEach((reading, index) => {
        const item = document.createElement("p");

        item.textContent =
            (index + 1) + " - " +
            reading.city + " | " +
            reading.temperature + "°C | " +
            reading.date;

        records.appendChild(item);
    });

    updateChart();
}

// =========================
// الرسم البياني
// =========================

function updateChart() {
    if (typeof Chart === "undefined") return;

    const canvas = $("climateChart");

    if (!canvas) return;

    if (climateChart) {
        climateChart.destroy();
    }

    const recent = readings.slice(-20);

    climateChart = new Chart(canvas, {
        type: "line",

        data: {
            labels: recent.map(r => r.city),

            datasets: [{
                label: "درجات الحرارة",
                data: recent.map(r => r.temperature),
                tension: 0.3,
                fill: true,
                borderWidth: 3,
                pointRadius: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: true
                }
            },

            scales: {
                y: {
                    title: {
                        display: true,
                        text: "درجة الحرارة °C"
                    }
                }
            }
        }
    });
}

// =========================
// مسح القراءات
// =========================

function clearReadings() {
    const answer = confirm(
        "هل تريدين مسح كل القراءات المسجلة؟"
    );

    if (!answer) return;

    readings = [];

    const saved = saveReadings();

    $("result").textContent = saved
        ? "تم مسح القراءات."
        : "تعذر تحديث البيانات المحفوظة.";

    $("comparisonResult").innerHTML = "";

    updateLab();
}

// =========================
// تشغيل جميع وظائف الموقع
// =========================

function startWebsite() {
    loadCities();

    $("weatherSearch").addEventListener(
        "click", searchWeather
    );

    $("compareButton").addEventListener(
        "click", compareCities
    );

    $("addReading").addEventListener(
        "click", addReading
    );

    $("clearReadings").addEventListener(
        "click", clearReadings
    );

    $("weatherCity").addEventListener(
        "keydown",
        function(event) {
            if (event.key === "Enter") {
                searchWeather();
            }
        }
    );

    $("temperature").addEventListener(
        "keydown",
        function(event) {
            if (event.key === "Enter") {
                addReading();
            }
        }
    );

    $("cityOne").addEventListener("change", function() {
        $("comparisonResult").innerHTML = "";
    });

    $("cityTwo").addEventListener("change", function() {
        $("comparisonResult").innerHTML = "";
    });

    updateLab();
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded", startWebsite
    );
} else {
    startWebsite();
}
