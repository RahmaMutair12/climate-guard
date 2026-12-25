/* =========================================
   CLIMATE GUARD - SCIENTIFIC PLATFORM
========================================= */

// عناصر الطقس
const cityInput = document.getElementById("cityInput");
const weatherStatus = document.getElementById("weatherStatus");

let currentWeather = null;
let climateChart = null;

// تخزين القراءات التجريبية
let experiments = JSON.parse(
    localStorage.getItem("climateExperiments") || "[]"
);


// =========================================
// 1. SEARCH FOR CITY
// =========================================

async function searchWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        weatherStatus.textContent = "من فضلك اكتبي اسم المدينة.";
        return;
    }

    weatherStatus.textContent = "جاري البحث وتحميل البيانات...";

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("تعذر الاتصال بخدمة تحديد الموقع.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة.");
        }

        const place = geoData.results[0];

        await getWeather(place);

    } catch (error) {

        weatherStatus.textContent = error.message;

    }

}


// =========================================
// 2. GET REAL WEATHER DATA
// =========================================

async function getWeather(place) {

    weatherStatus.textContent = "جاري تحميل بيانات الطقس الحقيقية...";

    try {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("تعذر تحميل بيانات الطقس.");
        }

        const data = await response.json();

        const current = data.current;

        currentWeather = {
            city: place.name,
            temperature: current.temperature_2m,
            humidity: current.relative_humidity_2m,
            wind: current.wind_speed_10m,
            feels: current.apparent_temperature,
            unit: data.current_units
        };

        displayWeather(data, place);

        weatherStatus.textContent =
            "تم تحميل البيانات الحقيقية بنجاح ✓";

        updateAnalysis();

    } catch (error) {

        currentWeather = null;
        weatherStatus.textContent = error.message;

        document.getElementById("temperature").textContent = "--";
        document.getElementById("humidity").textContent = "--";
        document.getElementById("wind").textContent = "--";
        document.getElementById("feelsLike").textContent = "--";

        updateAnalysis();

    }

}


// =========================================
// 3. DISPLAY WEATHER
// =========================================

function displayWeather(data, place) {

    const current = data.current;

    document.getElementById("cityName").textContent =
        `${place.name} - ${place.country}`;

    document.getElementById("lastUpdate").textContent =
        "آخر تحديث: " + current.time.replace("T", " ");

    document.getElementById("temperature").textContent =
        current.temperature_2m + "°";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m;

    document.getElementById("wind").textContent =
        current.wind_speed_10m;

    document.getElementById("feelsLike").textContent =
        current.apparent_temperature + "°";

    displayForecast(data.daily);

}


// =========================================
// 4. FIVE DAYS FORECAST
// =========================================

function displayForecast(daily) {

    const container = document.getElementById("forecast");

    container.innerHTML = "";

    daily.time.forEach((date, index) => {

        const max = daily.temperature_2m_max[index];
        const min = daily.temperature_2m_min[index];
        const code = daily.weather_code[index];

        const card = document.createElement("div");

        card.className = "forecast-card";

        const dateText = document.createElement("p");
        dateText.textContent = date;

        const icon = document.createElement("div");
        icon.style.fontSize = "35px";
        icon.textContent = getWeatherIcon(code);

        const temperature = document.createElement("strong");
        temperature.textContent = max + "°";

        const minimum = document.createElement("p");
        minimum.textContent = "الصغرى: " + min + "°";

        card.append(
            dateText,
            icon,
            temperature,
            minimum
        );

        container.appendChild(card);

    });

}


// =========================================
// 5. WEATHER ICONS
// =========================================

function getWeatherIcon(code) {

    if (code === 0) return "☀️";

    if ([1, 2].includes(code)) return "🌤️";

    if (code === 3) return "☁️";

    if ([45, 48].includes(code)) return "🌫️";

    if ([51, 53, 55, 61, 63, 65].includes(code))
        return "🌧️";

    if ([71, 73, 75].includes(code))
        return "❄️";

    if ([80, 81, 82].includes(code))
        return "🌦️";

    if ([95, 96, 99].includes(code))
        return "⛈️";

    return "🌍";
}


// =========================================
// 6. SAVE EXPERIMENTAL DATA
// =========================================

const experimentForm =
    document.getElementById("experimentForm");

experimentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city =
        document.getElementById("experimentCity").value.trim();

    const temperature = Number(
        document.getElementById("experimentTemp").value
    );

    const humidity = Number(
        document.getElementById("experimentHumidity").value
    );

    const wind = Number(
        document.getElementById("experimentWind").value
    );

    const date =
        document.getElementById("experimentDate").value;

    const method =
        document.getElementById("experimentMethod").value;

    if (
        !city ||
        !date ||
        !Number.isFinite(temperature) ||
        !Number.isFinite(humidity) ||
        !Number.isFinite(wind) ||
        humidity < 0 ||
        humidity > 100 ||
        wind < 0
    ) {

        document.getElementById("experimentStatus").textContent =
            "تأكدي من صحة جميع القراءات.";

        return;

    }

    const record = {

        id: Date.now(),

        city: city,

        temperature: temperature,

        humidity: humidity,

        wind: wind,

        date: date,

        method: method

    };

    experiments.push(record);

    saveExperiments();

    displayExperiments();

    updateAnalysis();

    experimentForm.reset();

    document.getElementById("experimentStatus").textContent =
        "تم حفظ القراءة التجريبية بنجاح ✓";

});


// =========================================
// 7. SAVE DATA IN BROWSER
// =========================================

function saveExperiments() {

    localStorage.setItem(
        "climateExperiments",
        JSON.stringify(experiments)
    );

}


// =========================================
// 8. DISPLAY EXPERIMENTS
// =========================================

function displayExperiments() {

    const table =
        document.getElementById("experimentTable");

    table.innerHTML = "";

    if (experiments.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "لا توجد قراءات مسجلة حتى الآن.";

        row.appendChild(cell);
        table.appendChild(row);

        return;

    }

    experiments.forEach(record => {

        const row = document.createElement("tr");

        const values = [
            record.city,
            record.temperature + "°",
            record.humidity + "%",
            record.date,
            record.method
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        const deleteCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "حذف";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {

            deleteExperiment(record.id);

        });

        deleteCell.appendChild(deleteButton);

        row.appendChild(deleteCell);

        table.appendChild(row);

    });

}


// =========================================
// 9. DELETE EXPERIMENT
// =========================================

function deleteExperiment(id) {

    experiments = experiments.filter(
        record => record.id !== id
    );

    saveExperiments();

    displayExperiments();

    updateAnalysis();

}


// =========================================
// 10. DATA ANALYSIS
// =========================================

function updateAnalysis() {

    const realElement =
        document.getElementById("realAnalysis");

    const labElement =
        document.getElementById("labAnalysis");

    const differenceElement =
        document.getElementById("differenceValue");

    const explanationElement =
        document.getElementById("differenceExplanation");

    if (currentWeather) {

        realElement.textContent =
            currentWeather.temperature + "°";

    } else {

        realElement.textContent = "--";

    }

    if (experiments.length === 0) {

        labElement.textContent = "--";
        differenceElement.textContent = "--";

        explanationElement.textContent =
            "أضيفي قراءة تجريبية لبدء التحليل.";

        drawChart();

        return;

    }

    const average =
        experiments.reduce(
            (sum, item) => sum + item.temperature,
            0
        ) / experiments.length;

    labElement.textContent = average.toFixed(1) + "°";

    if (currentWeather) {

        const difference =
            Math.abs(currentWeather.temperature - average);

        differenceElement.textContent =
            difference.toFixed(1) + "°";

        explanationElement.textContent =
            difference < 1
                ? "القراءتان متقاربتان."
                : "يوجد اختلاف بين القراءة الحقيقية ومتوسط القراءات التجريبية.";

    } else {

        differenceElement.textContent = "--";

        explanationElement.textContent =
            "ابحثي عن مدينة لتحصلي على مقارنة بين البيانات.";

    }

    drawChart();

}


// =========================================
// 11. SCIENTIFIC CHART
// =========================================

function drawChart() {

    const canvas =
        document.getElementById("climateChart");

    if (!canvas) return;

    if (climateChart) {

        climateChart.destroy();

    }

    climateChart = new Chart(canvas, {

        type: "line",

        data: {

            labels: experiments.map(item => item.date),

            datasets: [

                {

                    label: "درجة الحرارة التجريبية",

                    data: experiments.map(
                        item => item.temperature
                    ),

                    borderColor: "#91f52c",

                    backgroundColor: "rgba(145,245,44,.15)",

                    borderWidth: 3,

                    tension: .3,

                    fill: true

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: "#ffffff",

                        font: {

                            family: "Cairo"

                        }

                    }

                }

            },

            scales: {

                x: {

                    ticks: {

                        color: "#b6c5b9"

                    },

                    grid: {

                        color: "#28422e"

                    }

                },

                y: {

                    title: {

                        display: true,

                        text: "درجة الحرارة °C",

                        color: "#91f52c"

                    },

                    ticks: {

                        color: "#b6c5b9"

                    },

                    grid: {

                        color: "#28422e"

                    }

                }

            }

        }

    });

}


// =========================================
// 12. INITIALIZE PLATFORM
// =========================================

displayExperiments();

updateAnalysis();
