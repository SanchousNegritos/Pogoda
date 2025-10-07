// ==================== ОСНОВНОЙ КОД ПРИЛОЖЕНИЯ ====================

// Система пользователей
let currentUser = null;
let users = JSON.parse(localStorage.getItem('weatherAppUsers')) || {};

// Элементы DOM для авторизации
const authModal = document.getElementById('auth-modal');
const authBtn = document.getElementById('auth-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const userName = document.getElementById('user-name');
const closeModal = document.querySelector('.close');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Элементы погоды
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locateBtn = document.getElementById('locate-btn');
const cityName = document.getElementById('city-name');
const currentTemp = document.getElementById('current-temp');
const weatherDesc = document.getElementById('weather-desc');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity');
const feelsLike = document.getElementById('feels-like');
const mainIcon = document.getElementById('main-icon');
const forecastList = document.getElementById('forecast-list');

// API ключ
const API_KEY = '58aa6c52413ce17e9c24a06f7ce56a81';

// Глобальные переменные для карты и графика
let weatherMap;
let tempChart;

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация приложения...');
    
    // Убедимся что настройки применены
    if (typeof Settings !== 'undefined') {
        Settings.applySettings();
    }
    
    // Загружаем настройки пользователя если он авторизован
    loadUserSettings();
    
    initAuthSystem();
    initWeatherSystem();
    
    // Слушаем изменения настроек
    document.addEventListener('settingsChanged', handleSettingsChanged);
    
    // Инициализация плавной прокрутки
    initSmoothScroll();
});

// Инициализация плавной прокрутки
function initSmoothScroll() {
    document.querySelectorAll('.main-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Функция для плавной прокрутки (глобальная для использования в HTML)
window.scrollToSection = function(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
};

// Загрузка настроек пользователя
function loadUserSettings() {
    const savedUser = localStorage.getItem('weatherAppCurrentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            if (currentUser && users[currentUser.email] && users[currentUser.email].preferences) {
                // Загружаем настройки пользователя
                if (typeof Settings !== 'undefined') {
                    Settings.saveSettings(users[currentUser.email].preferences);
                }
            }
        } catch (e) {
            console.error('Ошибка при загрузке настроек пользователя:', e);
        }
    }
}

// Обработчик изменения настроек
function handleSettingsChanged(event) {
    console.log('Настройки изменены:', event.detail.settings);
    
    // Сохраняем настройки в профиль пользователя если он авторизован
    if (currentUser && users[currentUser.email]) {
        users[currentUser.email].preferences = event.detail.settings;
        localStorage.setItem('weatherAppUsers', JSON.stringify(users));
    }
    
    // Обновляем отображение температуры если нужно
    updateTemperatureDisplay();
}

// Обновление отображение температуры (глобальная функция)
window.updateTemperatureDisplay = function() {
    // Если есть текущие данные о погоде, пересчитываем отображение
    const currentTempText = currentTemp.textContent;
    if (currentTempText && currentTempText !== '--°C' && !currentTempText.includes('--')) {
        const temperature = parseInt(currentTempText);
        const unit = Settings.get('temperatureUnit');
        
        if (unit === 'fahrenheit') {
            // Конвертация в Фаренгейт
            const fahrenheit = (temperature * 9/5) + 32;
            currentTemp.textContent = `${Math.round(fahrenheit)}°F`;
            
            // Обновляем прогноз
            updateForecastTemperatures();
        } else {
            // Уже в Цельсиях или возвращаем к Цельсиям
            currentTemp.textContent = `${temperature}°C`;
            updateForecastTemperatures();
        }
    }
};

// Обновление температур в прогнозе
function updateForecastTemperatures() {
    const forecastItems = document.querySelectorAll('.forecast-temp');
    const unit = Settings.get('temperatureUnit');
    
    forecastItems.forEach(item => {
        const tempText = item.textContent;
        if (tempText !== '--°C' && !tempText.includes('--')) {
            const temperature = parseInt(tempText);
            if (unit === 'fahrenheit') {
                const fahrenheit = (temperature * 9/5) + 32;
                item.textContent = `${Math.round(fahrenheit)}°F`;
            } else {
                item.textContent = `${temperature}°C`;
            }
        }
    });
}

