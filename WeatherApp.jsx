import React, { useState, useEffect, useCallback, useRef } from 'react';

function WeatherApp() {
  const [city, setCity] = useState('London');
  const [suggestions, setSuggestions] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [units, setUnits] = useState('celsius');
  const [location, setLocation] = useState({ lat: 51.5074, lon: -0.1278 });
  const debounceRef = useRef(null);

  useEffect(() => {
    getLocation();
  }, []);

  useEffect(() => {
    if (location) {
      fetchWeather(location.lat, location.lon);
    }
  }, [location]);

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await res.json();
            const cityName = data.address?.city || data.address?.town || data.address?.village || 'Your Location';
            setCity(cityName);
            setLocation({ lat: latitude, lon: longitude });
          } catch {
            setLocation({ lat: latitude, lon: longitude });
            setCity('Your Location');
          }
        },
        () => {
          // fallback to London
          setLocation({ lat: 51.5074, lon: -0.1278 });
          setCity('London');
        }
      );
    } else {
      setLocation({ lat: 51.5074, lon: -0.1278 });
      setCity('London');
    }
  };

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
      const data = await res.json();
      setSuggestions(data.results || []);
    } catch {
      setSuggestions([]);
    }
  };

  const debouncedFetchSuggestions = useCallback((query) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(query), 300);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setCity(value);
    debouncedFetchSuggestions(value);
  };

  const handleSelectCity = (selected) => {
    setCity(`${selected.name}, ${selected.country}${selected.admin1 ? ` (${selected.admin1})` : ''}`);
    setLocation({ lat: selected.latitude, lon: selected.longitude });
    setSuggestions([]);
  };

  const fetchWeather = async (lat, lon) => {
    setLoading(true);
    setError('');
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,uv_index&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&wind_speed_unit=kmh&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setWeatherData(data);
    } catch (err) {
      setError('Failed to fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleUnits = () => {
    setUnits(prev => prev === 'celsius' ? 'fahrenheit' : 'celsius');
  };

  const convertTemp = (temp) => {
    return units === 'fahrenheit' ? (temp * 9/5) + 32 : temp;
  };

  const getWeatherInfo = (code) => {
    const mappings = {
      0: { label: 'Clear', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#fbbf24"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="#fbbf24" stroke-width="2"/></svg>' },
      1: { label: 'Mainly Clear', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#fbbf24"/><path d="M12 2v2M12 14v2M6.34 6.34l1.41 1.41M16.24 16.24l1.41 1.41M2 12h2M18 12h2M6.34 17.66l1.41-1.41M16.24 7.76l1.41-1.41" stroke="#fbbf24" stroke-width="2"/><path d="M8 20h8" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>' },
      2: { label: 'Partly Cloudy', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#fbbf24"/><path d="M12 2v2M12 14v2M6.34 6.34l1.41 1.41M16.24 16.24l1.41 1.41M2 12h2M18 12h2M6.34 17.66l1.41-1.41M16.24 7.76l1.41-1.41" stroke="#fbbf24" stroke-width="2"/><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/></svg>' },
      3: { label: 'Overcast', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>' },
      45: { label: 'Fog', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M2 20h20M4 16h16M6 12h12M8 8h8" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>' },
      48: { label: 'Depositing Rime Fog', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M2 20h20M4 16h16M6 12h12M8 8h8" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>' },
      51: { label: 'Light Drizzle', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="1" fill="#3b82f6"/><circle cx="12" cy="22" r="1" fill="#3b82f6"/><circle cx="16" cy="22" r="1" fill="#3b82f6"/></svg>' },
      53: { label: 'Moderate Drizzle', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="1.5" fill="#3b82f6"/><circle cx="12" cy="22" r="1.5" fill="#3b82f6"/><circle cx="16" cy="22" r="1.5" fill="#3b82f6"/></svg>' },
      55: { label: 'Dense Drizzle', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="2" fill="#3b82f6"/><circle cx="12" cy="22" r="2" fill="#3b82f6"/><circle cx="16" cy="22" r="2" fill="#3b82f6"/></svg>' },
      61: { label: 'Slight Rain', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><path d="M8 22v4M12 22v4M16 22v4" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/></svg>' },
      63: { label: 'Moderate Rain', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><path d="M8 22v6M12 22v6M16 22v6" stroke="#3b82f6" stroke-width="3" stroke-linecap="round"/></svg>' },
      65: { label: 'Heavy Rain', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><path d="M8 22v8M12 22v8M16 22v8" stroke="#3b82f6" stroke-width="4" stroke-linecap="round"/></svg>' },
      71: { label: 'Slight Snow', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="2" fill="#e2e8f0"/><circle cx="12" cy="22" r="2" fill="#e2e8f0"/><circle cx="16" cy="22" r="2" fill="#e2e8f0"/></svg>' },
      73: { label: 'Moderate Snow', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="3" fill="#e2e8f0"/><circle cx="12" cy="22" r="3" fill="#e2e8f0"/><circle cx="16" cy="22" r="3" fill="#e2e8f0"/></svg>' },
      75: { label: 'Heavy Snow', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 0 0 8H8a4 4 0 0 0 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="4" fill="#e2e8f0"/><circle cx="12" cy="22" r="22" r="4" fill="#e2e8f0"/><circle cx="16" cy="22" r="4" fill="#e2e8f0"/></svg>' },
      95: { label: 'Thunderstorm', icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M8 18h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z" fill="#64748b"/><path d="M12 14a6 6 0 0 0-6-6" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><path d="M10 22l2 4M14 22l-2 4" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><path d="M8 22v4M12 22v4M16 22v4" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/></svg>' },
    };
    return mappings[code] || mappings[0];
  };

  const formatTime = (timeStr) => {
    const date = new Date(timeStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getWindDirection = (deg) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(deg / 22.5) % 16];
  };

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Serif+Display:wght@400&display=swap');
        :root {
          --bg: #05080f;
          --surface: rgba(255,255,255,0.05);
          --surface-border: rgba(255,255,255,0.1);
          --accent: #60a5fa;
          --accent-warm: #fb923c;
          --text-primary: #f0f4ff;
          --text-secondary: #94a3b8;
        }
        * {
          box-sizing: border-box;
        }
        body {
          margin: 0;
          font-family: 'DM Sans', sans-serif;
          background: var(--bg);
          color: var(--text-primary);
          animation: bgShift 20s infinite ease-in-out;
        }
        @keyframes bgShift {
          0%, 100% { background: linear-gradient(135deg, #05080f, #1e1b4b); }
          50% { background: linear-gradient(135deg, #1e1b4b, #312e81); }
        }
        .app {
          max-width: 1100px;
          margin: 0 auto;
          padding: 20px;
          animation: fadeIn 0.5s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .search {
          position: relative;
          margin-bottom: 20px;
        }
        .search input {
          width: 100%;
          padding: 15px 50px 15px 20px;
          border: 1px solid var(--surface-border);
          border-radius: 50px;
          background: var(--surface);
          backdrop-filter: blur(16px);
          color: var(--text-primary);
          font-size: 16px;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .search input:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.2);
        }
        .search::after {
          content: '🔍';
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }
        .suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: var(--surface);
          backdrop-filter: blur(16px);
          border: 1px solid var(--surface-border);
          border-radius: 10px;
          z-index: 10;
          max-height: 200px;
          overflow-y: auto;
        }
        .suggestion {
          padding: 10px 20px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .suggestion:hover {
          background: rgba(255,255,255,0.1);
        }
        .controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .unit-toggle {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: 20px;
          padding: 5px;
          cursor: pointer;
          backdrop-filter: blur(16px);
        }
        .location-btn {
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 20px;
          padding: 10px 20px;
          cursor: pointer;
          font-size: 14px;
        }
        .loading {
          text-align: center;
          padding: 50px;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .error {
          text-align: center;
          padding: 50px;
          color: #ef4444;
        }
        .main {
          display: flex;
          gap: 20px;
          margin-bottom: 40px;
        }
        .current {
          flex: 3;
          background: var(--surface);
          backdrop-filter: blur(16px);
          border: 1px solid var(--surface-border);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          animation: fadeIn 0.5s ease 0.1s both;
        }
        .current h1 {
          margin: 0 0 10px 0;
          font-size: 1.5rem;
          color: var(--text-secondary);
        }
        .temp {
          font-family: 'DM Serif Display', serif;
          font-size: 5rem;
          margin: 0;
          font-weight: 400;
        }
        .condition {
          font-size: 1.5rem;
          margin: 10px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .feels-like {
          color: var(--text-secondary);
          margin: 10px 0;
        }
        .details {
          flex: 2;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
        }
        .card {
          background: var(--surface);
          backdrop-filter: blur(16px);
          border: 1px solid var(--surface-border);
          border-radius: 15px;
          padding: 20px;
          text-align: center;
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          transition: transform 0.3s, border-color 0.3s;
          animation: fadeIn 0.5s ease calc(var(--delay, 0) * 0.1s) both;
        }
        .card:hover {
          transform: scale(1.03);
          border-color: var(--accent);
        }
        .card-icon {
          font-size: 2rem;
          margin-bottom: 10px;
        }
        .card-value {
          font-size: 1.5rem;
          font-weight: 500;
        }
        .card-label {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .forecast {
          background: var(--surface);
          backdrop-filter: blur(16px);
          border: 1px solid var(--surface-border);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          animation: fadeIn 0.5s ease 0.3s both;
        }
        .forecast h2 {
          margin: 0 0 20px 0;
          font-size: 1.5rem;
        }
        .hourly {
          display: flex;
          overflow-x: auto;
          gap: 15px;
          padding-bottom: 10px;
        }
        .hour {
          min-width: 80px;
          text-align: center;
          background: rgba(255,255,255,0.02);
          border-radius: 10px;
          padding: 15px 10px;
        }
        .hour-time {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 5px;
        }
        .hour-icon {
          margin: 5px 0;
        }
        .hour-temp {
          font-weight: 500;
        }
        .hour-precip {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .daily {
          display: flex;
          gap: 15px;
          overflow-x: auto;
          padding-bottom: 10px;
        }
        .day {
          min-width: 120px;
          text-align: center;
          background: rgba(255,255,255,0.02);
          border-radius: 10px;
          padding: 15px 10px;
        }
        .day-name {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 5px;
        }
        .day-icon {
          margin: 5px 0;
        }
        .day-temps {
          font-weight: 500;
          margin: 5px 0;
        }
        .day-precip {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        @media (max-width: 768px) {
          .main {
            flex-direction: column;
          }
          .details {
            grid-template-columns: repeat(2, 1fr);
          }
          .temp {
            font-size: 4rem;
          }
        }
      `}</style>
      <div className="search">
        <input
          type="text"
          value={city}
          onChange={handleSearchChange}
          placeholder="Search for a city..."
        />
        {suggestions.length > 0 && (
          <div className="suggestions">
            {suggestions.map((s, i) => (
              <div key={i} className="suggestion" onClick={() => handleSelectCity(s)}>
                {s.name}, {s.country}{s.admin1 ? ` (${s.admin1})` : ''}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="controls">
        <button className="unit-toggle" onClick={toggleUnits}>
          {units === 'celsius' ? '°F' : '°C'}
        </button>
        <button className="location-btn" onClick={getLocation}>
          📍 Use My Location
        </button>
      </div>
      {loading && <div className="loading">Loading weather data...</div>}
      {error && <div className="error">{error}</div>}
      {weatherData && !loading && (
        <>
          <div className="main">
            <div className="current">
              <h1>{city}</h1>
              <div className="temp">{Math.round(convertTemp(weatherData.current.temperature_2m))}°</div>
              <div className="condition">
                <span dangerouslySetInnerHTML={{ __html: getWeatherInfo(weatherData.current.weather_code).icon }} />
                {getWeatherInfo(weatherData.current.weather_code).label}
              </div>
              <div className="feels-like">Feels like {Math.round(convertTemp(weatherData.current.apparent_temperature))}°</div>
            </div>
            <div className="details">
              <div className="card" style={{ '--delay': 1 }}>
                <div className="card-icon">💧</div>
                <div className="card-value">{weatherData.current.relative_humidity_2m}%</div>
                <div className="card-label">Humidity</div>
              </div>
              <div className="card" style={{ '--delay': 2 }}>
                <div className="card-icon">💨</div>
                <div className="card-value">{weatherData.current.wind_speed_10m} km/h</div>
                <div className="card-label">Wind Speed</div>
              </div>
              <div className="card" style={{ '--delay': 3 }}>
                <div className="card-icon">☀️</div>
                <div className="card-value">{weatherData.current.uv_index}</div>
                <div className="card-label">UV Index</div>
              </div>
              <div className="card" style={{ '--delay': 4 }}>
                <div className="card-icon">👁️</div>
                <div className="card-value">{Math.round(weatherData.current.visibility / 1000)} km</div>
                <div className="card-label">Visibility</div>
              </div>
              <div className="card" style={{ '--delay': 5 }}>
                <div className="card-icon">📊</div>
                <div className="card-value">{Math.round(weatherData.current.surface_pressure)} hPa</div>
                <div className="card-label">Pressure</div>
              </div>
              <div className="card" style={{ '--delay': 9 }}>
                <div className="card-icon">🧭</div>
                <div className="card-value">{getWindDirection(weatherData.current.wind_direction_10m)}</div>
                <div className="card-label">Wind Direction</div>
              </div>
              <div className="card" style={{ '--delay': 6 }}>
                <div className="card-icon">🌅</div>
                <div className="card-value">{formatTime(weatherData.daily.sunrise[0])}</div>
                <div className="card-label">Sunrise</div>
              </div>
              <div className="card" style={{ '--delay': 7 }}>
                <div className="card-icon">🌇</div>
                <div className="card-value">{formatTime(weatherData.daily.sunset[0])}</div>
                <div className="card-label">Sunset</div>
              </div>
              <div className="card" style={{ '--delay': 8 }}>
                <div className="card-icon">🌧️</div>
                <div className="card-value">{weatherData.current.precipitation} mm</div>
                <div className="card-label">Precipitation</div>
              </div>
            </div>
          </div>
          <div className="forecast">
            <h2>Next 24 Hours</h2>
            <div className="hourly">
              {weatherData.hourly.temperature_2m.slice(0, 24).map((temp, i) => (
                <div key={i} className="hour">
                  <div className="hour-time">{new Date(weatherData.hourly.time[i]).getHours()}:00</div>
                  <div className="hour-icon" dangerouslySetInnerHTML={{ __html: getWeatherInfo(weatherData.hourly.weather_code[i]).icon }} />
                  <div className="hour-temp">{Math.round(convertTemp(temp))}°</div>
                  <div className="hour-precip">{weatherData.hourly.precipitation_probability[i]}%</div>
                </div>
              ))}
            </div>
            <h2>7-Day Forecast</h2>
            <div className="daily">
              {weatherData.daily.temperature_2m_max.map((max, i) => (
                <div key={i} className="day">
                  <div className="day-name">{formatDay(weatherData.daily.time[i])}</div>
                  <div className="day-icon" dangerouslySetInnerHTML={{ __html: getWeatherInfo(weatherData.daily.weather_code[i]).icon }} />
                  <div className="day-temps">{Math.round(convertTemp(max))}° / {Math.round(convertTemp(weatherData.daily.temperature_2m_min[i]))}°</div>
                  <div className="day-precip">{weatherData.daily.precipitation_probability_max[i]}%</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default WeatherApp;