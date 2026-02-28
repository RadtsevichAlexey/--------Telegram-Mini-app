// Инициализация Telegram Web App
const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
  if (tg.colorScheme === 'dark') {
    document.body.classList.add('dark-theme');
  }
}

// Кнопка смены темы
const themeToggle = document.getElementById('themeToggle');
let isDark = false;

themeToggle.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('dark-theme', isDark);
  themeToggle.textContent = isDark ? '☀️' : '🌙';
});

// Вибрация
document.getElementById('vibrateBtn').addEventListener('click', () => {
  if ('vibrate' in navigator) {
    navigator.vibrate(500);
  } else {
    alert('Вибрация не поддерживается на этом устройстве.');
  }
});

// API ключ для курсов валют
const CURRENCY_API_KEY = '59865c755772c0dd8fcc9a62';

// Координаты Москвы
const LAT = 55.7558;
const LON = 37.6173;

// Загрузка погоды через Open-Meteo
async function loadWeather() {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current_weather=true&hourly=temperature_2m,precipitation_probability&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`
    );
    const data = await response.json();

    // Текущая погода
    const current = data.current_weather;
    const temp = Math.round(current.temperature);
    const weatherCode = current.weathercode;
    const description = getWeatherDescription(weatherCode);
    const emoji = getWeatherEmoji(weatherCode);

    // Проверяем, существуют ли элементы перед изменением
    const locationEl = document.getElementById('weatherLocation');
    const mainDataEl = document.getElementById('weatherMainData');
    const emojiEl = document.getElementById('weatherEmoji');

    if (locationEl) locationEl.textContent = 'Москва';
    if (mainDataEl) mainDataEl.textContent = `${temp}°C, ${description}`;
    if (emojiEl) emojiEl.textContent = emoji;

    // Часовой прогноз для графика
    const hourlyTemps = data.hourly.temperature_2m.slice(0, 24);
    const hourlyTimes = data.hourly.time.slice(0, 24);

    const chartCtx = document.getElementById('weatherChart');
    if (chartCtx) {
      const ctx = chartCtx.getContext('2d');
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: hourlyTimes.map(t => new Date(t).getHours() + ':00'),
          datasets: [{
            label: 'Температура (°C)',
             hourlyTemps,
            borderColor: '#4299e1',
            backgroundColor: 'rgba(66, 153, 225, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: false,
              grid: {
                color: document.body.classList.contains('dark-theme') ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
              },
              ticks: {
                color: document.body.classList.contains('dark-theme') ? '#a0aec0' : '#718096'
              }
            },
            x: {
              grid: {
                color: document.body.classList.contains('dark-theme') ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
              },
              ticks: {
                color: document.body.classList.contains('dark-theme') ? '#a0aec0' : '#718096'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Ошибка загрузки погоды:', error);
    const mainDataEl = document.getElementById('weatherMainData');
    if (mainDataEl) mainDataEl.textContent = 'Не удалось загрузить погоду';
  }
}

// Курс валют
async function loadCurrency() {
  try {
    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${CURRENCY_API_KEY}/latest/USD`
    );
    const data = await response.json();
    const rates = data.conversion_rates;
    const eur = rates.EUR.toFixed(2);
    const rub = rates.RUB.toFixed(2);

    const currencyDataEl = document.getElementById('currencyMainData');
    if (currencyDataEl) currencyDataEl.textContent = `EUR: ${eur}, RUB: ${rub}`;

    // Имитация исторических данных для графика
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8'];
    const eurHistory = Array.from({ length: 8 }, () => (eur - 0.02 + Math.random() * 0.04).toFixed(2));

    const chartCtx = document.getElementById('currencyChart');
    if (chartCtx) {
      const ctx = chartCtx.getContext('2d');
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'EUR/USD',
             eurHistory,
            borderColor: '#4299e1',
            backgroundColor: 'rgba(66, 153, 225, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              grid: {
                color: document.body.classList.contains('dark-theme') ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
              },
              ticks: {
                color: document.body.classList.contains('dark-theme') ? '#a0aec0' : '#718096'
              }
            },
            x: {
              grid: {
                color: document.body.classList.contains('dark-theme') ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
              },
              ticks: {
                color: document.body.classList.contains('dark-theme') ? '#a0aec0' : '#718096'
              }
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('Ошибка загрузки курсов:', error);
    const currencyDataEl = document.getElementById('currencyMainData');
    if (currencyDataEl) currencyDataEl.textContent = 'Не удалось загрузить курсы';
  }
}

// Функция для описания погоды
function getWeatherDescription(code) {
  const descriptions = {
    0: "Ясно",
    1: "Малооблачно",
    2: "Облачно с прояснениями",
    3: "Пасмурно",
    45: "Туман",
    48: "Изморозь",
    51: "Морось",
    53: "Сильная морось",
    55: "Очень сильная морось",
    61: "Дождь",
    63: "Сильный дождь",
    65: "Очень сильный дождь",
    71: "Снег",
    73: "Сильный снег",
    75: "Очень сильный снег",
    77: "Снежная крупа",
    80: "Небольшой дождь",
    81: "Дождь",
    82: "Ливень",
    85: "Небольшой снег",
    86: "Снегопад",
    95: "Гроза",
    96: "Гроза с небольшим градом",
    99: "Гроза с сильным градом"
  };
  return descriptions[code] || "Неизвестно";
}

// Функция для получения эмодзи погоды
function getWeatherEmoji(code) {
  if ([0, 1].includes(code)) return '☀️';
  if ([2, 3].includes(code)) return '☁️';
  if ([45, 48].includes(code)) return '🌫️';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
  if ([95, 96, 99].includes(code)) return '⛈️';
  return '❓';
}

// Загружаем данные после полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  loadWeather();
  loadCurrency();
});