// Инициализация системы авторизации
function initAuthSystem() {
    console.log('Инициализация системы авторизации...');
    
    // Проверяем, есть ли сохраненная сессия
    const savedUser = localStorage.getItem('weatherAppCurrentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            updateUIForUser();
            console.log('Пользователь авторизован:', currentUser.name);
        } catch (e) {
            console.error('Ошибка при загрузке пользователя:', e);
            localStorage.removeItem('weatherAppCurrentUser');
        }
    }
    
    // Обработчики событий для модального окна
    if (authBtn) authBtn.addEventListener('click', () => {
        authModal.style.display = 'block';
    });
    
    if (closeModal) closeModal.addEventListener('click', () => {
        authModal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.style.display = 'none';
        }
    });
    
    // Обработчики для вкладок
    if (tabBtns.length > 0) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                switchAuthTab(tabId);
            });
        });
    }
    
    // Обработчики форм
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
}

// Инициализация системы погоды
function initWeatherSystem() {
    console.log('Инициализация системы погоды...');
    
    try {
        // Инициализация карты (центр на Бресте)
        weatherMap = L.map('weather-map').setView([52.0975, 23.6877], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(weatherMap);
        
        console.log('Карта инициализирована');

        // Инициализация графика температуры
        const ctx = document.getElementById('temperature-chart').getContext('2d');
        tempChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Загрузка...'],
                datasets: [{
                    label: 'Температура °C',
                    data: [0],
                    fill: false,
                    borderColor: 'rgb(75, 108, 183)',
                    tension: 0.3,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                    },
                    title: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    }
                }
            }
        });

        console.log('График инициализирован');
        
        // Обработчик кнопки поиска
        if (searchBtn) searchBtn.addEventListener('click', () => {
            const city = cityInput.value.trim();
            if (city) {
                console.log('Поиск погоды для города:', city);
                fetchWeather(city);
            } else {
                showNotification('Введите название города', 'warning');
            }
        });
        
        // Обработчик нажатия Enter в поле ввода
        if (cityInput) cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const city = cityInput.value.trim();
                if (city) {
                    fetchWeather(city);
                }
            }
        });
        
        // Обработчик кнопки определения местоположения
        if (locateBtn) locateBtn.addEventListener('click', () => {
            console.log('Определение местоположения...');
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        console.log('Координаты получены:', latitude, longitude);
                        weatherMap.setView([latitude, longitude], 12);
                        fetchWeatherByCoords(latitude, longitude);
                    },
                    (error) => {
                        console.error('Ошибка геолокации:', error);
                        let errorMessage = 'Не удалось определить ваше местоположение';
                        if (error.code === error.PERMISSION_DENIED) {
                            errorMessage = 'Доступ к геолокации запрещен. Разрешите доступ в настройках браузера.';
                        } else if (error.code === error.TIMEOUT) {
                            errorMessage = 'Время ожидания геолокации истекло';
                        }
                        showNotification(errorMessage, 'error');
                    },
                    {
                        timeout: 10000,
                        enableHighAccuracy: true
                    }
                );
            } else {
                showNotification('Геолокация не поддерживается вашим браузером', 'error');
            }
        });
        
        // Обработчик клика по карте
        weatherMap.on('click', (e) => {
            console.log('Клик по карте:', e.latlng);
            fetchWeatherByCoords(e.latlng.lat, e.latlng.lng);
        });

        // Загружаем погоду для города по умолчанию
        setTimeout(() => {
            fetchWeather('Брест');
        }, 1000);

    } catch (error) {
        console.error('Ошибка при инициализации системы погоды:', error);
        showNotification('Ошибка инициализации карты или графика', 'error');
    }
}

