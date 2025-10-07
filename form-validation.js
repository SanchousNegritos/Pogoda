class FormValidator {
    constructor() {
        this.form = document.getElementById('contact-form');
        this.submitBtn = document.getElementById('submit-btn');
        this.fields = {
            name: document.getElementById('name'),
            email: document.getElementById('email'),
            phone: document.getElementById('phone'),
            gender: document.getElementById('gender')
        };
        
        this.init();
    }
    
    init() {
        // Обработчики изменения полей
        Object.values(this.fields).forEach(field => {
            field.addEventListener('input', () => this.validateField(field));
            field.addEventListener('blur', () => this.validateField(field));
        });
        
        // Обработчик отправки формы
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Изначальная проверка
        this.checkFormValidity();
    }
    
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        switch(field.id) {
            case 'name':
                isValid = this.validateName(value);
                errorMessage = isValid ? '' : 'Имя должно содержать не менее 5 символов и состоять только из букв русского или латинского алфавита';
                break;
                
            case 'email':
                isValid = this.validateEmail(value);
                errorMessage = isValid ? '' : 'Введите корректный email (только латинские буквы и цифры, не более 20 символов)';
                break;
                
            case 'phone':
                isValid = this.validatePhone(value);
                errorMessage = isValid ? '' : 'Введите номер в формате +375-xx-xxx-xx-xx или 8(375)xx-xxx-xx-xx';
                break;
                
            case 'gender':
                isValid = value !== '';
                errorMessage = isValid ? '' : 'Выберите пол';
                break;
        }
        
        this.showError(field, isValid, errorMessage);
        this.checkFormValidity();
        
        return isValid;
    }
    
    validateName(name) {
        if (name.length < 5) return false;
        return /^[a-zA-Zа-яА-ЯёЁ\s]+$/.test(name);
    }
    
    validateEmail(email) {
        if (email.length > 20) return false;
        return /^[a-zA-Z0-9]+@[a-zA-Z0-9]+\.[a-zA-Z0-9]+$/.test(email);
    }
    
    validatePhone(phone) {
        const patterns = [
            /^\+375-\d{2}-\d{3}-\d{2}-\d{2}$/,
            /^8\(375\)\d{2}-\d{3}-\d{2}-\d{2}$/
        ];
        return patterns.some(pattern => pattern.test(phone));
    }
    
    showError(field, isValid, message) {
        const errorElement = document.getElementById(`${field.id}-error`);
        
        if (!isValid) {
            field.style.borderColor = '#e74c3c';
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        } else {
            field.style.borderColor = '#27ae60';
            errorElement.style.display = 'none';
        }
    }
    
    checkFormValidity() {
        const allValid = Object.values(this.fields).every(field => 
            this.validateField(field)
        );
        
        this.submitBtn.disabled = !allValid;
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (Object.values(this.fields).every(field => this.validateField(field))) {
            // Форма валидна, можно отправлять
            alert('Форма успешно отправлена!');
            this.form.reset();
            this.checkFormValidity();
        }
    }
}

// Инициализация валидации формы
document.addEventListener('DOMContentLoaded', () => {
    new FormValidator();
});

// Функция для генерации карточек
function generateCards() {
    const cardsContainer = document.getElementById('cards-container');
    const cardsData = [
        {
            title: "Погодные рекорды",
            content: "Пого́дные реко́рды — экстремальные метеорологические показатели, которые были официально зарегистрированы на поверхности Земли.",
            link: "https://ru.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B3%D0%BE%D0%B4%D0%BD%D1%8B%D0%B5_%D1%80%D0%B5%D0%BA%D0%BE%D1%80%D0%B4%D1%8B"
        },
        {
            title: "Год без лета",
            content: "«Год без ле́та» — 1816 год, в котором в Западной Европе и Северной Америке была необычайно холодная погода. До сегодняшнего дня он остаётся самым холодным годом с начала документирования погодных наблюдений. В США его также прозвали «тысяча восемьсот насмерть замёрзший» ",
            link: "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%B4_%D0%B1%D0%B5%D0%B7_%D0%BB%D0%B5%D1%82%D0%B0"
        },
        {
            title: "Самый дождливый город",
            content: "Черапунджи в Индии получает в среднем 11 777 мм осадков в год",
            link: "https://tochka.by/articles/turizm/nazvan_samyy_dozhdlivyy_gorod_v_mire_tuda_edut_tolpy_turistov/#:~:text=%D0%92%20%D0%9C%D0%B0%D1%83%D1%81%D0%B8%D0%BD%D1%80%D0%B0%D0%BC%D0%B5%20%D0%BD%D0%B5%20%D0%B4%D0%BE%D0%B6%D0%B4%D1%8C%20%D0%BD%D0%B5,%D0%B1%D0%B0%D0%BD%D0%B0%D0%BD%D0%BE%D0%B2%D1%8B%D1%85%20%D0%BB%D0%B8%D1%81%D1%82%D1%8C%D0%B5%D0%B2%2C%20%D0%BA%D0%BE%D1%82%D0%BE%D1%80%D1%8B%D0%B5%20%D0%BD%D0%B0%D0%BF%D0%BE%D0%BC%D0%B8%D0%BD%D0%B0%D1%8E%D1%82%20%D1%80%D0%B0%D0%BA%D1%83%D1%88%D0%BA%D1%83.&text=%D0%A7%D0%B8%D1%82%D0%B0%D0%B9%D1%82%D0%B5%20%D1%82%D0%B0%D0%BA%D0%B6%D0%B5:"
        },
        {
            title: "Самый солнечный город",
            content: "Юма в Аризоне имеет в среднем 4 015 часов солнечного сияния в год",
            link: "https://turistas.me/posts/id3885-za-vitaminom-d-samye-solnecnye-goroda-mira"
        }
    ];
    
    // Перемешиваем карточки
    const shuffledCards = [...cardsData].sort(() => Math.random() - 0.5);
    
    shuffledCards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.innerHTML = `
            <h3>${card.title}</h3>
            <p>${card.content}</p>
        `;
        cardElement.addEventListener('click', () => {
            window.open(card.link, '_blank');
        });
        cardsContainer.appendChild(cardElement);
    });
}

// Инициализация карточек
document.addEventListener('DOMContentLoaded', generateCards);

// Функция для плавной прокрутки
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({
        behavior: 'smooth'
    });
}