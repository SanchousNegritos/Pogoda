// ==================== СИСТЕМА НАСТРОЕК ДЛЯ ЛИЧНОГО КАБИНЕТА ====================
console.log('Инициализация системы настроек для личного кабинета...');

// Глобальная система настроек (если еще не создана)
if (typeof Settings === 'undefined') {
    console.log('Создаем Settings для личного кабинета...');
    
    window.Settings = {
        // Настройки по умолчанию
        defaultSettings: {
            saveLocation: true,
            notifications: true,
            temperatureUnit: 'celsius',
            theme: 'light'
        },

        // Загрузка настроек
        loadSettings() {
            try {
                const saved = localStorage.getItem('weatherAppSettings');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    console.log('Настройки загружены:', parsed);
                    return { ...this.defaultSettings, ...parsed };
                }
            } catch (error) {
                console.error('Ошибка загрузки настроек:', error);
            }
            return { ...this.defaultSettings };
        },

        // Сохранение настроек
        saveSettings(newSettings) {
            try {
                const current = this.loadSettings();
                const updated = { ...current, ...newSettings };
                localStorage.setItem('weatherAppSettings', JSON.stringify(updated));
                console.log('Настройки сохранены:', updated);
                
                // Применяем настройки
                this.applySettings(updated);
                
                // Отправляем событие
                document.dispatchEvent(new CustomEvent('settingsChanged', {
                    detail: { settings: updated }
                }));
                
                return true;
            } catch (error) {
                console.error('Ошибка сохранения настроек:', error);
                return false;
            }
        },

        // Получение настройки
        get(key) {
            const settings = this.loadSettings();
            return settings[key];
        },

        // Установка настройки
        set(key, value) {
            return this.saveSettings({ [key]: value });
        },

        // Получение всех настроек
        getAll() {
            return this.loadSettings();
        },

        // Применение настроек
        applySettings(settings = null) {
            const currentSettings = settings || this.loadSettings();
            this.applyTheme(currentSettings.theme);
        },

        // Применение темы
        applyTheme(theme) {
            // Удаляем старые классы тем
            document.body.classList.remove('theme-light', 'theme-dark', 'theme-auto');
            
            // Добавляем новую тему
            document.body.classList.add(`theme-${theme}`);
            
            // Применяем CSS переменные
            this.updateCSSVariables(theme);
        },

        // Обновление CSS переменных
        updateCSSVariables(theme) {
            const root = document.documentElement;
            
            if (theme === 'dark') {
                root.style.setProperty('--bg-primary', '#1a1a1a');
                root.style.setProperty('--bg-secondary', '#2d2d2d');
                root.style.setProperty('--text-primary', '#ffffff');
                root.style.setProperty('--text-secondary', '#b0b0b0');
                root.style.setProperty('--accent-color', '#5d7bc6');
                root.style.setProperty('--border-color', '#404040');
            } else if (theme === 'auto') {
                // Автоматическая тема
                if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    root.style.setProperty('--bg-primary', '#1a1a1a');
                    root.style.setProperty('--bg-secondary', '#2d2d2d');
                    root.style.setProperty('--text-primary', '#ffffff');
                    root.style.setProperty('--text-secondary', '#b0b0b0');
                    root.style.setProperty('--accent-color', '#5d7bc6');
                    root.style.setProperty('--border-color', '#404040');
                } else {
                    root.style.setProperty('--bg-primary', '#f5f7fa');
                    root.style.setProperty('--bg-secondary', '#ffffff');
                    root.style.setProperty('--text-primary', '#333333');
                    root.style.setProperty('--text-secondary', '#666666');
                    root.style.setProperty('--accent-color', '#4b6cb7');
                    root.style.setProperty('--border-color', '#e0e0e0');
                }
            } else {
                // Светлая тема
                root.style.setProperty('--bg-primary', '#f5f7fa');
                root.style.setProperty('--bg-secondary', '#ffffff');
                root.style.setProperty('--text-primary', '#333333');
                root.style.setProperty('--text-secondary', '#666666');
                root.style.setProperty('--accent-color', '#4b6cb7');
                root.style.setProperty('--border-color', '#e0e0e0');
            }
        }
    };
}