// Переключение вкладок авторизации
function switchAuthTab(tabId) {
    tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });
    
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}-tab`);
    });
}

// Обработка входа
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showNotification('Заполните все поля', 'warning');
        return;
    }
    
    if (users[email] && users[email].password === password) {
        currentUser = {
            email: email,
            name: users[email].name,
            joinDate: users[email].joinDate || new Date().toISOString()
        };
        
        localStorage.setItem('weatherAppCurrentUser', JSON.stringify(currentUser));
        updateUIForUser();
        authModal.style.display = 'none';
        loginForm.reset();
        
        // Загружаем настройки пользователя
        if (users[email].preferences && typeof Settings !== 'undefined') {
            Settings.saveSettings(users[email].preferences);
        }
        
        showNotification(`Добро пожаловать, ${currentUser.name}!`, 'success');
    } else {
        showNotification('Неверный email или пароль', 'error');
    }
}

// Обработка регистрации
function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (!name || !email || !password) {
        showNotification('Заполните все поля', 'warning');
        return;
    }
    
    if (users[email]) {
        showNotification('Пользователь с таким email уже существует', 'error');
        return;
    }
    
    // Простая валидация email
    if (!email.includes('@')) {
        showNotification('Введите корректный email', 'error');
        return;
    }
    
    users[email] = {
        name: name,
        password: password,
        joinDate: new Date().toISOString(),
        preferences: Settings.getAll(), // Используем текущие настройки
        searchHistory: [],
        statistics: {
            citiesSearched: 0,
            rainyDays: 0,
            sunnyDays: 0,
            totalSearches: 0,
            favoriteCity: '',
            avgTemperature: 0
        }
    };
    
    localStorage.setItem('weatherAppUsers', JSON.stringify(users));
    
    currentUser = {
        email: email,
        name: name,
        joinDate: users[email].joinDate
    };
    
    localStorage.setItem('weatherAppCurrentUser', JSON.stringify(currentUser));
    updateUIForUser();
    authModal.style.display = 'none';
    registerForm.reset();
    
    showNotification('Регистрация прошла успешно!', 'success');
}

// Обработка выхода
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('weatherAppCurrentUser');
    updateUIForUser();
    showNotification('Вы вышли из системы', 'info');
}

// Обновление интерфейса в зависимости от статуса пользователя
function updateUIForUser() {
    if (currentUser) {
        if (authBtn) authBtn.classList.add('hidden');
        if (userInfo) userInfo.classList.remove('hidden');
        if (userName) userName.textContent = currentUser.name;
    } else {
        if (authBtn) authBtn.classList.remove('hidden');
        if (userInfo) userInfo.classList.add('hidden');
    }
}

// Функция для получения данных о погоде по названию города
function fetchWeather(city) {
    console.log('Запрос погоды для города:', city);
    
    // Показываем состояние загрузки
    if (cityName) cityName.textContent = 'Загрузка...';
    if (currentTemp) currentTemp.textContent = '--°C';
    if (weatherDesc) weatherDesc.textContent = 'Получение данных...';
    if (mainIcon) mainIcon.textContent = '⏳';
    
    // Текущая погода
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}&lang=ru`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Данные погоды получены:', data);
            if (data.cod === 200) {
                displayCurrentWeather(data);
                addWeatherMarker(data);
                if (weatherMap) weatherMap.setView([data.coord.lat, data.coord.lon], 12);
                
                // Добавляем в историю после успешного получения данных
                if (currentUser) {
                    addToSearchHistory(city, data);
                }
            } else {
                throw new Error(data.message || 'Город не найден');
            }
        })
        .catch(error => {
            console.error('Ошибка при получении данных:', error);
            if (cityName) cityName.textContent = 'Ошибка';
            if (weatherDesc) weatherDesc.textContent = 'Не удалось загрузить данные';
            if (mainIcon) mainIcon.textContent = '❌';
            showNotification(`Ошибка: ${error.message}`, 'error');
        });
    
    // Прогноз на 5 дней
    fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}&lang=ru`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Данные прогноза получены:', data);
            if (data.cod === '200') {
                displayForecast(data.list);
                updateTemperatureChart(data.list);
            }
        })
        .catch(error => {
            console.error('Ошибка при получении прогноза:', error);
            // Не показываем ошибку для пользователя, так как основной запрос может быть успешным
        });
}

// Функция для получения данных о погоде по координатам
function fetchWeatherByCoords(lat, lon) {
    console.log('Запрос погоды по координатам:', lat, lon);
    
    // Текущая погода
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=ru`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Данные погоды по координатам получены:', data);
            if (data.cod === 200) {
                displayCurrentWeather(data);
                addWeatherMarker(data);
                // Обновляем поле ввода с названием города
                if (cityInput) cityInput.value = data.name;
                
                if (currentUser) {
                    addToSearchHistory(data.name, data);
                }
            }
        })
        .catch(error => {
            console.error('Ошибка при получении данных по координатам:', error);
            showNotification(`Ошибка: ${error.message}`, 'error');
        });
    
    // Прогноз на 5 дней
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}&lang=ru`)
        .then(response => response.json())
        .then(data => {
            if (data.cod === '200') {
                displayForecast(data.list);
                updateTemperatureChart(data.list);
            }
        })
        .catch(error => {
            console.error('Ошибка при получении прогноза по координатам:', error);
        });
}

// Добавление маркера на карту
function addWeatherMarker(data) {
    try {
        if (!weatherMap) return;
        
        const { lat, lon } = data.coord;
        const city = data.name;
        const temp = Math.round(data.main.temp);
        const weatherType = data.weather[0].main;
        
        // Удаляем все предыдущие маркеры
        weatherMap.eachLayer(layer => {
            if (layer instanceof L.Marker) {
                weatherMap.removeLayer(layer);
            }
        });
        
        // Создаем кастомный икон для маркера
        const customIcon = L.divIcon({
            html: `
                <div style="
                    background: white; 
                    padding: 8px; 
                    border-radius: 10px; 
                    border: 2px solid #4b6cb7;
                    text-align: center;
                    font-weight: bold;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                ">
                    <div style="font-size: 20px;">${getWeatherIcon(weatherType)}</div>
                    <div style="font-size: 12px; color: #333;">${city}</div>
                    <div style="font-size: 14px; color: #4b6cb7;">${temp}°C</div>
                </div>
            `,
            className: 'weather-marker',
            iconSize: [80, 60],
            iconAnchor: [40, 30]
        });
        
        // Добавляем новый маркер на карту
        L.marker([lat, lon], { icon: customIcon })
            .addTo(weatherMap)
            .bindPopup(`
                <div style="min-width: 150px;">
                    <b>${city}</b><br>
                    🌡️ Температура: ${temp}°C<br>
                    ☁️ Погода: ${data.weather[0].description}<br>
                    💨 Ветер: ${Math.round(data.wind.speed)} км/ч<br>
                    💧 Влажность: ${data.main.humidity}%
                </div>
            `)
            .openPopup();
            
    } catch (error) {
        console.error('Ошибка при добавлении маркера:', error);
    }
}

// Отображение текущей погоды
function displayCurrentWeather(data) {
    if (!cityName || !currentTemp || !weatherDesc || !windSpeed || !humidity || !feelsLike || !mainIcon) return;
    
    cityName.textContent = data.name;
    
    // Отображаем температуру в выбранных единицах
    const temperature = Math.round(data.main.temp);
    const unit = Settings.get('temperatureUnit');
    
    if (unit === 'fahrenheit') {
        const fahrenheit = (temperature * 9/5) + 32;
        currentTemp.textContent = `${Math.round(fahrenheit)}°F`;
    } else {
        currentTemp.textContent = `${temperature}°C`;
    }
    
    weatherDesc.textContent = data.weather[0].description;
    windSpeed.textContent = `${Math.round(data.wind.speed)} км/ч`;
    humidity.textContent = `${data.main.humidity}%`;
    
    // Ощущаемая температура тоже в выбранных единицах
    const feelsLikeTemp = Math.round(data.main.feels_like);
    if (unit === 'fahrenheit') {
        const feelsLikeFahrenheit = (feelsLikeTemp * 9/5) + 32;
        feelsLike.textContent = `${Math.round(feelsLikeFahrenheit)}°F`;
    } else {
        feelsLike.textContent = `${feelsLikeTemp}°C`;
    }
    
    // Установка иконки в зависимости от погоды
    mainIcon.textContent = getWeatherIcon(data.weather[0].main);
}

// Отображение прогноза на 5 дней
function displayForecast(forecastData) {
    if (!forecastList) return;
    
    // Очищаем предыдущий прогноз
    forecastList.innerHTML = '';
    
    // Фильтруем данные для получения одного прогноза в день (в 12:00)
    const dailyForecast = forecastData.filter((item, index) => {
        return index % 8 === 0;
    }).slice(0, 5);
    
    // Создаем элементы прогноза
    dailyForecast.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('ru-RU', { weekday: 'short' });
        const dayOfMonth = date.getDate();
        const month = date.toLocaleDateString('ru-RU', { month: 'short' });
        
        // Конвертируем температуру если нужно
        const temperature = Math.round(day.main.temp);
        const unit = Settings.get('temperatureUnit');
        let displayTemp;
        
        if (unit === 'fahrenheit') {
            const fahrenheit = (temperature * 9/5) + 32;
            displayTemp = `${Math.round(fahrenheit)}°F`;
        } else {
            displayTemp = `${temperature}°C`;
        }
        
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}, ${dayOfMonth} ${month}</div>
            <div class="forecast-icon">${getWeatherIcon(day.weather[0].main)}</div>
            <div class="forecast-temp">${displayTemp}</div>
        `;
        
        forecastList.appendChild(forecastItem);
    });
}

