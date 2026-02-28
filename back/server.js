const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Обслуживание статических файлов из папки front
app.use(express.static(path.join(__dirname, '../front')));

app.listen(PORT, () => {
  console.log(`Telegram Mini App доступен по адресу: http://localhost:${PORT}`);
  console.log(`Откройте в Telegram: https://t.me/@RadtsevichTestFirstBot/app`);
});