const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const locationButton = document.querySelector("#locationButton");
const weatherResult = document.querySelector("#weatherResult");
const message = document.querySelector("#message");
const statusPill = document.querySelector("#statusPill");

const cityName = document.querySelector("#cityName");
const conditionText = document.querySelector("#conditionText");
const weatherIcon = document.querySelector("#weatherIcon");
const temperature = document.querySelector("#temperature");
const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#windSpeed");
const feelsLike = document.querySelector("#feelsLike");

const weatherCodes = {
  0: { label: "Sunny", icon: "☀️", theme: "clear" },
  1: { label: "Mostly sunny", icon: "☀️", theme: "clear" },
  2: { label: "Partly cloudy", icon: "☁️", theme: "cloudy" },
  3: { label: "Cloudy", icon: "☁️", theme: "cloudy" },
  45: { label: "Foggy", icon: "☁️", theme: "fog" },
  48: { label: "Rime fog", icon: "☁️", theme: "fog" },
  51: { label: "Light drizzle", icon: "🌧️", theme: "rainy" },
  53: { label: "Drizzle", icon: "🌧️", theme: "rainy" },
  55: { label: "Heavy drizzle", icon: "🌧️", theme: "rainy" },
  61: { label: "Light rain", icon: "🌧️", theme: "rainy" },
  63: { label: "Rainy", icon: "🌧️", theme: "rainy" },
  65: { label: "Heavy rain", icon: "🌧️", theme: "rainy" },
  71: { label: "Light snow", icon: "☁️", theme: "snow" },
  73: { label: "Snowy", icon: "☁️", theme: "snow" },
  75: { label: "Heavy snow", icon: "☁️", theme: "snow" },
  80: { label: "Rain showers", icon: "🌧️", theme: "rainy" },
  81: { label: "Rain showers", icon: "🌧️", theme: "rainy" },
  82: { label: "Heavy showers", icon: "🌧️", theme: "rainy" },
  95: { label: "Thunderstorm", icon: "🌧️", theme: "storm" },
  96: { label: "Thunderstorm with hail", icon: "🌧️", theme: "storm" },
  99: { label: "Severe thunderstorm", icon: "🌧️", theme: "storm" }
};

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = cityInput.value.trim();
  if (!query) {
    showError("Please enter a city name.");
    return;
  }

  await fetchWeatherByCity(query);
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation is not available in this browser.");
    return;
  }

  setLoading(true, "Finding");
  message.textContent = "Checking your location...";
  message.classList.remove("error");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      await fetchWeather({ latitude, longitude, name: "Your location" });
    },
    () => {
      setLoading(false);
      showError("Location access was denied or unavailable.");
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 }
  );
});

async function fetchWeatherByCity(query) {
  try {
    setLoading(true, "Searching");
    clearMessage();

    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.search = new URLSearchParams({
      name: query,
      count: "1",
      language: "en",
      format: "json"
    }).toString();

    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
      throw new Error("Could not search for that city.");
    }

    const geoData = await geoResponse.json();
    const place = geoData.results?.[0];

    if (!place) {
      showError("City not found. Check the spelling and try again.");
      return;
    }

    const displayName = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    await fetchWeather({
      latitude: place.latitude,
      longitude: place.longitude,
      name: displayName
    });
  } catch (error) {
    showError(error.message || "Something went wrong while searching.");
  } finally {
    setLoading(false);
  }
}

async function fetchWeather(place) {
  try {
    setLoading(true, "Loading");

    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      timezone: "auto"
    }).toString();

    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) {
      throw new Error("Weather data is not available right now.");
    }

    const weatherData = await weatherResponse.json();
    updateWeather(place.name, weatherData.current);
    clearMessage();
  } catch (error) {
    showError(error.message || "Could not load weather details.");
  } finally {
    setLoading(false);
  }
}

function updateWeather(name, current) {
  const code = current.weather_code;
  const weather = weatherCodes[code] || { label: "Weather update", icon: "☁️", theme: "cloudy" };

  document.body.dataset.weather = weather.theme;
  cityName.textContent = name;
  conditionText.textContent = weather.label;
  weatherIcon.textContent = weather.icon;
  temperature.textContent = Math.round(current.temperature_2m);
  humidity.textContent = `${current.relative_humidity_2m}%`;
  windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
  weatherResult.hidden = false;
}

function setLoading(isLoading, label = "Ready") {
  searchForm.querySelector("button").disabled = isLoading;
  locationButton.disabled = isLoading;
  statusPill.textContent = isLoading ? label : "Ready";
}

function showError(text) {
  weatherResult.hidden = true;
  message.textContent = text;
  message.classList.add("error");
}

function clearMessage() {
  message.textContent = "";
  message.classList.remove("error");
}