// Обновление графика температуры
function updateTemperatureChart(forecastData) {
    if (!tempChart) return;
    
    const dailyForecast = forecastData.filter((item, index) => index % 8 === 0).slice(0, 5);
    
    const labels = dailyForecast.map(day => {
        const date = new Date(day.dt * 1000);
        return date.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
    });
    
    const temperatures = dailyForecast.map(day => Math.round(day.main.temp));
    
    // Обновляем label в зависимости от единиц измерения
    const unit = Settings.get('temperatureUnit');
    const label = unit === 'fahrenheit' ? 'Температура °F' : 'Температура °C';
    
    tempChart.data.labels = labels;
    tempChart.data.datasets[0].data = temperatures;
    tempChart.data.datasets[0].label = label;
    tempChart.update();
}

// Получение соответствующего символа для типа погоды
function getWeatherIcon(weather) {
    const weatherIcons = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Smoke': '💨',
        'Haze': '🌫️',
        'Dust': '💨',
        'Fog': '🌫️',
        'Sand': '💨',
        'Ash': '💨',
        'Squall': '💨',
        'Tornado': '🌪️'
    };
    
    return weatherIcons[weather] || '🌈';
}

// Функция для добавления в историю поиска
function addToSearchHistory(city, weatherData) {
    // Проверяем настройку сохранения истории
    if (!Settings.get('saveLocation')) {
        console.log('Сохранение истории отключено в настройках');
        return;
    }
    
    if (currentUser && users[currentUser.email]) {
        if (!users[currentUser.email].searchHistory) {
            users[currentUser.email].searchHistory = [];
        }
        
        // Добавляем новый поиск
        users[currentUser.email].searchHistory.push({
            city: city,
            timestamp: new Date().toISOString(),
            temperature: weatherData.main.temp,
            weather: weatherData.weather[0].main
        });
        
        // Обновляем статистику
        updateStatisticsAfterSearch(city, weatherData);
        
        localStorage.setItem('weatherAppUsers', JSON.stringify(users));
        console.log('Поиск добавлен в историю:', city);
    }
}

