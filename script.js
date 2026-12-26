document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    /* ==============================
       1. NAVIGATION
    ============================== */

    const navLinks = [...document.querySelectorAll(".navbar a")];
    const navbar = document.querySelector(".navbar");
    const header = document.querySelector(".header");

    const sections = navLinks.map(link => {
        const href = link.getAttribute("href");
        return href && href.startsWith("#")
            ? $(href.substring(1))
            : null;
    }).filter(Boolean);

    function setActiveLink(id) {
        navLinks.forEach(link => {
            const active = link.getAttribute("href") === "#" + id;
            link.classList.toggle("active", active);

            if (active) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function goToSection(id) {
        const target = $(id);
        if (!target) return;

        window.scrollTo({
            top: Math.max(0,
                target.getBoundingClientRect().top +
                window.scrollY -
                (header ? header.offsetHeight : 0) - 12
            ),
            behavior: "smooth"
        });

        setActiveLink(id);
        history.replaceState(null, "", "#" + id);
    }

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            const href = link.getAttribute("href");
            if (!href || !href.startsWith("#")) return;

            event.preventDefault();
            goToSection(href.substring(1));
        });
    });

    let scrollLock = false;

    function updateActiveSection() {
        if (!sections.length) return;

        let current = sections[0];

        sections.forEach(section => {
            if (section.getBoundingClientRect().top <=
                (header ? header.offsetHeight : 0) + 100) {
                current = section;
            }
        });

        setActiveLink(current.id);
    }

    window.addEventListener("scroll", () => {
        if (scrollLock) return;
        scrollLock = true;

        requestAnimationFrame(() => {
            updateActiveSection();
            scrollLock = false;
        });
    }, { passive: true });

    window.addEventListener("resize", updateActiveSection);

    const initialId = location.hash.substring(1);

    if (sections.some(section => section.id === initialId)) {
        setTimeout(() => goToSection(initialId), 200);
    } else {
        setActiveLink("home");
    }


    /* ==============================
       2. REGIONS
       المناطق المتاحة للمقارنة
    ============================== */

    const regions = [
        { name: "شبراخيت", lat: 30.895, lon: 30.678 },
        { name: "دمنهور", lat: 31.034, lon: 30.468 },
        { name: "إيتاي البارود", lat: 30.882, lon: 30.643 },
        { name: "كوم حمادة", lat: 30.766, lon: 30.694 },
        { name: "أبو حمص", lat: 31.149, lon: 30.405 },
        { name: "رشيد", lat: 31.401, lon: 30.416 },
        { name: "إدكو", lat: 31.298, lon: 30.300 },
        { name: "المحمودية", lat: 31.190, lon: 30.502 },
        { name: "الدلنجات", lat: 30.825, lon: 30.447 },
        { name: "الرحمانية", lat: 31.114, lon: 30.743 },
        { name: "حوش عيسى", lat: 30.887, lon: 30.328 },
        { name: "الإسكندرية", lat: 31.200, lon: 29.919 },
        { name: "القاهرة", lat: 30.044, lon: 31.236 },
        { name: "الجيزة", lat: 30.013, lon: 31.208 },
        { name: "طنطا", lat: 30.787, lon: 31.000 },
        { name: "المنصورة", lat: 31.040, lon: 31.378 },
        { name: "كفر الشيخ", lat: 31.111, lon: 30.938 },
        { name: "بورسعيد", lat: 31.266, lon: 32.301 },
        { name: "الإسماعيلية", lat: 30.596, lon: 32.271 },
        { name: "السويس", lat: 29.966, lon: 32.549 },
        { name: "دمياط", lat: 31.417, lon: 31.814 },
        { name: "الزقازيق", lat: 30.587, lon: 31.502 },
        { name: "مطروح", lat: 31.355, lon: 27.238 },
        { name: "أسوان", lat: 24.088, lon: 32.899 },
        { name: "الأقصر", lat: 25.687, lon: 32.640 },
        { name: "الغردقة", lat: 27.257, lon: 33.812 },
        { name: "الفيوم", lat: 29.308, lon: 30.842 },
        { name: "بني سويف", lat: 29.074, lon: 31.098 },
        { name: "المنيا", lat: 28.109, lon: 30.750 },
        { name: "أسيوط", lat: 27.180, lon: 31.183 }
    ];


    /* ==============================
       3. WEATHER SEARCH
    ============================== */

    const weatherCity = $("weatherCity");
    const weatherSearch = $("weatherSearch");
    const weatherStatus = $("weatherStatus");
    const weatherResult = $("weatherResult");

    function showWeatherStatus(message, error = false) {
        if (!weatherStatus) return;

        weatherStatus.textContent = message;
        weatherStatus.style.color = error
            ? "#ff7777"
            : "var(--green, #91f52c)";
    }

    async function fetchWeather(lat, lon) {
        const url =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=" + lat +
            "&longitude=" + lon +
            "&current=temperature_2m,relative_humidity_2m" +
            ",apparent_temperature,wind_speed_10m" +
            "&daily=temperature_2m_max,temperature_2m_min" +
            "&timezone=auto&forecast_days=7";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("تعذر تحميل بيانات الطقس.");
        }

        return await response.json();
    }

    async function getWeather() {
        if (!weatherCity || !weatherSearch) return;

        const city = weatherCity.value.trim();

        if (!city) {
            showWeatherStatus("اكتبي اسم المدينة أولًا.", true);
            return;
        }

        weatherSearch.disabled = true;
        weatherSearch.textContent = "جاري البحث...";

        if (weatherResult) weatherResult.classList.add("hidden");

        try {
            let place = regions.find(item => item.name === city);

            if (!place) {
                const response = await fetch(
                    "https://geocoding-api.open-meteo.com/v1/search" +
                    "?name=" + encodeURIComponent(city) +
                    "&count=10&language=ar&format=json"
                );

                if (!response.ok) throw new Error("تعذر البحث.");

                const data = await response.json();

                if (!data.results?.length) {
                    throw new Error("لم يتم العثور على المدينة.");
                }

                const found = data.results.find(
                    item => item.country_code === "EG"
                ) || data.results[0];

                place = {
                    name: found.name,
                    lat: found.latitude,
                    lon: found.longitude,
                    country: found.country
                };
            }

            const data = await fetchWeather(place.lat, place.lon);
            const current = data.current;

            $("weatherLocation").textContent =
                place.name + (place.country ? " - " + place.country : "");

            $("weatherTime").textContent =
                "آخر تحديث: " + current.time.replace("T", " ");

            $("liveTemp").textContent =
                Math.round(current.temperature_2m);

            $("liveHumidity").textContent =
                current.relative_humidity_2m;

            $("liveWind").textContent =
                current.wind_speed_10m;

            $("liveFeels").textContent =
                Math.round(current.apparent_temperature);

            const forecastGrid = $("forecastGrid");
            forecastGrid.innerHTML = "";

            data.daily.time.forEach((day, index) => {
                const date = new Date(day + "T12:00:00");

                const card = document.createElement("div");
                card.className = "forecast-card";

                const title = document.createElement("p");
                title.textContent = date.toLocaleDateString(
                    "ar-EG", { weekday: "long" }
                );

                const icon = document.createElement("span");
                icon.textContent = "🌤️";
                icon.style.fontSize = "30px";

                const high = document.createElement("strong");
                high.textContent =
                    Math.round(data.daily.temperature_2m_max[index]) + "°";

                const low = document.createElement("small");
                low.textContent = "الصغرى: " +
                    Math.round(data.daily.temperature_2m_min[index]) + "°";

                card.append(title, icon, high, low);
                forecastGrid.appendChild(card);
            });

            if (weatherResult) weatherResult.classList.remove("hidden");

            showWeatherStatus("تم تحميل بيانات الطقس بنجاح.");

        } catch (error) {
            showWeatherStatus(error.message, true);
        } finally {
            weatherSearch.disabled = false;
            weatherSearch.textContent = "ابحث الآن";
        }
    }

    weatherSearch?.addEventListener("click", getWeather);

    weatherCity?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            getWeather();
        }
    });


    /* ==============================
       4. EXPERIMENTAL LAB
    ============================== */

    const cityInput = $("city");
    const temperatureInput = $("temperature");
    const addReading = $("addReading");
    const resultMessage = $("result");
    const clearReadings = $("clearReadings");

    const totalReadings = $("totalReadings");
    const averageTemp = $("averageTemp");
    const maxTemp = $("maxTemp");
    const minTemp = $("minTemp");
    const records = $("records");

    let readings = [];
    let climateChart = null;

    try {
        const saved = JSON.parse(
            localStorage.getItem("manakhReadings") || "[]"
        );

        if (Array.isArray(saved)) {
            readings = saved.filter(item =>
                item &&
                typeof item.city === "string" &&
                Number.isFinite(Number(item.temperature))
            ).map(item => ({
                ...item,
                city: item.city.trim(),
                temperature: Number(item.temperature)
            }));
        }
    } catch {
        readings = [];
    }

    function saveReadings() {
        try {
            localStorage.setItem(
                "manakhReadings",
                JSON.stringify(readings)
            );
        } catch (error) {
            console.error("تعذر حفظ القراءات:", error);
        }
    }


    /* ==============================
       5. CHART
    ============================== */

    function createChart() {
        const canvas = $("climateChart");

        if (!canvas || typeof Chart === "undefined") return;

        if (climateChart) climateChart.destroy();

        climateChart = new Chart(canvas, {
            type: "line",

            data: {
                labels: readings.map(item => item.city),

                datasets: [{
                    label: "درجة الحرارة",
                    data: readings.map(item => item.temperature),
                    borderColor: "#91f52c",
                    backgroundColor: "rgba(145,245,44,0.13)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: true,
                    pointBackgroundColor: "#a5f348",
                    pointRadius: 5
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        labels: {
                            color: "#f4fff5",
                            font: { family: "Cairo" }
                        }
                    }
                },

                scales: {
                    x: {
                        ticks: {
                            color: "#b4c6b8",
                            font: { family: "Cairo" }
                        },
                        grid: {
                            color: "rgba(255,255,255,0.06)"
                        }
                    },

                    y: {
                        ticks: { color: "#b4c6b8" },
                        grid: {
                            color: "rgba(255,255,255,0.08)"
                        }
                    }
                }
            }
        });
    }


    /* ==============================
       6. STATISTICS
    ============================== */

    function updateStatistics() {
        const count = readings.length;

        if (totalReadings) totalReadings.textContent = count;

        if (!count) {
            if (averageTemp) averageTemp.textContent = "--";
            if (maxTemp) maxTemp.textContent = "--";
            if (minTemp) minTemp.textContent = "--";
            return;
        }

        const values = readings.map(item => item.temperature);
        const average = values.reduce((a, b) => a + b, 0) / count;

        if (averageTemp) averageTemp.textContent = average.toFixed(1) + "°";
        if (maxTemp) maxTemp.textContent = Math.max(...values).toFixed(1) + "°";
        if (minTemp) minTemp.textContent = Math.min(...values).toFixed(1) + "°";
    }


    /* ==============================
       7. DISPLAY RECORDS
    ============================== */

    function displayRecords() {
        if (!records) return;

        records.innerHTML = "";

        if (!readings.length) {
            records.textContent = "لا توجد قراءات حتى الآن.";
            return;
        }

        const table = document.createElement("table");
        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["المنطقة", "درجة الحرارة", "التاريخ", "حذف"].forEach(text => {
            const th = document.createElement("th");
            th.textContent = text;
            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);

        const tbody = document.createElement("tbody");

        readings.forEach((item, index) => {
            const tr = document.createElement("tr");

            const cityCell = document.createElement("td");
            cityCell.textContent = item.city;

            const tempCell = document.createElement("td");
            tempCell.textContent = item.temperature + "°";

            const dateCell = document.createElement("td");
            dateCell.textContent = item.date || "--";

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "حذف";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                readings.splice(index, 1);
                refreshLab();
            });

            actionCell.appendChild(deleteButton);
            tr.append(cityCell, tempCell, dateCell, actionCell);
            tbody.appendChild(tr);
        });

        table.append(thead, tbody);
        records.appendChild(table);
    }


    /* ==============================
       8. COMPARISON OPTIONS
       إظهار جميع المناطق في القائمتين
    ============================== */

    const cityOne = $("cityOne");
    const cityTwo = $("cityTwo");
    const compareButton = $("compareButton");
    const comparisonResult = $("comparisonResult");

    function updateComparisonOptions() {
        if (!cityOne || !cityTwo) return;

        const cities = [...new Set([
            ...regions.map(item => item.name),
            ...readings.map(item => item.city)
        ])];

        const oldOne = cityOne.value;
        const oldTwo = cityTwo.value;

        cityOne.innerHTML =
            '<option value="">اختاري المنطقة الأولى</option>';

        cityTwo.innerHTML =
            '<option value="">اختاري المنطقة الثانية</option>';

        cities.forEach(city => {
            const optionOne = document.createElement("option");
            optionOne.value = city;
            optionOne.textContent = city;

            cityOne.appendChild(optionOne);
            cityTwo.appendChild(optionOne.cloneNode(true));
        });

        if (cities.includes(oldOne)) cityOne.value = oldOne;
        if (cities.includes(oldTwo)) cityTwo.value = oldTwo;
    }


    /* ==============================
       9. ENVIRONMENTAL ADVICE
    ============================== */

    const adviceText = $("adviceText");

    function updateAdvice() {
        if (!adviceText) return;

        if (!readings.length) {
            adviceText.textContent =
                "سجل بعض القراءات لتظهر التوصيات المناسبة لبياناتك.";
            return;
        }

        const values = readings.map(item => item.temperature);
        const average = values.reduce((a, b) => a + b, 0) / values.length;

        if (average >= 35) {
            adviceText.textContent =
                "متوسط القراءات مرتفع. يُنصح بالاهتمام بالتشجير وترشيد استهلاك الطاقة والمياه.";

        } else if (average >= 25) {
            adviceText.textContent =
                "تشير القراءات إلى درجات حرارة دافئة. تابعي التغيرات بين المناطق واهتمي بالمساحات الخضراء.";

        } else if (average >= 15) {
            adviceText.textContent =
                "متوسط درجات الحرارة معتدل نسبيًا. استمري في تسجيل البيانات.";

        } else {
            adviceText.textContent =
                "متوسط درجات الحرارة منخفض نسبيًا. قارني القراءات بين الأيام والمناطق.";
        }
    }


    /* ==============================
       10. REFRESH LAB
    ============================== */

    function refreshLab() {
        saveReadings();
        updateStatistics();
        displayRecords();
        updateComparisonOptions();
        createChart();
        updateAdvice();

        if (comparisonResult) {
            comparisonResult.innerHTML = "";
        }
    }


    /* ==============================
       11. ADD READING
    ============================== */

    addReading?.addEventListener("click", event => {
        event.preventDefault();

        const city = cityInput.value.trim();
        const temperature = Number(temperatureInput.value);

        if (!city) {
            resultMessage.textContent = "اكتبي اسم المنطقة.";
            return;
        }

        if (temperatureInput.value.trim() === "" ||
            !Number.isFinite(temperature)) {
            resultMessage.textContent = "أدخلي درجة حرارة صحيحة.";
            return;
        }

        if (temperature < -100 || temperature > 100) {
            resultMessage.textContent = "راجعي قيمة درجة الحرارة.";
            return;
        }

        readings.push({
            city,
            temperature,
            date: new Date().toLocaleDateString("ar-EG")
        });

        cityInput.value = "";
        temperatureInput.value = "";

        resultMessage.textContent = "تم تسجيل القراءة بنجاح.";

        refreshLab();
    });


    /* ==============================
       12. CLEAR READINGS
    ============================== */

    clearReadings?.addEventListener("click", event => {
        event.preventDefault();

        if (!readings.length) {
            resultMessage.textContent = "لا توجد بيانات لمسحها.";
            return;
        }

        if (!confirm("هل أنتِ متأكدة من مسح جميع القراءات؟")) {
            return;
        }

        readings = [];
        resultMessage.textContent = "تم مسح القراءات.";

        refreshLab();
    });


    /* ==============================
       13. COMPARE REGIONS
       مقارنة أي منطقتين مختلفتين
    ============================== */

    async function getCityAverage(city) {
        const saved = readings.filter(item => item.city === city);

        if (saved.length) {
            return saved.reduce(
                (sum, item) => sum + item.temperature, 0
            ) / saved.length;
        }

        const place = regions.find(item => item.name === city);

        if (!place) {
            throw new Error("لا توجد بيانات للمنطقة.");
        }

        const data = await fetchWeather(place.lat, place.lon);

        const temperature = data.current?.temperature_2m;

        if (!Number.isFinite(temperature)) {
            throw new Error("تعذر جلب درجة حرارة " + city);
        }

        return temperature;
    }

    compareButton?.addEventListener("click", async event => {
        event.preventDefault();

        const first = cityOne.value;
        const second = cityTwo.value;

        if (!first || !second) {
            comparisonResult.textContent =
                "اختاري منطقتين لإجراء المقارنة.";
            return;
        }

        if (first === second) {
            comparisonResult.textContent =
                "اختاري منطقتين مختلفتين.";
            return;
        }

        compareButton.disabled = true;
        comparisonResult.textContent = "جاري المقارنة...";

        try {
            const [a, b] = await Promise.all([
                getCityAverage(first),
                getCityAverage(second)
            ]);

            const grid = document.createElement("div");
            grid.className = "comparison-grid";

            function makeCard(name, temperature) {
                const card = document.createElement("div");
                card.className = "comparison-card";

                const title = document.createElement("h3");
                title.textContent = name;

                const value = document.createElement("strong");
                value.textContent = temperature.toFixed(1) + "°C";

                const source = document.createElement("small");

                source.textContent = readings.some(
                    item => item.city === name
                ) ? "متوسط القراءات المسجلة" : "درجة الحرارة الحالية";

                card.append(title, value, source);

                return card;
            }

            grid.append(
                makeCard(first, a),
                makeCard(second, b)
            );

            const difference = document.createElement("div");
            difference.className = "difference";

            const title = document.createElement("h3");
            title.textContent = "الفرق بين درجتي الحرارة";

            const value = document.createElement("strong");
            value.textContent = Math.abs(a - b).toFixed(1) + "°C";

            const result = document.createElement("p");

            result.textContent = a === b
                ? "المنطقتان لهما نفس درجة الحرارة."
                : "المنطقة الأعلى حرارة هي " + (a > b ? first : second);

            difference.append(title, value, result);

            comparisonResult.innerHTML = "";
            comparisonResult.append(grid, difference);

        } catch (error) {
            comparisonResult.textContent =
                "تعذر إجراء المقارنة. تأكدي من اتصال الإنترنت وحاولي مرة أخرى.";

        } finally {
            compareButton.disabled = false;
        }
    });


    /* ==============================
       14. INITIALIZE
    ============================== */

    refreshLab();

});