// Инициализация настроек при загрузке
document.addEventListener('DOMContentLoaded', function() {
    Settings.applySettings();
});

// ==================== ОСНОВНОЙ КОД ЛИЧНОГО КАБИНЕТА ====================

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

// Элементы профиля
const profileUserName = document.getElementById('profile-user-name');
const profileUserEmail = document.getElementById('profile-user-email');
const daysUsed = document.getElementById('days-used');
const citiesSearched = document.getElementById('cities-searched');
const totalSearches = document.getElementById('total-searches');
const searchHistory = document.getElementById('search-history');
const saveLocationPref = document.getElementById('save-location');
const notificationsPref = document.getElementById('notifications');
const temperatureUnitPref = document.getElementById('temperature-unit');
const themeSelect = document.getElementById('theme-select');
const savePreferencesBtn = document.getElementById('save-preferences');
const avgTemperature = document.getElementById('avg-temperature');
const rainyDays = document.getElementById('rainy-days');
const sunnyDays = document.getElementById('sunny-days');
const favoriteCity = document.getElementById('favorite-city');
const achievementsGrid = document.getElementById('achievements-grid');

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация личного кабинета...');
    initAuthSystem();
    checkAuthStatus();
    initSettingsForm();
    
    // Слушаем изменения настроек
    document.addEventListener('settingsChanged', handleSettingsChanged);
});

// Инициализация системы авторизации
function initAuthSystem() {
    console.log('Инициализация системы авторизации...');
    
    // Обработчики событий для модального окна
    authBtn.addEventListener('click', () => {
        authModal.style.display = 'block';
    });
    
    closeModal.addEventListener('click', () => {
        authModal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.style.display = 'none';
        }
    });
    
    // Обработчики для вкладок
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            switchAuthTab(tabId);
        });
    });
    
    // Обработчики форм
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);
}

// Инициализация формы настроек
function initSettingsForm() {
    // Загружаем текущие настройки в форму
    loadSettingsToForm();
    
    // Обработчик сохранения настроек
    savePreferencesBtn.addEventListener('click', saveUserPreferences);
    
    // Обработчики изменений в реальном времени
    saveLocationPref.addEventListener('change', handleSettingChange);
    notificationsPref.addEventListener('change', handleSettingChange);
    temperatureUnitPref.addEventListener('change', handleSettingChange);
    themeSelect.addEventListener('change', handleSettingChange);
}

// Загрузка настроек в форму
function loadSettingsToForm() {
    const settings = Settings.getAll();
    console.log('Загрузка настроек в форму:', settings);
    
    saveLocationPref.checked = settings.saveLocation;
    notificationsPref.checked = settings.notifications;
    temperatureUnitPref.value = settings.temperatureUnit;
    themeSelect.value = settings.theme;
}

// Обработчик изменения настроек в форме
function handleSettingChange() {
    console.log('Изменение настройки в форме');
    
    // Автоматически сохраняем настройки при изменении
    const newSettings = {
        saveLocation: saveLocationPref.checked,
        notifications: notificationsPref.checked,
        temperatureUnit: temperatureUnitPref.value,
        theme: themeSelect.value
    };
    
    Settings.saveSettings(newSettings);
}

// Обработчик изменения настроек из системы
function handleSettingsChanged(event) {
    console.log('Настройки изменены в системе:', event.detail.settings);
    // Обновляем форму если нужно
    loadSettingsToForm();
}

// Проверка статуса авторизации
function checkAuthStatus() {
    console.log('Проверка статуса авторизации...');
    const savedUser = localStorage.getItem('weatherAppCurrentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('Пользователь найден:', currentUser.name);
            updateUIForUser();
            loadUserProfile();
        } catch (e) {
            console.error('Ошибка при загрузке пользователя:', e);
            localStorage.removeItem('weatherAppCurrentUser');
            loadGuestProfile();
        }
    } else {
        console.log('Пользователь не авторизован');
        loadGuestProfile();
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
        loadUserProfile();
        authModal.style.display = 'none';
        loginForm.reset();
        
        // Загружаем настройки пользователя
        if (users[email].preferences) {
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
            totalSearches: 0,
            rainyDays: 0,
            sunnyDays: 0,
            favoriteCity: '',
            avgTemperature: 0
        },
        achievements: {
            firstSearch: false,
            explorer: false,
            sunnyDay: false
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
    loadUserProfile();
    authModal.style.display = 'none';
    registerForm.reset();
    
    showNotification('Регистрация прошла успешно!', 'success');
}

// Обработка выхода
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('weatherAppCurrentUser');
    updateUIForUser();
    loadGuestProfile();
    showNotification('Вы вышли из системы', 'info');
}

