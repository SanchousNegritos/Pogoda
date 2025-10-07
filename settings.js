// ==================== ОБЩАЯ СИСТЕМА НАСТРОЕК ДЛЯ ВСЕГО ПРОЕКТА ====================
console.log('Инициализация общей системы настроек...');

// Глобальная система настроек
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
            if (typeof document !== 'undefined') {
                document.dispatchEvent(new CustomEvent('settingsChanged', {
                    detail: { settings: updated }
                }));
            }
            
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
        this.applyTemperatureUnit(currentSettings.temperatureUnit);
    },

    // Применение темы
    applyTheme(theme) {
        if (typeof document === 'undefined') return;
        
        // Удаляем старые классы тем
        document.body.classList.remove('theme-light', 'theme-dark', 'theme-auto');
        
        // Добавляем новую тему
        document.body.classList.add(`theme-${theme}`);
        
        // Применяем CSS переменные
        this.updateCSSVariables(theme);
    },

    // Обновление CSS переменных
    updateCSSVariables(theme) {
        if (typeof document === 'undefined') return;
        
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
    },

    // Применение единиц измерения температуры
    applyTemperatureUnit(unit) {
        console.log('Установлена единица измерения температуры:', unit);
        // Обновляем отображение температуры если есть данные
        if (window.updateTemperatureDisplay) {
            window.updateTemperatureDisplay();
        }
    },

    // Инициализация системы
    init() {
        if (typeof document !== 'undefined') {
            this.applySettings();
            
            // Слушаем изменения темы системы
            if (window.matchMedia) {
                window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
                    if (this.get('theme') === 'auto') {
                        this.applyTheme('auto');
                    }
                });
            }
        }
    }
};

// Автоматическая инициализация при загрузке
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        Settings.init();
    });
}