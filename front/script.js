// Инициализируем Telegram Web App
const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready(); // Уведомляем Telegram, что приложение готово
  tg.expand(); // Разворачиваем приложение на весь экран
}

document.getElementById('vibrateBtn').addEventListener('click', () => {
  if ('vibrate' in navigator) {
    navigator.vibrate(500); // Вибрация на 500 мс
    document.getElementById('status').textContent = 'Вибрация активирована!';
  } else {
    document.getElementById('status').textContent = 'Вибрация не поддерживается.';
  }
});