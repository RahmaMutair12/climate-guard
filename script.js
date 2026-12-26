const $ = id => document.getElementById(id);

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
    ["مطروح", 31.354, 27.237],
    ["الغردقة", 27.257, 33.812],
    ["شرم الشيخ", 27.915, 34.330],
    ["بنها", 30.466, 31.184],
    ["شبين الكوم", 30.558, 31.010],
    ["كفر الشيخ", 31.111, 30.938],
    ["بني سويف", 29.074, 31.097],
    ["سوهاج", 26.556, 31.694],
    ["قنا", 26.164, 32.716],
    ["البحيرة", 30.900, 30.400],
    ["المحلة الكبرى", 30.968, 31.166],
    ["بلطيم", 31.554, 31.091],
    ["العلمين", 30.825, 28.950],
    ["دهب", 28.496, 34.512]
];

let readings = [];
let climateChart = null;

try {
    readings = JSON.parse(
        localStorage.getItem("monakhakReadings") || "[]"
    );
    if (!Array.isArray(readings)) readings = [];
} catch (error) {
    readings = [];
}

// إضافة المناطق إلى القائمتين
function loadCities() {
    const first = $("cityOne");
    const second = $("cityTwo");

    first.innerHTML = '<option value="">اختر المنطقة الأولى</option>';
    second.innerHTML = '<option value="">اختر المنطقة الثانية</option>';

    cities.forEach((city, index) => {
        const option1 = document.createElement("option");
        option1.value = String(index);
        option1.textContent = city[0];

        const option2 = option1.cloneNode(true);

        first.appendChild(option1);
        second.appendChild(option2);
    });
}

// جلب بيانات الطقس
async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m," +
        "apparent_temperature,wind_speed_10m" +
        "&daily=temperature_2m_max,temperature_2m_min" +
        "&timezone=auto&forecast_days=7";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("تعذر تحميل بيانات الطقس");
    }

    return await response.json();
}

// البحث عن الطقس
async function searchWeather() {
    const name = $("weatherCity").value.trim();

    if (!name) {
        $("weatherStatus").textContent = "اكتبي اسم المنطقة الأول.";
        return;
    }

    $("weatherStatus").textContent = "جاري تحميل البيانات...";

    try {
        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search" +
            "?name=" + encodeURIComponent(name) +
            "&count=10&language=ar&format=json";

        const response = await fetch(geoURL);
        const data = await response.json();

        let lat, lon, cityName;

        const localCity = cities.find(c => c[0] === name);

        if (localCity) {
            [cityName, lat, lon] = localCity;
        } else {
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

        $("weatherLocation").textContent = cityName;
        $("weatherTime").textContent = current.time.replace("T", " ");
        $("liveTemp").textContent = current.temperature_2m;
        $("liveHumidity").textContent = current.relative_humidity_2m;
        $("liveWind").textContent = current.wind_speed_10m;
        $("liveFeels").textContent = current.apparent_temperature;

        $("weatherResult").classList.remove("hidden");

        const grid = $("forecastGrid");
        grid.innerHTML = "";

        weather.daily.time.forEach((day, i) => {
            const card = document.createElement("div");
            card.className = "weather-card";

            card.innerHTML = `
                <small>${day}</small>
                <strong>🌡️ ${weather.daily.temperature_2m_max[i]}°</strong>
                <small>الصغرى: ${weather.daily.temperature_2m_min[i]}°</small>
            `;

            grid.appendChild(card);
        });

        $("weatherStatus").textContent = "تم تحميل بيانات الطقس بنجاح.";

    } catch (error) {
        $("weatherStatus").textContent =
            "تعذر تحميل البيانات، تأكدي من الإنترنت واسم المنطقة.";
    }
}

// مقارنة منطقتين
async function compareCities() {
    const a = $("cityOne").value;
    const b = $("cityTwo").value;
    const result = $("comparisonResult");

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

    result.textContent = "جاري تحليل ومقارنة البيانات...";

    $("compareButton").disabled = true;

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

        const avgA = (
            (dataA.daily.temperature_2m_max[0] +
             dataA.daily.temperature_2m_min[0]) / 2
        ).toFixed(1);

        const avgB = (
            (dataB.daily.temperature_2m_max[0] +
             dataB.daily.temperature_2m_min[0]) / 2
        ).toFixed(1);

        const difference = Math.abs(tempA - tempB).toFixed(1);

        let analysis = "درجات الحرارة متساوية في المنطقتين.";

        if (tempA > tempB) {
            analysis = cityA[0] + " أعلى حرارة من " + cityB[0];
        } else if (tempB > tempA) {
            analysis = cityB[0] + " أعلى حرارة من " + cityA[0];
        }

        result.innerHTML = `
            <h3>📊 نتائج تحليل المقارنة</h3>

            <div class="weather-grid">
                <div class="weather-card">
                    <h3>${cityA[0]}</h3>
                    <small>درجة الحرارة الحالية</small>
                    <strong>${tempA}°C</strong>
                    <small>الرطوبة: ${humA}%</small>
                    <small>الرياح: ${windA} كم/ساعة</small>
                    <small>متوسط اليوم: ${avgA}°C</small>
                </div>

                <div class="weather-card">
                    <h3>${cityB[0]}</h3>
                    <small>درجة الحرارة الحالية</small>
                    <strong>${tempB}°C</strong>
                    <small>الرطوبة: ${humB}%</small>
                    <small>الرياح: ${windB} كم/ساعة</small>
                    <small>متوسط اليوم: ${avgB}°C</small>
                </div>
            </div>

            <h3>🔍 التحليل</h3>
            <p>${analysis}</p>
            <p>الفرق الحالي في الحرارة: ${difference}°C</p>
            <p>الفرق في متوسط اليوم:
                ${Math.abs(Number(avgA) - Number(avgB)).toFixed(1)}°C
            </p>
        `;

    } catch (error) {
        result.textContent =
            "حصلت مشكلة في تحميل البيانات. تأكدي من الإنترنت وحاولي تاني.";
    } finally {
        $("compareButton").disabled = false;
    }
}

