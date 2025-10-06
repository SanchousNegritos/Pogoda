// Валидация формы
class FormValidator {
    constructor() {
        this.form = document.getElementById('contact-form');
        this.submitBtn = document.getElementById('submit-btn');
        this.fields = {
            name: document.getElementById('contact-name'),
            email: document.getElementById('contact-email'),
            phone: document.getElementById('contact-phone'),
            gender: document.getElementById('contact-gender')
        };
        
        this.init();
    }
    
    init() {
        // Валидация в реальном времени
        Object.values(this.fields).forEach(field => {
            field.addEventListener('input', () => this.validateField(field));
            field.addEventListener('blur', () => this.validateField(field));
        });
        
        // Отправка формы
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Маска для телефона
        this.fields.phone.addEventListener('input', (e) => this.formatPhone(e));
    }
    
    validateField(field) {
        const errorElement = field.parentElement.querySelector('.error-message');
        let isValid = true;
        let message = '';
        
        switch(field.name) {
            case 'name':
                isValid = this.validateName(field.value);
                message = isValid ? '' : 'Имя должно содержать не менее 5 букв (только русские/латинские буквы и пробелы)';
                break;
                
            case 'email':
                isValid = this.validateEmail(field.value);
                message = isValid ? '' : 'Введите корректный email (максимум 20 символов)';
                break;
                
            case 'phone':
                isValid = this.validatePhone(field.value);
                message = isValid ? '' : 'Формат: +375-XX-XXX-XX-XX или 8(375)XX-XXX-XX-XX';
                break;
                
            case 'gender':
                isValid = field.value !== '';
                message = isValid ? '' : 'Выберите пол';
                break;
        }
        
        // Обновление UI
        if (isValid) {
            field.classList.remove('error');
            field.classList.add('valid');
        } else {
            field.classList.remove('valid');
            field.classList.add('error');
        }
        
        errorElement.textContent = message;
        
        // Проверка всей формы
        this.checkFormValidity();
    }
    
    validateName(name) {
        const regex = /^[A-Za-zА-Яа-яЁё\s]{5,}$/;
        return regex.test(name);
    }
    
    validateEmail(email) {
        const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
        return regex.test(email) && email.length <= 20;
    }
    
    validatePhone(phone) {
        const regex = /^(\+375-\d{2}-\d{3}-\d{2}-\d{2}|8\(375\)\d{2}-\d{3}-\d{2}-\d{2})$/;
        return regex.test(phone);
    }
    
    formatPhone(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.startsWith('375')) {
            value = '+375' + value.slice(3);
        } else if (value.startsWith('80')) {
            value = '8(375)' + value.slice(2);
        }
        
        // Форматирование
        if (value.startsWith('+375') && value.length > 4) {
            value = value.slice(0, 4) + '-' + value.slice(4);
        }
        if (value.startsWith('+375-') && value.length > 7) {
            value = value.slice(0, 7) + '-' + value.slice(7);
        }
        if (value.startsWith('+375-') && value.length > 11) {
            value = value.slice(0, 11) + '-' + value.slice(11);
        }
        if (value.startsWith('+375-') && value.length > 14) {
            value = value.slice(0, 14) + '-' + value.slice(14);
        }
        
        e.target.value = value;
    }
    
    checkFormValidity() {
        const isNameValid = this.validateName(this.fields.name.value);
        const isEmailValid = this.validateEmail(this.fields.email.value);
        const isPhoneValid = this.validatePhone(this.fields.phone.value);
        const isGenderValid = this.fields.gender.value !== '';
        
        const isValid = isNameValid && isEmailValid && isPhoneValid && isGenderValid;
        
        this.submitBtn.disabled = !isValid;
        return isValid;
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (this.checkFormValidity()) {
            // Имитация отправки
            alert('Форма успешно отправлена!');
            this.form.reset();
            this.submitBtn.disabled = true;
            
            // Сброс стилей
            Object.values(this.fields).forEach(field => {
                field.classList.remove('valid', 'error');
            });
        }
    }
}

// Генерация карточек
// Генерация карточек в стиле Weather Magic
function generateCards() {
    const cardsContainer = document.getElementById('cards-container');
    const cards = [
        { 
            title: 'Москва', 
            desc: 'Столица России с богатой историей и культурой', 
            link: 'https://example.com/moscow',
            icon: '🏛️'
        },
        { 
            title: 'Лондон', 
            desc: 'Столица Великобритании, город королевских традиций', 
            link: 'https://example.com/london',
            icon: '👑'
        },
        { 
            title: 'Париж', 
            desc: 'Город любви и мировой столицы моды', 
            link: 'https://example.com/paris',
            icon: '🗼'
        },
        { 
            title: 'Токио', 
            desc: 'Современная столица Японии с древними традициями', 
            link: 'https://example.com/tokyo',
            icon: '🗾'
        },
        { 
            title: 'Нью-Йорк', 
            desc: 'Город небоскребов и культурного разнообразия', 
            link: 'https://example.com/newyork',
            icon: '🗽'
        },
        { 
            title: 'Дубай', 
            desc: 'Современный мегаполис в сердце пустыни', 
            link: 'https://example.com/dubai',
            icon: '🏙️'
        }
    ];
    
    // Перемешивание карточек
    const shuffledCards = [...cards].sort(() => Math.random() - 0.5);
    
    cardsContainer.innerHTML = shuffledCards.map(card => `
        <div class="card" onclick="window.open('${card.link}', '_blank')">
            <div class="card-icon">${card.icon}</div>
            <h3>${card.title}</h3>
            <p>${card.desc}</p>
            <button class="card-btn">Исследовать погоду</button>
        </div>
    `).join('');
}
// Плавная прокрутка
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({
        behavior: 'smooth'
    });
}

// Навигационное меню
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
            
            // Обновление активного элемента
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Отслеживание скролла для обновления активного пункта
    window.addEventListener('scroll', () => {
        const sections = document.querySelectorAll('.section');
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    });
}

// Инициализация всего
document.addEventListener('DOMContentLoaded', () => {
    new FormValidator();
    generateCards();
    initNavigation();
});