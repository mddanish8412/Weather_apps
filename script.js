document.addEventListener('DOMContentLoaded', function() {

    const elements = {
    searchInput: document.getElementById('city-input'),
    searchBtn: document.getElementById('search-btn'),
    weatherDataDiv: document.querySelector('.weather-data'),
    cityElement: document.querySelector('.city'),
    tempElement: document.querySelector('.temp'),
    descElement: document.querySelector('.description'),
    detailsDiv: document.querySelector('.details'),
    loadingElement: document.querySelector('.loading'),
    forecastContainer: document.querySelector('.forecast-items')
  };

  // Verify all elements exist
  for (const [key, element] of Object.entries(elements)) {
    if (!element) console.error(`Missing element: ${key}`);
  }
  // DOM Elements
  const searchInput = document.getElementById('city-input');
  const themeToggle = document.getElementById('theme-toggle');
  const searchBtn = document.getElementById('search-btn');
  const weatherDataDiv = document.querySelector('.weather-data');
  const cityElement = document.querySelector('.city');
  const tempElement = document.querySelector('.temp');
  const descElement = document.querySelector('.description');
  const detailsDiv = document.querySelector('.details');
  const loadingElement = document.querySelector('.loading');
  // const forcasrContainer = document.querySelector('.forecast-items')
  
  // API Key (moved to top)
  const apiKey = '9421c075b4aded6b62b00fae072e9ce2';

  // ====== 5-Day Forecast ====== //
  async function fetchForecast(city) {
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
    const response = await fetch(forecastUrl);
    return await response.json();
  }

  async function fetchForecastByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const response = await fetch(url);
    return await response.json();
  }

  function displayForecast(data) {
    const forecastContainer = document.querySelector('.forecast-items');
    if (!forecastContainer) return;
    
    const dailyData = data.list.filter(item => item.dt_txt.includes('12:00:00'));
    forecastContainer.innerHTML = dailyData.map(day => `
      <div class="forecast-card">
        <p>${new Date(day.dt * 1000).toLocaleDateString('en', { weekday: 'short' })}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
        <p>${Math.round(day.main.temp)}°C</p>
      </div>
    `).join('');
  }

  // ====== Geolocation ====== //
  async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();
    displayWeather(data);
    
    // Fetch and display forecast for coordinates
    const forecastData = await fetchForecastByCoords(lat, lon);
    displayForecast(forecastData);
  }

  // ====== Theme Toggle ====== //
function toggleTheme() {
  const currentTheme = document.body.dataset.theme || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  
  document.body.dataset.theme = newTheme;
  localStorage.setItem('theme', newTheme);
  updateThemeIcon();
}


function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.body.dataset.theme = savedTheme;
  updateThemeIcon();
}

// Initialize theme on load
initTheme();

function updateThemeIcon() {
  const currentTheme = document.body.dataset.theme || 'light';
  themeToggle.textContent = currentTheme === 'light' ? '🌙' : '☀️';
}

function getPreferredTheme() {
  // Check for saved preference or system preference
  return localStorage.getItem('theme') || 
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
getPreferredTheme();
function setThemeAria() {
  const currentTheme = document.body.dataset.theme || 'light';
  themeToggle.setAttribute('aria-pressed', currentTheme === 'dark');
}
setThemeAria();
// Add click event listener
themeToggle.addEventListener('click', toggleTheme);
 
  // Fetch Weather Data
  async function fetchWeather(city) {
    if (!weatherDataDiv || !loadingElement) return;
    
    try {
      loadingElement.style.display = 'block';
      weatherDataDiv.style.display = 'none';
      
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
      if (!response.ok) throw new Error('City not found');
      
      const data = await response.json();
      displayWeather(data);
      
      // Fetch and display forecast
      const forecastData = await fetchForecast(city);
      displayForecast(forecastData);
    } catch (error) {
      alert(error.message);
    } finally {
      loadingElement.style.display = 'none';
    }
  }

  // Display Weather
  function displayWeather(data) {
    if (!cityElement || !tempElement || !descElement || !detailsDiv || !weatherDataDiv) return;
    
    cityElement.textContent = data.name;
    tempElement.textContent = `${Math.round(data.main.temp)}°C`;
    descElement.textContent = data.weather[0].description;
    
    detailsDiv.innerHTML = `
      <p>Humidity: ${data.main.humidity}%</p>
      <p>Wind: ${data.wind.speed} km/h</p>
    `;
    
    weatherDataDiv.style.display = 'block';
  }

  // Event Listeners
  searchBtn.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (!city) return alert('Please enter a city');
    fetchWeather(city);
    fetchWeatherByCoords(lat, lon)
  });

  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
  });

  // Load Default City
  window.addEventListener('load', () => {
    fetchWeather('London');
  });
});