// Обновление статистики после поиска
function updateStatisticsAfterSearch(city, weatherData) {
    if (!users[currentUser.email].statistics) {
        users[currentUser.email].statistics = {
            citiesSearched: 0,
            totalSearches: 0,
            rainyDays: 0,
            sunnyDays: 0,
            totalTemperature: 0,
            searchCount: 0
        };
    }
    
    const stats = users[currentUser.email].statistics;
    
    // Общее количество поисков
    stats.totalSearches++;
    
    // Уникальные города
    const uniqueCities = new Set(users[currentUser.email].searchHistory.map(item => item.city));
    stats.citiesSearched = uniqueCities.size;
    
    // Погодная статистика
    if (weatherData.weather[0].main === 'Rain') {
        stats.rainyDays = (stats.rainyDays || 0) + 1;
    }
    if (weatherData.weather[0].main === 'Clear') {
        stats.sunnyDays = (stats.sunnyDays || 0) + 1;
    }
    
    // Средняя температура
    stats.searchCount = (stats.searchCount || 0) + 1;
    stats.totalTemperature = (stats.totalTemperature || 0) + weatherData.main.temp;
    stats.avgTemperature = stats.totalTemperature / stats.searchCount;
    
    localStorage.setItem('weatherAppUsers', JSON.stringify(users));
}

// Функция для показа уведомлений
function showNotification(message, type = 'info') {
    // Проверяем настройку уведомлений
    if (!Settings.get('notifications')) {
        console.log('Уведомления отключены в настройках');
        return;
    }
    
    // Удаляем предыдущие уведомления
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    });
    
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Стили для уведомления
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 30px;
        padding: 20px 25px;
        border-radius: 12px;
        color: white;
        z-index: 3000;
        font-weight: 500;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
        max-width: 350px;
        word-wrap: break-word;
        backdrop-filter: blur(10px);
    `;
    
    // Цвета в зависимости от типа
    const colors = {
        success: '#4CAF50',
        error: '#f44336',
        info: '#2196F3',
        warning: '#ff9800'
    };
    
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Добавляем в DOM
    document.body.appendChild(notification);
    
    // Удаляем через 4 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}