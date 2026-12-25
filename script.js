
/* ==========================================
   MANAKH - CLIMATE GUARD
   COMPLETE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. SMART NAVIGATION
    ===================================== */

    const navLinks = [...document.querySelectorAll(".navbar a")];
    const header = document.querySelector(".header");
    const sections = navLinks
        .map(link => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    function setActiveLink(id) {

        navLinks.forEach(link => {

            const active =
                link.getAttribute("href") === "#" + id;

            const wasActive = link.classList.contains("active");

            link.classList.toggle("active", active);

            if (active) {
                link.setAttribute("aria-current", "page");

                if (!wasActive) {
                    link.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                        inline: "center"
                    });
                }

            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function updateActiveSection() {

        if (!sections.length) return;

        const headerHeight = header
            ? header.getBoundingClientRect().height
            : 0;

        const activationPoint = headerHeight + 100;

        let current = sections[0];

        sections.forEach(section => {

            if (
                section.getBoundingClientRect().top
                <= activationPoint
            ) {
                current = section;
            }
        });

        if (
            window.innerHeight + window.scrollY
            >= document.documentElement.scrollHeight - 5
        ) {
            current = sections[sections.length - 1];
        }

        setActiveLink(current.id);
    }

    // جميع روابط الانتقال داخل الموقع
    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const id = link.getAttribute("href").slice(1);
            const target = document.getElementById(id);

            if (!target) return;

            event.preventDefault();

            setActiveLink(id);

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            history.replaceState(null, "", "#" + id);
        });
    });

    let scrollScheduled = false;

    window.addEventListener("scroll", () => {

        if (scrollScheduled) return;

        scrollScheduled = true;

        requestAnimationFrame(() => {
            updateActiveSection();
            scrollScheduled = false;
        });

    }, { passive: true });

    window.addEventListener("resize", updateActiveSection);

    const initialSection = location.hash
        ? location.hash.slice(1)
        : "home";

    if (sections.some(section => section.id === initialSection)) {
        setActiveLink(initialSection);
    } else {
        setActiveLink("home");
    }

    setTimeout(updateActiveSection, 300);


    /* =====================================
       2. WEATHER SEARCH
    ===================================== */

    const weatherCity = document.getElementById("weatherCity");
    const weatherSearch = document.getElementById("weatherSearch");
    const weatherStatus = document.getElementById("weatherStatus");
    const weatherResult = document.getElementById("weatherResult");

    function showWeatherStatus(message, error = false) {

        weatherStatus.textContent = message;

        weatherStatus.style.color = error
            ? "#ff7777"
            : "var(--green)";
    }

    async function getWeather() {

        const city = weatherCity.value.trim();

        if (!city) {
            showWeatherStatus("من فضلك اكتبي اسم المدينة أولًا.", true);
            return;
        }

        weatherSearch.disabled = true;
        weatherSearch.textContent = "جاري البحث...";

        weatherResult.classList.add("hidden");

        try {

            const geoResponse = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`
            );

            if (!geoResponse.ok) {
                throw new Error("تعذر الاتصال بخدمة تحديد الموقع.");
            }

            const geoData = await geoResponse.json();

            if (!geoData.results || !geoData.results.length) {
                throw new Error("لم يتم العثور على المدينة.");
            }

            const place = geoData.results[0];

            const url =
                `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}` +
                `&longitude=${place.longitude}` +
                `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m` +
                `&daily=temperature_2m_max,temperature_2m_min` +
                `&timezone=auto&forecast_days=7`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("تعذر تحميل بيانات الطقس.");
            }

            const data = await response.json();
            const current = data.current;

            document.getElementById("weatherLocation").textContent =
                `${place.name}${place.country ? " - " + place.country : ""}`;

            document.getElementById("weatherTime").textContent =
                "آخر تحديث: " + current.time.replace("T", " ");

            document.getElementById("liveTemp").textContent =
                Math.round(current.temperature_2m);

            document.getElementById("liveHumidity").textContent =
                current.relative_humidity_2m;

            document.getElementById("liveWind").textContent =
                current.wind_speed_10m;

            document.getElementById("liveFeels").textContent =
                Math.round(current.apparent_temperature);

            const forecastGrid =
                document.getElementById("forecastGrid");

            forecastGrid.innerHTML = "";

            data.daily.time.forEach((day, index) => {

                const date = new Date(day + "T12:00:00");

                const dayName = date.toLocaleDateString("ar-EG", {
                    weekday: "long"
                });

                const card = document.createElement("div");
                card.className = "forecast-card";

                const title = document.createElement("p");
                title.textContent = dayName;

                const icon = document.createElement("span");
                icon.textContent = "🌤️";
                icon.style.fontSize = "30px";

                const high = document.createElement("strong");
                high.textContent =
                    Math.round(data.daily.temperature_2m_max[index]) + "°";

                const low = document.createElement("small");
                low.textContent =
                    "الصغرى: " +
                    Math.round(data.daily.temperature_2m_min[index]) + "°";

                card.append(title, icon, high, low);
                forecastGrid.appendChild(card);
            });

            weatherResult.classList.remove("hidden");

            showWeatherStatus("تم تحميل بيانات الطقس بنجاح.");

        } catch (error) {

            showWeatherStatus(error.message, true);

        } finally {

            weatherSearch.disabled = false;
            weatherSearch.textContent = "ابحث الآن";
        }
    }

    weatherSearch.addEventListener("click", getWeather);

    weatherCity.addEventListener("keydown", event => {
        if (event.key === "Enter") getWeather();
    });


    /* =====================================
       3. EXPERIMENTAL LAB - STORAGE
    ===================================== */

    const cityInput = document.getElementById("city");
    const temperatureInput = document.getElementById("temperature");
    const addReading = document.getElementById("addReading");
    const resultMessage = document.getElementById("result");
    const clearReadings = document.getElementById("clearReadings");

    const totalReadings = document.getElementById("totalReadings");
    const averageTemp = document.getElementById("averageTemp");
    const maxTemp = document.getElementById("maxTemp");
    const minTemp = document.getElementById("minTemp");
    const records = document.getElementById("records");

    let readings = [];

    try {

        readings = JSON.parse(
            localStorage.getItem("manakhReadings") || "[]"
        );

        if (!Array.isArray(readings)) {
            readings = [];
        }

        readings = readings.filter(item =>
            item &&
            typeof item.city === "string" &&
            Number.isFinite(Number(item.temperature))
        );

        readings.forEach(item => {
            item.temperature = Number(item.temperature);
        });

    } catch {
        readings = [];
    }

    let climateChart = null;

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


    /* =====================================
       4. CHART
    ===================================== */

    function createChart() {

        const canvas = document.getElementById("climateChart");

        if (!canvas || typeof Chart === "undefined") return;

        if (climateChart) {
            climateChart.destroy();
        }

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

                            font: {
                                family: "Cairo"
                            }
                        }
                    }
                },

                scales: {

                    x: {

                        ticks: {

                            color: "#b4c6b8",

                            font: {
                                family: "Cairo"
                            }
                        },

                        grid: {
                            color: "rgba(255,255,255,0.06)"
                        }
                    },

                    y: {

                        ticks: {
                            color: "#b4c6b8"
                        },

                        grid: {
                            color: "rgba(255,255,255,0.08)"
                        }
                    }
                }
            }
        });
    }


    /* =====================================
       5. UPDATE STATISTICS
    ===================================== */

    function updateStatistics() {

        const count = readings.length;

        totalReadings.textContent = count;

        if (count === 0) {

            averageTemp.textContent = "--";
            maxTemp.textContent = "--";
            minTemp.textContent = "--";

            return;
        }

        const values = readings.map(item => item.temperature);

        const average =
            values.reduce((sum, value) => sum + value, 0) / count;

        averageTemp.textContent = average.toFixed(1) + "°";

        maxTemp.textContent =
            Math.max(...values).toFixed(1) + "°";

        minTemp.textContent =
            Math.min(...values).toFixed(1) + "°";
    }


    /* =====================================
       6. DISPLAY RECORDS
    ===================================== */

    function displayRecords() {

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

            tr.append(
                cityCell,
                tempCell,
                dateCell,
                actionCell
            );

            tbody.appendChild(tr);
        });

        table.append(thead, tbody);

        records.appendChild(table);
    }


    /* =====================================
       7. COMPARISON OPTIONS
    ===================================== */

    const cityOne = document.getElementById("cityOne");
    const cityTwo = document.getElementById("cityTwo");

    const compareButton = document.getElementById("compareButton");

    const comparisonResult =
        document.getElementById("comparisonResult");

    function updateComparisonOptions() {

        const cities = [...new Set(
            readings.map(item => item.city)
        )];

        const oldOne = cityOne.value;
        const oldTwo = cityTwo.value;

        cityOne.innerHTML =
            '<option value="">اختر المنطقة</option>';

        cityTwo.innerHTML =
            '<option value="">اختر المنطقة</option>';

        cities.forEach(city => {

            const optionOne = document.createElement("option");

            optionOne.value = city;
            optionOne.textContent = city;

            const optionTwo = optionOne.cloneNode(true);

            cityOne.appendChild(optionOne);
            cityTwo.appendChild(optionTwo);
        });

        if (cities.includes(oldOne)) cityOne.value = oldOne;

        if (cities.includes(oldTwo)) cityTwo.value = oldTwo;
    }


    /* =====================================
       8. CITY AVERAGE
    ===================================== */

    function getCityAverage(city) {

        const cityReadings = readings.filter(item =>
            item.city === city
        );

        if (!cityReadings.length) return null;

        return cityReadings.reduce(
            (sum, item) => sum + item.temperature,
            0
        ) / cityReadings.length;
    }


    /* =====================================
       9. ADD NEW READING
    ===================================== */

    addReading.addEventListener("click", () => {

        const city = cityInput.value.trim();

        const temperature = Number(temperatureInput.value);

        if (!city) {

            resultMessage.textContent = "اكتبي اسم المنطقة.";

            return;
        }

        if (
            temperatureInput.value.trim() === "" ||
            !Number.isFinite(temperature)
        ) {

            resultMessage.textContent = "أدخلي درجة حرارة صحيحة.";

            return;
        }

        if (temperature < -100 || temperature > 100) {

            resultMessage.textContent = "راجعي قيمة درجة الحرارة.";

            return;
        }

        readings.push({

            city: city,

            temperature: temperature,

            date: new Date().toLocaleDateString("ar-EG")
        });

        cityInput.value = "";
        temperatureInput.value = "";

        resultMessage.textContent = "تم تسجيل القراءة بنجاح.";

        refreshLab();
    });


    /* =====================================
       10. CLEAR READINGS
    ===================================== */

    clearReadings.addEventListener("click", () => {

        if (!readings.length) {

            resultMessage.textContent =
                "لا توجد بيانات لمسحها.";

            return;
        }

        const confirmed = confirm(
            "هل أنتِ متأكدة من مسح جميع القراءات؟"
        );

        if (!confirmed) return;

        readings = [];

        resultMessage.textContent = "تم مسح القراءات.";

        comparisonResult.innerHTML = "";

        refreshLab();
    });


    /* =====================================
       11. COMPARE CITIES
    ===================================== */

    compareButton.addEventListener("click", () => {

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

        const firstAverage = getCityAverage(first);
        const secondAverage = getCityAverage(second);

        if (
            firstAverage === null ||
            secondAverage === null
        ) {

            comparisonResult.textContent =
                "لا توجد قراءات كافية للمقارنة.";

            return;
        }

        const difference = Math.abs(
            firstAverage - secondAverage
        );

        const grid = document.createElement("div");

        grid.className = "comparison-grid";

        function makeCard(title, value) {

            const card = document.createElement("div");

            card.className = "comparison-card";

            const heading = document.createElement("h3");

            heading.textContent = title;

            const strong = document.createElement("strong");

            strong.textContent = value.toFixed(1) + "°";

            card.append(heading, strong);

            return card;
        }

        grid.append(
            makeCard(first, firstAverage),
            makeCard(second, secondAverage)
        );

        const differenceBox = document.createElement("div");

        differenceBox.className = "difference";

        const differenceTitle = document.createElement("h3");

        differenceTitle.textContent = "الفرق بين المتوسطين";

        const differenceValue = document.createElement("strong");

        differenceValue.textContent = difference.toFixed(1) + "°";

        differenceBox.append(
            differenceTitle,
            differenceValue
        );

        comparisonResult.innerHTML = "";

        comparisonResult.append(
            grid,
            differenceBox
        );
    });


    /* =====================================
       12. ENVIRONMENTAL ADVICE
    ===================================== */

    const adviceText = document.getElementById("adviceText");

    function updateAdvice() {

        if (!readings.length) {

            adviceText.textContent =
                "سجل بعض القراءات لتظهر التوصيات المناسبة لبياناتك.";

            return;
        }

        const values = readings.map(item => item.temperature);

        const average =
            values.reduce((sum, value) => sum + value, 0) /
            values.length;

        if (average >= 35) {

            adviceText.textContent =
                "متوسط القراءات مرتفع. يمكن دراسة أثر الحرارة على البيئة، والاهتمام بالتشجير وترشيد استهلاك الطاقة والمياه.";

        } else if (average >= 25) {

            adviceText.textContent =
                "تشير القراءات إلى درجات حرارة دافئة. تابعي التغيرات بين المناطق واهتمي بالمساحات الخضراء.";

        } else if (average >= 15) {

            adviceText.textContent =
                "متوسط درجات الحرارة معتدل نسبيًا. استمري في تسجيل البيانات لملاحظة التغيرات.";

        } else {

            adviceText.textContent =
                "متوسط درجات الحرارة منخفض نسبيًا. قارني القراءات بين الأيام والمناطق لفهم الاختلافات.";
        }
    }


    /* =====================================
       13. REFRESH LAB
    ===================================== */

    function refreshLab() {

        saveReadings();

        updateStatistics();

        displayRecords();

        updateComparisonOptions();

        createChart();

        updateAdvice();
    }


    /* =====================================
       14. INITIALIZE WEBSITE
    ===================================== */

    refreshLab();

    updateActiveSection();

    console.log("🌍 MANAKH - CLIMATE GUARD READY");

});
