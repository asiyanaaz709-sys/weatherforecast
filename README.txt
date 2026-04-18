# Weather Forecast Web App

A visually stunning, fully functional weather forecast application built with React, featuring a dark glass-morphism design and live weather data from Open-Meteo APIs.

## Features

### Core Functionality
- **City Search**: Debounced search with autocomplete suggestions using Open-Meteo Geocoding API
- **Current Weather**: Temperature, feels-like, weather condition with animated SVG icons, wind, humidity, UV index, visibility, pressure, sunrise/sunset times
- **7-Day Forecast**: Daily high/low temperatures, weather icons, precipitation probability
- **Hourly Forecast**: Next 24 hours with temperature, icons, and precipitation chance
- **Unit Toggle**: Switch between Celsius and Fahrenheit
- **Auto-Location**: Detect user's location using browser Geolocation API with reverse geocoding
- **Loading & Error States**: Skeleton loaders and friendly error messages

### Design & UX
- **Atmospheric Design**: Dark, immersive glass-morphism interface with animated background gradients
- **Typography**: DM Serif Display for temperatures, DM Sans for UI text
- **Animations**: Smooth fade-in effects, hover animations, staggered card reveals
- **Responsive**: Mobile-first design with adaptive layouts
- **Accessibility**: Proper contrast, keyboard navigation, screen reader friendly

## Technologies Used

- **React**: Hooks (useState, useEffect, useCallback, useRef)
- **APIs**:
  - Open-Meteo Weather API (free, no API key required)
  - Open-Meteo Geocoding API
  - OpenStreetMap Nominatim (for reverse geocoding)
- **Styling**: Inline CSS with CSS variables, backdrop-filter for glass effects
- **Icons**: Hand-coded inline SVG icons mapped to WMO weather codes

## How to Run

### Quick Start (No Build Required)
1. Open `index.html` in your web browser
2. The app will load with weather data for London
3. Search for cities or use "Use My Location" button

### For Development
To avoid potential CORS issues with local file access:
1. Install a simple HTTP server: `npm install -g http-server`
2. Run `http-server` in the project directory
3. Open `http://localhost:8080` in your browser

### Integrating into a React Project
1. Copy the `WeatherApp.jsx` component
2. Import it into your React app: `import WeatherApp from './WeatherApp'`
3. Render it: `<WeatherApp />`
4. Ensure you have React and ReactDOM installed

## API Usage

### Weather Data
```
GET https://api.open-meteo.com/v1/forecast
?latitude={lat}&longitude={lon}
&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,uv_index
&hourly=temperature_2m,precipitation_probability,weather_code
&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset
&wind_speed_unit=kmh&timezone=auto&forecast_days=7
```

### Geocoding
```
GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=5&language=en&format=json
```

### Reverse Geocoding (for location detection)
```
GET https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}
```

## Weather Icons

The app uses WMO weather codes mapped to custom SVG icons:
- 0: Clear (sun with rays)
- 1-3: Partly Cloudy to Overcast
- 45-48: Fog
- 51-55: Drizzle
- 61-65: Rain
- 71-75: Snow
- 95: Thunderstorm

## Browser Support

- Modern browsers with ES6+ support
- Geolocation API (optional, falls back to London)
- CSS backdrop-filter (glass effects, graceful degradation)

## Customization

### Colors
CSS variables in `:root`:
- `--bg`: Background color
- `--surface`: Card backgrounds
- `--accent`: Primary accent color
- `--text-primary`: Main text color

### Fonts
Google Fonts: DM Serif Display + DM Sans

### Weather Data
Easily modify API parameters or add new weather metrics

## License

This project uses free APIs and is provided as-is for educational and personal use.

## Credits

- Weather data: Open-Meteo (open-source weather API)
- Geocoding: Open-Meteo Geocoding API
- Reverse geocoding: OpenStreetMap Nominatim
- Fonts: Google Fonts (DM Serif Display, DM Sans)
- Icons: Custom SVG implementations