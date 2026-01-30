import React, { useState, useRef, useEffect } from 'react';

// Иконки как React компоненты
const MicIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
  </svg>
);

const SendIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
  </svg>
);

const BotIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="8" r="4" fill="currentColor"/>
    <path d="M12 14c-3.31 0-6 2.69-6 6h12c0-3.31-2.69-6-6-6z" fill="currentColor"/>
  </svg>
);

const UserIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="8" r="4" fill="currentColor"/>
    <path d="M12 14c-3.31 0-6 2.69-6 6h12c0-3.31-2.69-6-6-6z" fill="currentColor"/>
  </svg>
);

const LoadingSpinner = ({ className = "w-6 h-6" }) => (
  <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
  </svg>
);

const CheckIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
  </svg>
);

function App() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const messagesEndRef = useRef(null);

  // Проверка статуса бэкенда
  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/health');
      if (response.ok) {
        setBackendStatus('active');
      } else {
        setBackendStatus('inactive');
      }
    } catch (err) {
      setBackendStatus('inactive');
    }
  };

  // Автопрокрутка
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Голосовой ввод
  const startRecording = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setError('Ваш браузер не поддерживает голосовой ввод. Используйте Chrome или Edge.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'ru-RU';

    recognition.onstart = () => {
      setIsRecording(true);
      setError('');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(prev => prev + (prev ? ' ' : '') + transcript);
      setIsRecording(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(`Ошибка распознавания: ${event.error}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    try {
      recognition.start();
    } catch (err) {
      setError('Не удалось запустить распознавание речи');
    }
  };

  // Отправка сообщения
  const handleSend = async () => {
    if (!inputText.trim()) return;
    if (backendStatus !== 'active') {
      setError('Бэкенд сервер не доступен. Запустите backend на localhost:3001');
      return;
    }

    const userMessage = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { 
      text: userMessage, 
      isUser: true,
      timestamp: new Date().toISOString()
    }]);
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! Status: ${response.status}`);
      }

      if (!data.success) {
        throw new Error(data.error || 'Unknown error from server');
      }

      setMessages(prev => [...prev, { 
        text: data.reply, 
        isUser: false,
        timestamp: new Date().toISOString()
      }]);
    } catch (err) {
      console.error('API Error:', err);
      setError(`Ошибка: ${err.message}`);
      setInputText(userMessage);
    } finally {
      setLoading(false);
    }
  };

  // Обработка Enter
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Примеры сообщений
  const quickMessages = [
    { text: 'Привет! Расскажи о себе', emoji: '👋' },
    { text: 'Что такое искусственный интеллект?', emoji: '🤖' },
    { text: 'Напиши пример кода на Python', emoji: '💻' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Header */}
      <header className="bg-gray-800/80 backdrop-blur-md border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <BotIcon className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">ChatGPT Voice Assistant</h1>
                <p className="text-gray-400 text-sm">Fullstack приложение с голосовым вводом</p>
              </div>
            </div>
            <div className="text-sm">
              <div className={`px-3 py-1 rounded-full ${backendStatus === 'active' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                {backendStatus === 'active' ? '✓ Бэкенд активен' : '✗ Бэкенд отключен'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Chat Container */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 mb-8">
          {/* Messages Area */}
          <div className="h-[400px] overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="p-4 bg-gray-700/50 rounded-full mb-4">
                  <BotIcon className="w-16 h-16 text-blue-400" />
                </div>
                <h3 className="text-2xl font-semibold mb-2">Добро пожаловать!</h3>
                <p className="text-gray-400 mb-6">Начните общение с ChatGPT</p>
                <div className="flex flex-wrap gap-3">
                  {quickMessages.map((msg, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInputText(msg.text)}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                    >
                      {msg.emoji} {msg.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl p-4 ${msg.isUser ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gray-700/70'}`}>
                      <div className="flex items-center mb-2">
                        <div className={`p-1 rounded-full ${msg.isUser ? 'bg-blue-500' : 'bg-gray-600'}`}>
                          {msg.isUser ? <UserIcon className="w-4 h-4" /> : <BotIcon className="w-4 h-4" />}
                        </div>
                        <span className="ml-2 text-sm font-semibold">
                          {msg.isUser ? 'Вы' : 'ChatGPT'}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-700/70 rounded-2xl p-4">
                      <div className="flex items-center">
                        <LoadingSpinner className="w-5 h-5 mr-3" />
                        <span>ChatGPT генерирует ответ...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-900/30 border border-red-700 rounded-xl mb-4">
              <div className="flex items-center">
                <span className="text-red-400 mr-2">⚠️</span>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-gray-700 pt-4">
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Введите сообщение или нажмите микрофон..."
                  className="w-full p-4 bg-gray-900 border border-gray-700 rounded-xl focus:border-blue-500 focus:outline-none text-white resize-none"
                  rows="2"
                />
                <button
                  onClick={startRecording}
                  className={`absolute right-3 bottom-3 p-2 rounded-full ${isRecording ? 'bg-red-600 animate-pulse' : 'bg-green-600 hover:opacity-90'}`}
                >
                  <MicIcon className="w-5 h-5" />
                </button>
              </div>
              <button
                onClick={handleSend}
                disabled={loading || !inputText.trim()}
                className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {loading ? <LoadingSpinner className="w-5 h-5" /> : <SendIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800/30 p-4 rounded-xl">
            <h4 className="font-bold mb-2">🛠️ Технологии</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-blue-900/30 text-blue-300 rounded text-xs">React</span>
              <span className="px-2 py-1 bg-green-900/30 text-green-300 rounded text-xs">Tailwind</span>
              <span className="px-2 py-1 bg-purple-900/30 text-purple-300 rounded text-xs">Node.js</span>
            </div>
          </div>
          <div className="bg-gray-800/30 p-4 rounded-xl">
            <h4 className="font-bold mb-2">🚀 Запуск</h4>
            <code className="block bg-gray-900 p-2 rounded text-xs">npm run dev</code>
          </div>
          <div className="bg-gray-800/30 p-4 rounded-xl">
            <h4 className="font-bold mb-2">📊 Статус</h4>
            <div>API: {backendStatus === 'active' ? '✅ Активен' : '❌ Неактивен'}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;