// حفظ القراءات
function saveReadings() {
    try {
        localStorage.setItem(
            "monakhakReadings",
            JSON.stringify(readings)
        );
    } catch (error) {
        $("result").textContent = "تعذر الحفظ على الجهاز.";
    }
}

// تسجيل قراءة
function addReading() {
    const city = $("city").value.trim();
    const input = $("temperature").value;
    const temp = Number(input);

    if (!city || input === "" || !Number.isFinite(temp)) {
        $("result").textContent = "اكتبي اسم المنطقة ودرجة الحرارة.";
        return;
    }

    readings.push({
        city: city,
        temperature: temp,
        date: new Date().toLocaleString("ar-EG")
    });

    saveReadings();

    $("result").textContent = "تم تسجيل القراءة بنجاح.";
    $("city").value = "";
    $("temperature").value = "";

    updateLab();
}

// تحديث المختبر
function updateLab() {
    $("totalReadings").textContent = readings.length;

    const temps = readings.map(r => r.temperature);

    if (temps.length) {
        $("averageTemp").textContent =
            (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);

        $("maxTemp").textContent = Math.max(...temps);
        $("minTemp").textContent = Math.min(...temps);

        $("adviceText").textContent =
            "تساعد زيادة المساحات الخضراء وترشيد استهلاك الطاقة " +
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

    if (!readings.length) {
        records.textContent = "لا توجد قراءات حتى الآن.";
    }

    readings.forEach(r => {
        const item = document.createElement("p");
        item.textContent =
            r.city + " | " + r.temperature + "°C | " + r.date;
        records.appendChild(item);
    });

    updateChart();
}

// الرسم البياني
function updateChart() {
    if (typeof Chart === "undefined") return;

    const canvas = $("climateChart");
    if (!canvas) return;

    if (climateChart) climateChart.destroy();

    climateChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: readings.map(r => r.city),
            datasets: [{
                label: "درجات الحرارة",
                data: readings.map(r => r.temperature),
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// مسح القراءات
function clearReadings() {
    if (confirm("هل تريدين مسح كل القراءات؟")) {
        readings = [];
        saveReadings();
        updateLab();
    }
}

// تشغيل الموقع
document.addEventListener("DOMContentLoaded", function() {
    loadCities();
    updateLab();

    $("weatherSearch").addEventListener("click", searchWeather);
    $("compareButton").addEventListener("click", compareCities);
    $("addReading").addEventListener("click", addReading);
    $("clearReadings").addEventListener("click", clearReadings);

    $("weatherCity").addEventListener("keydown", function(e) {
        if (e.key === "Enter") searchWeather();
    });
});
