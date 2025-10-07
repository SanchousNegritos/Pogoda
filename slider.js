// slider.js - Бесконечный слайдер с реальными данными о погоде
class WeatherSlider {
    constructor() {
        this.slidesContainer = document.querySelector('.slides');
        this.dotsContainer = document.querySelector('.slider-dots');
        this.prevBtn = document.querySelector('.slider-btn.prev');
        this.nextBtn = document.querySelector('.slider-btn.next');
        this.currentSlide = 0;
        this.slideInterval = null;
        this.slidesData = [];
        this.API_KEY = '58aa6c52413ce17e9c24a06f7ce56a81'; // Ваш API ключ
        
        // Города для слайдера
        this.cities = [
            'Moscow', 'Tokyo', 'Paris', 'New York', 
            'London', 'Dubai', 'Sydney', 'Berlin',
            'Rome', 'Madrid', 'Prague', 'Warsaw'
        ];
        
        this.init();
    }
    
    async init() {
        // Показываем состояние загрузки
        this.showLoadingState();
        
        // Загружаем данные
        await this.loadWeatherData();
        
        // Рендерим слайды
        this.renderSlides();
        
        // Настраиваем обработчики событий
        this.setupEventListeners();
        
        // Запускаем автоматическую смену слайдов
        this.startAutoSlide();
    }
    
    async loadWeatherData() {
        console.log('Загрузка данных для слайдера...');
        
        // Пробуем загрузить данные для каждого города
        const loadingPromises = this.cities.map(city => 
            this.fetchWeatherData(city)
        );
        
        try {
            const results = await Promise.allSettled(loadingPromises);
            
            // Фильтруем успешные результаты
            this.slidesData = results
                .filter(result => result.status === 'fulfilled' && result.value)
                .map(result => result.value)
                .slice(0, 8); // Берем первые 8 успешных результатов
            
            console.log('Успешно загружено данных:', this.slidesData.length);
            
            // Если нет данных, используем резервные
            if (this.slidesData.length === 0) {
                console.log('Используем резервные данные');
                this.loadFallbackData();
            }
            
        } catch (error) {
            console.error('Ошибка загрузки данных для слайдера:', error);
            this.loadFallbackData();
        }
    }
    
