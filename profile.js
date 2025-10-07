// ==================== ОСНОВНОЙ КОД ЛИЧНОГО КАБИНЕТА ====================

// Система пользователей
let currentUser = null;
let users = JSON.parse(localStorage.getItem('weatherAppUsers')) || {};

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
    
    // Убедимся что настройки применены
    if (typeof Settings !== 'undefined') {
        Settings.applySettings();
    }
    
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
    const authModal = document.getElementById('auth-modal');
    const authBtn = document.getElementById('auth-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const closeModal = document.querySelector('.close');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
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

// Инициализация формы настроек
function initSettingsForm() {
    // Загружаем текущие настройки в форму
    loadSettingsToForm();
    
    // Обработчик сохранения настроек
    if (savePreferencesBtn) {
        savePreferencesBtn.addEventListener('click', saveUserPreferences);
    }
    
    // Обработчики изменений в реальном времени
    if (saveLocationPref) saveLocationPref.addEventListener('change', handleSettingChange);
    if (notificationsPref) notificationsPref.addEventListener('change', handleSettingChange);
    if (temperatureUnitPref) temperatureUnitPref.addEventListener('change', handleSettingChange);
    if (themeSelect) themeSelect.addEventListener('change', handleSettingChange);
}

// Загрузка настроек в форму
function loadSettingsToForm() {
    const settings = Settings.getAll();
    console.log('Загрузка настроек в форму:', settings);
    
    if (saveLocationPref) saveLocationPref.checked = settings.saveLocation;
    if (notificationsPref) notificationsPref.checked = settings.notifications;
    if (temperatureUnitPref) temperatureUnitPref.value = settings.temperatureUnit;
    if (themeSelect) themeSelect.value = settings.theme;
}

// Обработчик изменения настроек в форме
function handleSettingChange() {
    console.log('Изменение настройки в форме');
    
    // Автоматически сохраняем настройки при изменении
    const newSettings = {
        saveLocation: saveLocationPref ? saveLocationPref.checked : true,
        notifications: notificationsPref ? notificationsPref.checked : true,
        temperatureUnit: temperatureUnitPref ? temperatureUnitPref.value : 'celsius',
        theme: themeSelect ? themeSelect.value : 'light'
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
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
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
        
        const authModal = document.getElementById('auth-modal');
        if (authModal) authModal.style.display = 'none';
        
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.reset();
        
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
    
    const authModal = document.getElementById('auth-modal');
    if (authModal) authModal.style.display = 'none';
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) registerForm.reset();
    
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
    const authBtn = document.getElementById('auth-btn');
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    
    if (currentUser) {
        if (authBtn) authBtn.classList.add('hidden');
        if (userInfo) userInfo.classList.remove('hidden');
        if (userName) userName.textContent = currentUser.name;
    } else {
        if (authBtn) authBtn.classList.remove('hidden');
        if (userInfo) userInfo.classList.add('hidden');
    }
}

// Загрузка профиля гостя
function loadGuestProfile() {
    console.log('Загрузка гостевого профиля');
    if (profileUserName) profileUserName.textContent = 'Гость';
    if (profileUserEmail) profileUserEmail.textContent = 'Войдите в систему';
    if (daysUsed) daysUsed.textContent = '0';
    if (citiesSearched) citiesSearched.textContent = '0';
    if (totalSearches) totalSearches.textContent = '0';
    
    if (searchHistory) {
        searchHistory.innerHTML = '<div class="empty-state">Войдите в систему чтобы видеть историю поиска</div>';
    }
    
    // Сбрасываем статистику
    if (avgTemperature) avgTemperature.textContent = '-';
    if (rainyDays) rainyDays.textContent = '0';
    if (sunnyDays) sunnyDays.textContent = '0';
    if (favoriteCity) favoriteCity.textContent = '-';
    
    // Блокируем настройки для гостей
    if (saveLocationPref) saveLocationPref.disabled = true;
    if (notificationsPref) notificationsPref.disabled = true;
    if (temperatureUnitPref) temperatureUnitPref.disabled = true;
    if (themeSelect) themeSelect.disabled = true;
    if (savePreferencesBtn) savePreferencesBtn.disabled = true;
    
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
        if (profileUserName) profileUserName.textContent = userData.name;
        if (profileUserEmail) profileUserEmail.textContent = currentUser.email;
        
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
        if (saveLocationPref) saveLocationPref.disabled = false;
        if (notificationsPref) notificationsPref.disabled = false;
        if (temperatureUnitPref) temperatureUnitPref.disabled = false;
        if (themeSelect) themeSelect.disabled = false;
        if (savePreferencesBtn) savePreferencesBtn.disabled = false;
        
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
    if (daysUsed) daysUsed.textContent = Math.max(1, daysSinceJoin);
    
    const stats = userData.statistics || {};
    if (citiesSearched) citiesSearched.textContent = stats.citiesSearched || 0;
    if (totalSearches) totalSearches.textContent = stats.totalSearches || 0;
}

// Обновление истории поиска
function updateSearchHistory(history) {
    if (!searchHistory) return;
    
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
            if (avgTemperature) avgTemperature.textContent = Math.round(fahrenheit) + '°F';
        } else {
            if (avgTemperature) avgTemperature.textContent = Math.round(stats.avgTemperature) + '°C';
        }
    } else {
        if (avgTemperature) avgTemperature.textContent = '-';
    }
    
    if (rainyDays) rainyDays.textContent = stats.rainyDays || 0;
    if (sunnyDays) sunnyDays.textContent = stats.sunnyDays || 0;
    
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
        if (favoriteCity) favoriteCity.textContent = favorite || '-';
    } else {
        if (favoriteCity) favoriteCity.textContent = '-';
    }
}

// Обновление достижений
function updateAchievements(userData) {
    if (!achievementsGrid) return;
    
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
    if (!achievementsGrid) return;
    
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
            saveLocation: saveLocationPref ? saveLocationPref.checked : true,
            notifications: notificationsPref ? notificationsPref.checked : true,
            temperatureUnit: temperatureUnitPref ? temperatureUnitPref.value : 'celsius',
            theme: themeSelect ? themeSelect.value : 'light'
        };
        
        console.log('Сохранение настроек пользователя:', newSettings);
        
        // Сохраняем в общую систему настроек
        if (Settings.saveSettings(newSettings)) {
            // Также сохраняем в профиль пользователя
            users[currentUser.email].preferences = newSettings;
            localStorage.setItem('weatherAppUsers', JSON.stringify(users));
            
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