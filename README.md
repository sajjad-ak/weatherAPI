# weatherAPI

A small vanilla JavaScript weather app using the free Open-Meteo APIs.

## Features

- Search weather by city name.
- Shows temperature, humidity, wind speed, feels-like temperature, condition text, and weather icon.
- Handles incorrect city names and failed requests.
- Uses the Geolocation API for current-location weather.
- Changes the page background based on the current weather condition.

## Run

Open `index.html` in a browser, or serve the folder locally:

```powershell
python -m http.server 8000
```

Then visit:

```text
http://127.0.0.1:8000
```

Geolocation works best from `localhost` or `https` origins.
