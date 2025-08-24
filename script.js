// ========= CONFIG =========
const API_KEY = "fa2d14880e263101219d9beb95235261"; // from .env
let UNITS = "metric";

// ========= SELECTORS =========
const cityInput = document.getElementById("city_input");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitToggle = document.getElementById("unitToggle");
const alertBox = document.getElementById("alert");

const placeName = document.getElementById("placeName");
const country = document.getElementById("country");
const currentIcon = document.getElementById("currentIcon");
const currentTemp = document.getElementById("currentTemp");
const currentDesc = document.getElementById("currentDesc");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const clouds = document.getElementById("clouds");
const aqi = document.getElementById("aqi");

const hourlyWrap = document.getElementById("hourly");
const dailyWrap = document.getElementById("daily");
const updatedAtEl = document.getElementById("updatedAt");

// ========= HELPERS =========
function iconUrl(code) {
  return `https://openweathermap.org/img/wn/${code}@2x.png`;
}
function toLocal(unix, tz) {
  return new Date((unix + tz) * 1000);
}
function fmtTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function fmtDay(date) {
  return date.toLocaleDateString([], { weekday: "short" });
}
function showAlert(msg) {
  alertBox.textContent = msg;
  alertBox.hidden = false;
  setTimeout(() => (alertBox.hidden = true), 3000);
}
function setUnitsUI() {
  document.querySelectorAll(".unit").forEach((u) => {
    u.classList.toggle("active", u.dataset.unit === UNITS);
  });
}

// ========= API CALLS =========
async function getCurrentByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${UNITS}`;
  return fetch(url).then((r) => r.json());
}
async function getCurrentByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}`;
  return fetch(url).then((r) => r.json());
}
async function getForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}`;
  return fetch(url).then((r) => r.json());
}
async function getAQI(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
  return fetch(url).then((r) => r.json());
}

// ========= RENDER FUNCTIONS =========
function renderCurrent(data) {
  if (!data || data.cod !== 200) return showAlert("City not found!");

  placeName.textContent = data.name || "—";
  country.textContent = data.sys?.country || "—";
  currentIcon.src = iconUrl(data.weather?.[0]?.icon);
  currentTemp.textContent = `${Math.round(data.main?.temp)}°`;
  currentDesc.textContent = data.weather?.[0]?.description || "—";

  feelsLike.textContent = `Feels Like: ${Math.round(data.main?.feels_like)}°`;
  humidity.textContent = `Humidity: ${data.main?.humidity}%`;
  wind.textContent = `Wind: ${data.wind?.speed} ${UNITS === "metric" ? "m/s" : "mph"}`;
  pressure.textContent = `${data.main?.pressure} hPa`;
  visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;

  sunrise.textContent = fmtTime(toLocal(data.sys.sunrise, data.timezone));
  sunset.textContent = fmtTime(toLocal(data.sys.sunset, data.timezone));
  clouds.textContent = `${data.clouds?.all}%`;

  updatedAtEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}

function renderForecast(forecast) {
  hourlyWrap.innerHTML = "";
  dailyWrap.innerHTML = "";

  // Hourly (next 24h)
  forecast.list.slice(0, 8).forEach((h) => {
    const d = toLocal(h.dt, forecast.city.timezone);
    hourlyWrap.innerHTML += `
      <div class="hourly-item">
        <div class="hour">${fmtTime(d)}</div>
        <img src="${iconUrl(h.weather[0].icon)}"/>
        <div class="hourly-temp">${Math.round(h.main.temp)}°</div>
      </div>`;
  });

  // Daily (5 days)
  const days = {};
  forecast.list.forEach((h) => {
    const day = fmtDay(toLocal(h.dt, forecast.city.timezone));
    if (!days[day]) days[day] = [];
    days[day].push(h.main.temp);
  });

  Object.keys(days).slice(0, 5).forEach((day) => {
    const temps = days[day];
    dailyWrap.innerHTML += `
      <div class="daily-item">
        <span class="day">${day}</span>
        <span class="range">${Math.min(...temps)}° - ${Math.max(...temps)}°</span>
      </div>`;
  });
}

function renderAQI(data) {
  if (!data?.list?.length) return;
  const aqiVal = data.list[0].main.aqi;
  const map = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
  aqi.textContent = map[aqiVal - 1];
}

// ========= EVENTS =========
searchBtn.onclick = async () => {
  const city = cityInput.value.trim();
  if (!city) return showAlert("Enter a city name!");
  try {
    const current = await getCurrentByCity(city);
    renderCurrent(current);

    const forecast = await getForecast(current.coord.lat, current.coord.lon);
    renderForecast(forecast);

    const air = await getAQI(current.coord.lat, current.coord.lon);
    renderAQI(air);
  } catch {
    showAlert("Error fetching data!");
  }
};

locationBtn.onclick = () => {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const { latitude, longitude } = pos.coords;
      const current = await getCurrentByCoords(latitude, longitude);
      renderCurrent(current);

      const forecast = await getForecast(latitude, longitude);
      renderForecast(forecast);

      const air = await getAQI(latitude, longitude);
      renderAQI(air);
    } catch {
      showAlert("Error fetching location weather!");
    }
  });
};

unitToggle.onclick = () => {
  UNITS = UNITS === "metric" ? "imperial" : "metric";
  setUnitsUI();
  searchBtn.click(); // reload current city
};
