// ===============================
// 🌍 CONFIG
// ===============================
const geoURL = "https://geocoding-api.open-meteo.com/v1/search";
const weatherURL = "https://api.open-meteo.com/v1/forecast";

// 📍 Coordenadas seguras (fallback RD)
const ciudadesRD = {
    "santo domingo": { lat: 18.48, lon: -69.90 },
    "santiago": { lat: 19.45, lon: -70.70 },
    "la romana": { lat: 18.43, lon: -68.97 },
    "punta cana": { lat: 18.56, lon: -68.37 },
    "higuey": { lat: 18.61, lon: -68.71 }
};

// ===============================
// 🔍 BUSCAR CLIMA
// ===============================
async function getWeather() {
    const cityInput = document.getElementById("cityInput");
    const city = cityInput.value.trim();

    if (!city) {
        alert("Escribe una ciudad");
        return;
    }

    const cityLower = city.toLowerCase();

    // 🔥 1. Si está en RD (seguro)
    if (ciudadesRD[cityLower]) {
        const { lat, lon } = ciudadesRD[cityLower];
        fetchWeather(lat, lon, city);
        return;
    }

    try {
        // 🔥 2. Buscar con país forzado
        const geoRes = await fetch(
            `${geoURL}?name=${city},Dominican Republic&count=1&language=es`
        );
        const geoData = await geoRes.json();

        // 🔥 Validación fuerte
        if (!geoData.results || geoData.results.length === 0) {
            alert("Ciudad no encontrada");
            return;
        }

        const { latitude, longitude, name } = geoData.results[0];

        fetchWeather(latitude, longitude, name);

    } catch (error) {
        console.error(error);
        alert("Error al buscar ciudad");
    }
}

// ===============================
// ⚡ BOTONES RÁPIDOS
// ===============================
function quickSearch(city) {
    document.getElementById("cityInput").value = city;
    getWeather();
}

// ===============================
// 📍 UBICACIÓN ACTUAL
// ===============================
function getMyLocation() {
    if (!navigator.geolocation) {
        alert("Tu navegador no soporta ubicación");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => {
            fetchWeather(pos.coords.latitude, pos.coords.longitude, "Tu ubicación");
        },
        () => alert("No se pudo obtener ubicación")
    );
}

// ===============================
// ☁️ OBTENER CLIMA
// ===============================
async function fetchWeather(lat, lon, cityName) {
    try {
        const res = await fetch(
            `${weatherURL}?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );

        const data = await res.json();

        if (!data.current_weather) {
            alert("Error al obtener clima");
            return;
        }

        const w = data.current_weather;

        // UI
        document.getElementById("cityName").innerText = cityName;
        document.getElementById("temperature").innerText = w.temperature + "°C";
        document.getElementById("wind").innerText = w.windspeed + " km/h";
        document.getElementById("description").innerText = getDesc(w.weathercode);
        document.getElementById("weatherIcon").src = getIcon(w.weathercode);

        // Pronóstico
        renderForecast(data);

    } catch (error) {
        console.error(error);
        alert("Error al obtener clima");
    }
}

// ===============================
// 📊 PRONÓSTICO
// ===============================
function renderForecast(data) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = "";

    if (!data.daily) return;

    data.daily.time.forEach((day, i) => {
        const div = document.createElement("div");
        div.className = "forecast-card";

        div.innerHTML = `
            <p>${formatDate(day)}</p>
            <p>⬆ ${data.daily.temperature_2m_max[i]}°C</p>
            <p>⬇ ${data.daily.temperature_2m_min[i]}°C</p>
        `;

        container.appendChild(div);
    });
}

// ===============================
// 📅 FORMATO FECHA
// ===============================
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("es-ES", {
        weekday: "short",
        day: "numeric"
    });
}

// ===============================
// 🌤️ DESCRIPCIÓN
// ===============================
function getDesc(code) {
    if (code === 0) return "Despejado ☀️";
    if (code <= 3) return "Parcialmente nublado ⛅";
    if (code <= 48) return "Nublado ☁️";
    if (code <= 67) return "Lluvia 🌧️";
    if (code <= 99) return "Tormenta ⛈️";
    return "Clima variable";
}

// ===============================
// 🖼️ ICONOS
// ===============================
function getIcon(code) {
    if (code === 0) return "https://cdn-icons-png.flaticon.com/512/869/869869.png";
    if (code <= 3) return "https://cdn-icons-png.flaticon.com/512/1163/1163661.png";
    if (code <= 48) return "https://cdn-icons-png.flaticon.com/512/414/414825.png";
    if (code <= 67) return "https://cdn-icons-png.flaticon.com/512/1163/1163624.png";
    return "https://cdn-icons-png.flaticon.com/512/1146/1146860.png";
}

// ===============================
// ⌨️ ENTER
// ===============================
document.getElementById("cityInput").addEventListener("keypress", e => {
    if (e.key === "Enter") getWeather();
});

// ===============================
// 🔄 AUTO ACTUALIZA
// ===============================
setInterval(() => {
    const city = document.getElementById("cityInput").value.trim();
    if (city) getWeather();
}, 60000);