    async fetchWeatherData(city) {
        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${this.API_KEY}&lang=ru`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            return {
                city: data.name,
                country: data.sys.country,
                temperature: Math.round(data.main.temp),
                description: data.weather[0].description,
                icon: data.weather[0].main,
                humidity: data.main.humidity,
                windSpeed: Math.round(data.wind.speed),
                feelsLike: Math.round(data.main.feels_like)
            };
            
        } catch (error) {
            console.error(`Ошибка загрузки погоды для ${city}:`, error);
            return null;
        }
    }
    
    loadFallbackData() {
        // Резервные данные с разными городами
        this.slidesData = [
            {
                city: 'Москва',
                country: 'RU',
                temperature: this.getRandomTemp(10, 20),
                description: 'Облачно с прояснениями',
                icon: 'Clouds',
                humidity: 65,
                windSpeed: 12,
                feelsLike: 14
            },
            {
                city: 'Токио',
                country: 'JP',
                temperature: this.getRandomTemp(15, 25),
                description: 'Небольшой дождь',
                icon: 'Rain',
                humidity: 85,
                windSpeed: 8,
                feelsLike: 17
            },
            {
                city: 'Париж',
                country: 'FR',
                temperature: this.getRandomTemp(18, 28),
                description: 'Солнечно',
                icon: 'Clear',
                humidity: 45,
                windSpeed: 5,
                feelsLike: 23
            },
            {
                city: 'Нью-Йорк',
                country: 'US',
                temperature: this.getRandomTemp(12, 22),
                description: 'Переменная облачность',
                icon: 'Clouds',
                humidity: 60,
                windSpeed: 15,
                feelsLike: 19
            },
            {
                city: 'Лондон',
                country: 'GB',
                temperature: this.getRandomTemp(8, 18),
                description: 'Туман',
                icon: 'Fog',
                humidity: 75,
                windSpeed: 10,
                feelsLike: 9
            },
            {
                city: 'Дубай',
                country: 'AE',
                temperature: this.getRandomTemp(25, 35),
                description: 'Ясно',
                icon: 'Clear',
                humidity: 30,
                windSpeed: 12,
                feelsLike: 32
            },
            {
                city: 'Сидней',
                country: 'AU',
                temperature: this.getRandomTemp(20, 30),
                description: 'Ясно',
                icon: 'Clear',
                humidity: 55,
                windSpeed: 7,
                feelsLike: 22
            },
            {
                city: 'Берлин',
                country: 'DE',
                temperature: this.getRandomTemp(10, 20),
                description: 'Пасмурно',
                icon: 'Clouds',
                humidity: 70,
                windSpeed: 14,
                feelsLike: 11
            }
        ];
    }
    
    getRandomTemp(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    renderSlides() {
        // Очищаем контейнеры
        this.slidesContainer.innerHTML = '';
        this.dotsContainer.innerHTML = '';
        
        // Создаем слайды и точки
        this.slidesData.forEach((data, index) => {
            const slide = this.createSlideElement(data, index);
            this.slidesContainer.appendChild(slide);
            
            const dot = this.createDotElement(index);
            this.dotsContainer.appendChild(dot);
        });
        
        // Показываем первый слайд
        this.showSlide(0);
    }
    
    createSlideElement(data, index) {
        const slide = document.createElement('div');
        slide.className = `slide ${index === 0 ? 'active' : ''}`;
        
        // Конвертируем температуру если нужно
        const temperature = data.temperature;
        const unit = typeof Settings !== 'undefined' ? Settings.get('temperatureUnit') : 'celsius';
        let displayTemp;
        
        if (unit === 'fahrenheit') {
            const fahrenheit = (temperature * 9/5) + 32;
            displayTemp = `${Math.round(fahrenheit)}°F`;
        } else {
            displayTemp = `${temperature}°C`;
        }
        
        slide.innerHTML = `
            <div class="slide-content">
                <h3>${data.city}, ${this.getCountryName(data.country)}</h3>
                <div class="weather-icon">${this.getWeatherIcon(data.icon)}</div>
                <div class="temperature">${displayTemp}</div>
                <p>${data.description}</p>
                <div class="slide-details">
                    <span>💨 ${data.windSpeed} км/ч</span>
                    <span>💧 ${data.humidity}%</span>
                    <span>🌡️ Ощущается ${data.feelsLike}°C</span>
                </div>
            </div>
        `;
        return slide;
    }
    
    createDotElement(index) {
        const dot = document.createElement('span');
        dot.className = `dot ${index === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => this.goToSlide(index));
        return dot;
    }
    
    showLoadingState() {
        this.slidesContainer.innerHTML = `
            <div class="slide active">
                <div class="slide-content">
                    <h3>Загрузка данных...</h3>
                    <div class="weather-icon">⏳</div>
                    <div class="temperature">--°C</div>
                    <p>Получаем актуальные данные о погоде</p>
                    <div class="slide-details">
                        <span>💨 -- км/ч</span>
                        <span>💧 --%</span>
                        <span>🌡️ Ощущается --°C</span>
                    </div>
                </div>
            </div>
        `;
        
        this.dotsContainer.innerHTML = `
            <span class="dot active"></span>
        `;
    }
    
    getWeatherIcon(weatherType) {
        const icons = {
            'Clear': '☀️',
            'Clouds': '☁️',
            'Rain': '🌧️',
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Fog': '🌫️',
            'Smoke': '💨',
            'Haze': '🌫️'
        };
        return icons[weatherType] || '🌈';
    }
    
    getCountryName(countryCode) {
        const countries = {
            'RU': 'Россия',
            'JP': 'Япония',
            'FR': 'Франция',
            'US': 'США',
            'GB': 'Великобритания',
            'AE': 'ОАЭ',
            'AU': 'Австралия',
            'DE': 'Германия',
            'IT': 'Италия',
            'ES': 'Испания',
            'CZ': 'Чехия',
            'PL': 'Польша',
            'CA': 'Канада',
            'CN': 'Китай',
            'IN': 'Индия',
            'BR': 'Бразилия'
        };
        return countries[countryCode] || countryCode;
    }
    
