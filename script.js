const ownerName = "Akshayaa M";
document.getElementById("owner-name").textContent = ownerName;
document.getElementById("owner-name-footer").textContent = ownerName;

const searchBtn = document.getElementById("search-btn");
const locBtn = document.getElementById("loc-btn");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");
const forecastEl = document.getElementById("forecast");

// Event listeners
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeatherByCity(city);
});

locBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        fetchWeatherByCoords(latitude, longitude);
      },
      () => alert("Location access denied")
    );
  } else {
    alert("Geolocation not supported");
  }
});

// Fetch weather by coordinates
async function fetchWeatherByCoords(lat, lon) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&current_weather=true&timezone=auto`;
    const res = await fetch(url);
    const data = await res.json();
    renderWeather(data, `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`);
  } catch (e) {
    alert("Error fetching weather data");
  }
}

// Fetch weather by city name
async function fetchWeatherByCity(city) {
  try {
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoRes = await fetch(geoURL);
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      alert("City not found");
      return;
    }
    const { latitude, longitude, name, country } = geoData.results[0];
    const placeName = `${name}, ${country}`;
    fetchWeatherByCoords(latitude, longitude).then(() => renderPlaceName(placeName));
  } catch (e) {
    alert("Error fetching city data");
  }
}

function renderPlaceName(place) {
  const placeEl = document.createElement("div");
  placeEl.textContent = place;
  weatherCard.appendChild(placeEl);
}

// Render weather and safety tips
function renderWeather(data, placeName) {
  const cw = data.current_weather;
  const daily = data.daily || {};

  if (!cw) {
    weatherCard.innerHTML = '<div class="error">No current weather available.</div>';
    forecastEl.innerHTML = "";
    return;
  }

  const tempC = Math.round(cw.temperature);
  const wind = Math.round(cw.windspeed);
  const code = cw.weathercode;
  const icon = weatherCodeToEmoji(code);
  const desc = weatherCodeToText(code);

  weatherCard.innerHTML = `
    <div class="current">
      <div>
        <div class="temp">${tempC}&deg;C</div>
        <div class="desc">${desc}</div>
        <div class="meta">Wind: ${wind} km/h</div>
      </div>
      <div class="icon">${icon}</div>
    </div>
    <div class="place">${placeName || ""}</div>
  `;

  // Forecast rendering
  forecastEl.innerHTML = "";
  if (daily.time && daily.time.length) {
    for (let i = 0; i < daily.time.length; i++) {
      const dateStr = daily.time[i];
      const max = daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[i]) : "-";
      const min = daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[i]) : "-";
      const wcode = daily.weathercode ? daily.weathercode[i] : code;
      const dayName = new Date(dateStr + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });
      const ico = weatherCodeToEmoji(wcode);

      const card = document.createElement("div");
      card.className = "forecast-day";
      card.innerHTML = `
        <div class="day">${dayName}</div>
        <div class="ico">${ico}</div>
        <div class="temps">${max}° / ${min}°</div>
      `;
      forecastEl.appendChild(card);
    }
  }

  // Show weather safety tips
  renderSafetyTips(code, tempC);
}

// Weather code helpers
function weatherCodeToEmoji(code) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 80, 81, 82].includes(code)) return "🌧️";
  if ([61, 63, 65, 66, 67].includes(code)) return "🌦️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "ℹ️";
}

function weatherCodeToText(code) {
  const map = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    66: "Freezing drizzle", 67: "Freezing rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail"
  };
  return map[code] || "Unknown";
}

// Dynamic Do's & Don'ts generator
function renderSafetyTips(code, temp) {
  const dosList = document.getElementById("dos-list");
  const dontsList = document.getElementById("donts-list");
  dosList.innerHTML = "";
  dontsList.innerHTML = "";

  let dos = [];
  let donts = [];

  if (code === 0 || code === 1 || code === 2) {
    // Sunny or hot
    dos = ["Stay hydrated 💧", "Wear sunglasses and light clothes 🕶️"];
    donts = ["Avoid going out during peak sun hours ☀️", "Don't forget sunscreen"];
  } else if ([61, 63, 65, 80, 81, 82].includes(code)) {
    // Rainy
    dos = ["Carry an umbrella ☂️", "Wear waterproof shoes"];
    donts = ["Avoid walking in flood-prone areas", "Don’t leave windows open"];
  } else if ([71, 73, 75, 85, 86].includes(code)) {
    // Snowy
    dos = ["Wear warm clothes 🧤", "Drive carefully on icy roads"];
    donts = ["Avoid unnecessary travel", "Don’t walk on frozen surfaces"];
  } else if ([95, 96, 99].includes(code)) {
    // Thunderstorm
    dos = ["Stay indoors ⚡", "Unplug electronic devices"];
    donts = ["Avoid open areas", "Don’t stand under trees"];
  } else if ([45, 48].includes(code)) {
    // Fog
    dos = ["Use fog lights when driving", "Move slowly and carefully"];
    donts = ["Don’t overspeed", "Avoid unnecessary travel"];
  } else if (temp > 35) {
    // Very hot
    dos = ["Stay hydrated 💧", "Take rest indoors"];
    donts = ["Avoid going outside during noon", "Don’t skip sunscreen"];
  } else if (temp < 10) {
    // Very cold
    dos = ["Wear layers of warm clothes", "Drink hot fluids"];
    donts = ["Don’t stay outdoors too long", "Avoid cold beverages"];
  } else {
    dos = ["Enjoy your day 🌈"];
    donts = ["Stay alert for weather changes"];
  }

  // Render lists
  dos.forEach(d => {
    const li = document.createElement("li");
    li.textContent = d;
    dosList.appendChild(li);
  });

  donts.forEach(d => {
    const li = document.createElement("li");
    li.textContent = d;
    dontsList.appendChild(li);
  });
}