// Обновление интерфейса в зависимости от статуса пользователя
function updateUIForUser() {
    if (currentUser) {
        authBtn.classList.add('hidden');
        userInfo.classList.remove('hidden');
        userName.textContent = currentUser.name;
    } else {
        authBtn.classList.remove('hidden');
        userInfo.classList.add('hidden');
    }
}

// Загрузка профиля гостя
function loadGuestProfile() {
    console.log('Загрузка гостевого профиля');
    profileUserName.textContent = 'Гость';
    profileUserEmail.textContent = 'Войдите в систему';
    daysUsed.textContent = '0';
    citiesSearched.textContent = '0';
    totalSearches.textContent = '0';
    
    searchHistory.innerHTML = '<div class="empty-state">Войдите в систему чтобы видеть историю поиска</div>';
    
    // Сбрасываем статистику
    avgTemperature.textContent = '-';
    rainyDays.textContent = '0';
    sunnyDays.textContent = '0';
    favoriteCity.textContent = '-';
    
    // Блокируем настройки для гостей
    saveLocationPref.disabled = true;
    notificationsPref.disabled = true;
    temperatureUnitPref.disabled = true;
    themeSelect.disabled = true;
    savePreferencesBtn.disabled = true;
    
    // Загружаем настройки по умолчанию в форму
    loadSettingsToForm();
    
    // Сбрасываем достижения
    resetAchievements();
}

// Загрузка профиля пользователя
function loadUserProfile() {
    if (currentUser && users[currentUser.email]) {
        const userData = users[currentUser.email];
        console.log('Загрузка профиля пользователя:', userData.name);
        
        // Основная информация
        profileUserName.textContent = userData.name;
        profileUserEmail.textContent = currentUser.email;
        
        // Статистика использования
        updateUsageStatistics(userData);
        
        // История поиска
        updateSearchHistory(userData.searchHistory || []);
        
        // Статистика
        updateUserStatistics(userData.statistics || {});
        
        // Достижения
        updateAchievements(userData);
        
        // Загружаем настройки пользователя в общую систему
        if (userData.preferences) {
            Settings.saveSettings(userData.preferences);
        }
        
        // Загружаем настройки в форму
        loadSettingsToForm();
        
        // Разблокируем настройки
        saveLocationPref.disabled = false;
        notificationsPref.disabled = false;
        temperatureUnitPref.disabled = false;
        themeSelect.disabled = false;
        savePreferencesBtn.disabled = false;
        
        console.log('Профиль загружен успешно');
    } else {
        console.log('Данные пользователя не найдены');
        loadGuestProfile();
    }
}

// Обновление статистики использования
function updateUsageStatistics(userData) {
    const joinDate = new Date(userData.joinDate);
    const daysSinceJoin = Math.floor((new Date() - joinDate) / (1000 * 60 * 60 * 24));
    daysUsed.textContent = Math.max(1, daysSinceJoin);
    
    const stats = userData.statistics || {};
    citiesSearched.textContent = stats.citiesSearched || 0;
    totalSearches.textContent = stats.totalSearches || 0;
}

// Обновление истории поиска
function updateSearchHistory(history) {
    searchHistory.innerHTML = '';
    
    if (history && history.length === 0) {
        searchHistory.innerHTML = `
            <div class="empty-state">
                <h4>История поиска пуста</h4>
                <p>Начните искать погоду в разных городах, чтобы увидеть их здесь</p>
            </div>
        `;
        return;
    }
    
    if (!history) {
        searchHistory.innerHTML = '<div class="empty-state">История поиска недоступна</div>';
        return;
    }
    
    // Показываем последние 20 поисков в виде сетки
    const recentHistory = history.slice(-20).reverse();
    
    recentHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'search-history-item';
        historyItem.innerHTML = `
            <span class="search-history-city">${item.city}</span>
            <span class="search-history-date">${new Date(item.timestamp).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}</span>
        `;
        searchHistory.appendChild(historyItem);
    });
}

