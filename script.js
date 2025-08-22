
let UNITS = "metric"; // "metric" (°C, m/s) or "imperial" (°F, mph)

// ========= DOM SELECTORS =========
const cityInput = document.getElementById("city_input");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitToggle = document.getElementById("unitToggle");
const alertBox = document.getElementById("alert");
const updatedAtEl = document.getElementById("updatedAt");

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

// ========= HELPERS =========
const iconUrl = (code) => `https://openweathermap.org/img/wn/${code}@2x.png`;
const toLocal = (ts, tzOffset) => new Date((ts + tzOffset) * 1000);
const fmtTime = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay = (d) => d.toLocaleDateString([], { weekday: "short" });

function showAlert(msg) {
  alertBox.textContent = msg;
  alertBox.hidden = false;
  setTimeout(() => (alertBox.hidden = true), 3500);
}
function setUnitsUI() {
  unitToggle.querySelectorAll(".unit").forEach(u => u.classList.remove("active"));
  unitToggle.querySelector(UNITS === "metric" ? ".metric" : ".imperial").classList.add("active");
}

// ========= API CALLS =========
async function fetchJSON(url){
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
async function getCurrentByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}`;
  return fetchJSON(url);
}
async function getCurrentByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}`;
  return fetchJSON(url);
}
async function getForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}`;
  return fetchJSON(url);
}
async function getAQI(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
  return fetchJSON(url);
}

// ========= RENDER FUNCTIONS =========
// ... (yahan tumhara render code same kaam karega jo tumne diya tha)
