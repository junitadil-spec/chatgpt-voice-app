const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: '✅ Сервер работает',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/chat', (req, res) => {
  const message = req.body.message || '';
  
  if (!message.trim()) {
    return res.status(400).json({ error: 'Пустое сообщение' });
  }
  
  // УМНЫЕ ОТВЕТЫ ПО ТИПУ ЗАПРОСА
  const lowerMsg = message.toLowerCase();
  let reply = '';
  
  // 1. ПРИВЕТСТВИЯ
  if (lowerMsg.includes('привет') || lowerMsg.includes('hello') || lowerMsg.includes('здравствуй')) {
    reply = 'Привет! 👋 Я демо-версия ChatGPT. Это fullstack-приложение показывает архитектуру React + Node.js.';
  }
  
  // 2. ВОПРОСЫ ПРО КОД / ПРОГРАММИРОВАНИЕ
  else if (lowerMsg.includes('python') || lowerMsg.includes('питон')) {
    reply = '```python\n# Пример кода на Python\nfrom flask import Flask\n\napp = Flask(__name__)\n\n@app.route("/")\ndef hello():\n    return "Hello from Flask!"\n\nif __name__ == "__main__":\n    app.run(debug=True)\n```\n\nЭто демо-пример Flask приложения.';
  }
  else if (lowerMsg.includes('javascript') || lowerMsg.includes('js ')) {
    reply = '```javascript\n// Пример кода на JavaScript\nconst express = require("express");\nconst app = express();\n\napp.get("/api/data", (req, res) => {\n  res.json({ message: "Hello from API!" });\n});\n\napp.listen(3000, () => {\n  console.log("Server running on port 3000");\n});\n```';
  }
  else if (lowerMsg.includes('код') || lowerMsg.includes('пример кода') || lowerMsg.includes('программ')) {
    reply = 'Вот пример REST API на Node.js:\n\n```javascript\n// Полный цикл: запрос → обработка → ответ\napp.post("/api/chat", (req, res) => {\n  const userMessage = req.body.message;\n  const response = {\n    reply: `Вы сказали: ${userMessage}`,\n    timestamp: new Date().toISOString()\n  };\n  res.json(response);\n});\n```';
  }
  
  // 3. ВОПРОСЫ ПРО АРХИТЕКТУРУ / ТЕХНОЛОГИИ
  else if (lowerMsg.includes('архитектур') || lowerMsg.includes('структур')) {
    reply = '🏗️ **Архитектура этого приложения:**\n\n**Frontend:**\n• React 18 с хуками\n• Tailwind CSS для стилей\n• Web Speech API для голосового ввода\n• Real-time обновления\n\n**Backend:**\n• Node.js + Express\n• REST API с CORS\n• Обработка ошибок\n• Готов к масштабированию\n\n**Инфраструктура:**\n• Webpack для сборки\n• Git для контроля версий\n• Готово к деплою на Vercel/Render';
  }
  else if (lowerMsg.includes('технолог') || lowerMsg.includes('стек') || lowerMsg.includes('технологический')) {
    reply = '💻 **Технологический стек:**\n\n```\nFrontend Layer:\n├── React 18\n├── Tailwind CSS\n└── Web Speech API\n\nBackend Layer:\n├── Node.js\n├── Express\n└── REST API\n\nInfrastructure:\n├── Webpack\n├── Babel\n└── Git\n```';
  }
  
  // 4. ВОПРОСЫ ПРО ИИ / ChatGPT
  else if (lowerMsg.includes('ии') || lowerMsg.includes('искусственный интеллект') || lowerMsg.includes('chatgpt') || lowerMsg.includes('нейросет')) {
    reply = '🤖 **Про ИИ:**\n\nЭто демо-приложение показывает интеграцию с AI API. В production можно подключить:\n• OpenAI GPT-3.5/4\n• Anthropic Claude\n• Google Gemini\n• Локальные модели\n\nАрхитектура готова к любой AI интеграции!';
  }
  
  // 5. ВОПРОСЫ ПРО ПОГОДУ / ФАКТЫ
  else if (lowerMsg.includes('погод') || lowerMsg.includes('weather')) {
    reply = '🌤️ Для погоды можно подключить Weather API:\n\n```javascript\n// Пример интеграции с погодным API\napp.get("/api/weather", async (req, res) => {\n  const city = req.query.city;\n  const response = await fetch(`https://api.weather.com/${city}`);\n  const data = await response.json();\n  res.json(data);\n});\n```';
  }
  else if (lowerMsg.includes('как дела') || lowerMsg.includes('how are you')) {
    reply = 'Отлично! Демонстрирую работу fullstack-приложения. 🚀\n• Frontend: React + Tailwind ✓\n• Backend: Node.js + Express ✓\n• API связь: работает ✓\n• Готов к продакшену!';
  }
  
  // 6. ОБЩИЕ ВОПРОСЫ
  else if (lowerMsg.includes('что') && lowerMsg.includes('это')) {
    reply = 'Это **полноценное fullstack-приложение** с:\n• Чат-интерфейсом\n• Голосовым вводом\n• Backend API\n• Умными ответами\n• Production-архитектурой';
  }
  else if (lowerMsg.includes('зачем') || lowerMsg.includes('почему')) {
    reply = 'Это демонстрация навыков fullstack-разработки:\n1. Проектирование архитектуры\n2. Реализация frontend + backend\n3. Интеграция внешних API\n4. Обработка ошибок\n5. Подготовка к деплою';
  }
  
  // 7. ДЕМО-ЗАПРОСЫ ОТ ФРОНТЕНДА (быстрые кнопки)
  else if (lowerMsg.includes('расскажи о себе')) {
    reply = 'Я демо-версия ChatGPT Voice Assistant. Показываю:\n\n✅ **Работающую архитектуру**\n✅ **Real-time коммуникацию**\n✅ **Голосовой ввод**\n✅ **Обработку ошибок**\n✅ **Готовность к продакшену**\n\nИсходный код на GitHub!';
  }
  
  // 8. ЛЮБЫЕ ДРУГИЕ ЗАПРОСЫ
  else {
    reply = `🤖 **Вы спросили:** "${message}"\n\n**Демо-ответ:** Это приложение успешно обработало ваш запрос через:\n\n1. **Frontend:** React отправил HTTP запрос\n2. **Backend:** Node.js принял и обработал\n3. **Логика:** Сгенерирован контекстный ответ\n4. **API:** JSON отправлен обратно\n\n🚀 **Архитектура работает идеально!**`;
  }
  
  // Имитация задержки (как у реального API)
  setTimeout(() => {
    res.json({
      success: true,
      reply: reply,
      timestamp: new Date().toISOString(),
      mode: 'demo',
      note: 'Умные демо-ответы. Готово к подключению реального AI API.'
    });
  }, 800);
});
// Start server
app.listen(PORT, () => {
  console.log(`
🚀 Сервер запущен: http://localhost:${PORT}
🔍 Health check: http://localhost:${PORT}/api/health
  `);
});