// Обновление статистики пользователя
function updateUserStatistics(stats) {
    // Отображаем среднюю температуру в выбранных единицах
    if (stats.avgTemperature) {
        const unit = Settings.get('temperatureUnit');
        if (unit === 'fahrenheit') {
            const fahrenheit = (stats.avgTemperature * 9/5) + 32;
            avgTemperature.textContent = Math.round(fahrenheit) + '°F';
        } else {
            avgTemperature.textContent = Math.round(stats.avgTemperature) + '°C';
        }
    } else {
        avgTemperature.textContent = '-';
    }
    
    rainyDays.textContent = stats.rainyDays || 0;
    sunnyDays.textContent = stats.sunnyDays || 0;
    
    // Находим любимый город (самый частый поиск)
    if (currentUser && users[currentUser.email] && users[currentUser.email].searchHistory) {
        const cityCounts = {};
        users[currentUser.email].searchHistory.forEach(item => {
            cityCounts[item.city] = (cityCounts[item.city] || 0) + 1;
        });
        
        let favorite = '';
        let maxCount = 0;
        for (const [city, count] of Object.entries(cityCounts)) {
            if (count > maxCount) {
                maxCount = count;
                favorite = city;
            }
        }
        favoriteCity.textContent = favorite || '-';
    } else {
        favoriteCity.textContent = '-';
    }
}

// Обновление достижений
function updateAchievements(userData) {
    const stats = userData.statistics || {};
    const achievements = userData.achievements || {};
    
    // Проверяем и обновляем достижения
    if (!achievements.firstSearch && stats.totalSearches > 0) {
        achievements.firstSearch = true;
    }
    
    if (!achievements.explorer && stats.citiesSearched >= 5) {
        achievements.explorer = true;
    }
    
    if (!achievements.sunnyDay && stats.sunnyDays >= 10) {
        achievements.sunnyDay = true;
    }
    
    // Сохраняем обновленные достижения
    users[currentUser.email].achievements = achievements;
    localStorage.setItem('weatherAppUsers', JSON.stringify(users));
    
    // Обновляем отображение
    const achievementCards = achievementsGrid.querySelectorAll('.achievement-card');
    
    achievementCards.forEach((card, index) => {
        let isUnlocked = false;
        
        switch(index) {
            case 0: // Первый поиск
                isUnlocked = achievements.firstSearch || false;
                break;
            case 1: // Исследователь
                isUnlocked = achievements.explorer || false;
                break;
            case 2: // Солнечный день
                isUnlocked = achievements.sunnyDay || false;
                break;
        }
        
        if (isUnlocked) {
            card.classList.remove('locked');
            card.classList.add('unlocked');
        } else {
            card.classList.remove('unlocked');
            card.classList.add('locked');
        }
    });
}

// Сброс достижений
function resetAchievements() {
    const achievementCards = achievementsGrid.querySelectorAll('.achievement-card');
    achievementCards.forEach(card => {
        card.classList.remove('unlocked');
        card.classList.add('locked');
    });
}

// Сохранение настроек пользователя
function saveUserPreferences() {
    if (currentUser && users[currentUser.email]) {
        const newSettings = {
            saveLocation: saveLocationPref.checked,
            notifications: notificationsPref.checked,
            temperatureUnit: temperatureUnitPref.value,
            theme: themeSelect.value
        };
        
        console.log('Сохранение настроек пользователя:', newSettings);
        
        // Сохраняем в общую систему настроек
        if (Settings.saveSettings(newSettings)) {
            showNotification('Настройки сохранены успешно!', 'success');
        } else {
            showNotification('Ошибка при сохранении настроек', 'error');
        }
    } else {
        showNotification('Войдите в систему для сохранения настроек', 'error');
    }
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
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        z-index: 1001;
        font-weight: 500;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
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