    setupEventListeners() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prevSlide());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSlide());
        }
        
        // Пауза при наведении
        if (this.slidesContainer) {
            this.slidesContainer.addEventListener('mouseenter', () => {
                this.stopAutoSlide();
            });
            
            this.slidesContainer.addEventListener('mouseleave', () => {
                this.startAutoSlide();
            });
        }
        
        // Обновление данных при клике на слайд
        if (this.slidesContainer) {
            this.slidesContainer.addEventListener('click', (e) => {
                if (e.target.closest('.slide')) {
                    this.refreshData();
                }
            });
        }
        
        // Обновление температур при изменении настроек
        if (typeof document !== 'undefined') {
            document.addEventListener('settingsChanged', (event) => {
                this.updateTemperatures(event.detail.settings.temperatureUnit);
            });
        }
    }
    
    showSlide(index) {
        const slides = document.querySelectorAll('.slide');
        const dots = document.querySelectorAll('.dot');
        
        if (slides.length === 0 || dots.length === 0) return;
        
        // Скрываем все слайды
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        // Показываем выбранный слайд
        if (slides[index]) {
            slides[index].classList.add('active');
            dots[index].classList.add('active');
            this.currentSlide = index;
        }
    }
    
    nextSlide() {
        if (this.slidesData.length === 0) return;
        
        let next = this.currentSlide + 1;
        if (next >= this.slidesData.length) next = 0;
        this.showSlide(next);
    }
    
    prevSlide() {
        if (this.slidesData.length === 0) return;
        
        let prev = this.currentSlide - 1;
        if (prev < 0) prev = this.slidesData.length - 1;
        this.showSlide(prev);
    }
    
    goToSlide(index) {
        if (this.slidesData.length === 0) return;
        
        if (index >= 0 && index < this.slidesData.length) {
            this.showSlide(index);
        }
    }
    
    startAutoSlide() {
        if (this.slidesData.length <= 1) return; // Не нужно автоматическое переключение если слайд один
        
        this.stopAutoSlide(); // Останавливаем предыдущий интервал
        this.slideInterval = setInterval(() => {
            this.nextSlide();
        }, 5000); // Смена каждые 5 секунд
    }
    
    stopAutoSlide() {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }
    }
    
    updateTemperatures(unit) {
        const slides = document.querySelectorAll('.slide');
        slides.forEach((slide, index) => {
            const data = this.slidesData[index];
            if (!data) return;
            
            const tempElement = slide.querySelector('.temperature');
            if (tempElement) {
                const temperature = data.temperature;
                let displayTemp;
                
                if (unit === 'fahrenheit') {
                    const fahrenheit = (temperature * 9/5) + 32;
                    displayTemp = `${Math.round(fahrenheit)}°F`;
                } else {
                    displayTemp = `${temperature}°C`;
                }
                
                tempElement.textContent = displayTemp;
            }
        });
    }
    
    async refreshData() {
        this.stopAutoSlide();
        this.showLoadingState();
        await this.loadWeatherData();
        this.renderSlides();
        this.startAutoSlide();
        
        // Показываем уведомление
        this.showRefreshNotification();
    }
    
    showRefreshNotification() {
        if (typeof document !== 'undefined') {
            const notification = document.createElement('div');
            notification.className = 'notification info';
            notification.textContent = 'Данные слайдера обновлены';
            notification.style.cssText = `
                position: fixed;
                top: 100px;
                right: 30px;
                padding: 15px 20px;
                border-radius: 8px;
                color: white;
                z-index: 3000;
                font-weight: 500;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                animation: slideIn 0.3s ease;
                max-width: 300px;
                word-wrap: break-word;
                background: #2196F3;
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
    }
}

// Инициализация слайдера когда DOM загружен
document.addEventListener('DOMContentLoaded', () => {
    // Ждем немного чтобы убедиться что все загружено
    setTimeout(() => {
        new WeatherSlider();
    }, 1000);
});