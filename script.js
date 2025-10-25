// script.js - ФИНАЛЬНАЯ, ПОЛНАЯ И РАБОЧАЯ ВЕРСИЯ

// =========================================================================
// 1. ДАННЫЕ ПРОДУКТОВ (МАССИВ ДЛЯ КОРЗИНЫ)
// =========================================================================

// Все данные о товарах (цена, изображение, название) теперь здесь.
const ALL_PRODUCTS = [
    { 
        id: 1, 
        name: 'Nike Air Force 1 Low', 
        price: 38000, 
        img: 'https://i.ebayimg.com/images/g/zJgAAOSwIrtmRJpy/s-l1600.jpg' 
    },
    { 
        id: 2, 
        name: 'Adidas Samba OG Black', 
        price: 35000, 
        img: 'https://cdnru.4stand.com/large/ea/33/ea3332939c87d0ffca33f57a22085c8d3561a4f9.webp' 
    },
    { 
        id: 3, 
        name: 'Nike Air Max 97 Silver', 
        price: 55000, 
        img: 'https://cdn.sanity.io/images/c1chvb1i/production/315498d62924fc408e128ab13f29f3df510f1722-1100x735.jpg/LEBRON-XII-NSW-LIFESTYLE-QS-DM0027_001_A_PREM.jpg' 
    },
    { 
        id: 4, 
        name: 'Adidas Superstar White', 
        price: 32000, 
        img: 'https://i8.amplience.net/i/jpl/fp_714035_a?v=1' 
    },
    { 
        id: 5, 
        name: 'Nike Dunk Low Retro', 
        price: 45000, 
        img: 'https://avatars.mds.yandex.net/i?id=c37ea2fdb0d0f87d09da9bd911628e0c_l-4687875-images-thumbs&n=13' 
    },
    { 
        id: 6, 
        name: 'Adidas Gazelle Green', 
        price: 38990, 
        img: 'https://i.pinimg.com/originals/bc/7b/3d/bc7b3d96c630bcefa91378f9cc222dd0.jpg' 
    },
];

// --- DOM Элементы и Глобальные Переменные ---
const cartIcon = document.getElementById('cartIcon');
const cartCountElement = document.getElementById('cartCount');
const cartModal = document.getElementById('cartModal');
const closeModalBtn = document.getElementById('closeModal');
const cartItemsElement = document.getElementById('cartItems');
const totalPriceElement = document.getElementById('totalPrice');
const cartFooter = document.getElementById('cartFooter');
const checkoutTotalElement = document.getElementById('checkoutTotal');
const cartView = document.getElementById('cartView');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutBtn = document.getElementById('checkoutBtn');
const backToCartBtn = document.getElementById('backToCart');
const orderForm = document.getElementById('orderForm');
const successOrder = document.getElementById('successOrder');
const modalTitle = document.getElementById('modalTitle');
const continueBtn = document.getElementById('continueBtn');
const heroButton = document.getElementById('heroButton');

const productSearchInput = document.getElementById('productSearch');
const productsGrid = document.getElementById('productsGrid');
const productCards = document.querySelectorAll('.product-card');

let cart = JSON.parse(localStorage.getItem('stepstyle_cart')) || [];


// =========================================================================
// 2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =========================================================================

const formatPrice = (price) => {
    const num = Number(price) || 0; 
    return num.toLocaleString('ru-RU') + ' ₸';
};

// --- Обновление корзины в целом ---
function updateCart() {
    localStorage.setItem('stepstyle_cart', JSON.stringify(cart));
    renderCartItems();
    updateCartCount();
    updateCartTotal();
    checkCartStatus();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = count;
}

function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalPriceElement.textContent = formatPrice(total);
    checkoutTotalElement.textContent = formatPrice(total);
}

function checkCartStatus() {
    if (cart.length === 0) {
        cartItemsElement.innerHTML = '<div class="empty-cart">Ваша корзина пуста 😔</div>';
        cartFooter.style.display = 'none';
    } else {
        cartFooter.style.display = 'block';
    }
}

// =========================================================================
// 3. ЛОГИКА ДОБАВЛЕНИЯ И ОТОБРАЖЕНИЯ
// =========================================================================

function renderCartItems() {
    cartItemsElement.innerHTML = '';
    
    if (cart.length === 0) {
        checkCartStatus();
        return;
    }

    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.setAttribute('data-id', item.id);

        itemDiv.innerHTML = `
            <img src="${item.img}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
                <div class="quantity-controls">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="remove-btn" data-id="${item.id}"><i class="fa-solid fa-trash-can"></i></button>
        `;
        cartItemsElement.appendChild(itemDiv);
    });

    // Добавление слушателей для кнопок внутри корзины
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            const type = e.currentTarget.classList.contains('plus') ? 'plus' : 'minus';
            updateQuantity(id, type);
        });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            removeItem(id);
        });
    });
}

function addToCart(productData) {
    const existingItem = cart.find(item => item.id === productData.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...productData, quantity: 1 });
    }
    updateCart();
}

function updateQuantity(id, type) {
    const item = cart.find(i => i.id === id);
    if (item) {
        if (type === 'plus') {
            item.quantity += 1;
        } else if (type === 'minus') {
            item.quantity -= 1;
            if (item.quantity < 1) {
                removeItem(id);
                return;
            }
        }
        updateCart();
    }
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// Слушатели для кнопок "Добавить в корзину" на главной странице
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'));
        
        // Получаем данные товара из массива ALL_PRODUCTS
        const productData = ALL_PRODUCTS.find(p => p.id === id);

        if (productData) {
            addToCart(productData);
            createRipple(e); // Добавляем ripple эффект
        }
    });
});

// =========================================================================
// 4. ЛОГИКА МОДАЛЬНОГО ОКНА И ОФОРМЛЕНИЯ ЗАКАЗА
// =========================================================================

function viewCart() {
    modalTitle.textContent = 'Корзина';
    cartView.style.display = 'block';
    checkoutForm.classList.remove('active');
    successOrder.classList.remove('active');
    updateCartTotal(); 
}

function viewCheckout() {
    if (cart.length === 0) {
          alert('Корзина пуста. Невозможно оформить заказ.');
          return;
    }
    modalTitle.textContent = 'Оформление заказа';
    cartView.style.display = 'none';
    checkoutForm.classList.add('active');
    updateCartTotal(); 
}

function viewSuccess(orderNum) {
    modalTitle.textContent = 'Спасибо за заказ!';
    cartView.style.display = 'none';
    checkoutForm.classList.remove('active');
    successOrder.classList.add('active');
    document.getElementById('orderNumber').textContent = orderNum;
}

// Открытие/закрытие модального окна
cartIcon.addEventListener('click', () => {
    cartModal.classList.add('active');
    viewCart();
});

closeModalBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
});

cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        cartModal.classList.remove('active');
    }
});

checkoutBtn.addEventListener('click', viewCheckout);
backToCartBtn.addEventListener('click', viewCart);
continueBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
    viewCart();
});

// Валидация и отправка формы
orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isValid = true;
    const requiredFields = ['fullName', 'emailCheckout', 'phone', 'address', 'cardNumber', 'cardExpiry', 'cardCvv'];

    requiredFields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        input.classList.remove('error');
        
        // Простая проверка на заполненность
        if (input.value.trim() === '') {
            input.classList.add('error');
            isValid = false;
        } else if (fieldId === 'emailCheckout' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
             input.classList.add('error');
             isValid = false;
        } 
        // Дополнительные проверки (длина маски)
        else if (fieldId === 'phone' && input.value.replace(/\D/g, '').length !== 11) {
             input.classList.add('error');
             isValid = false;
        } else if (fieldId === 'cardNumber' && input.value.replace(/\s/g, '').length !== 16) {
             input.classList.add('error');
             isValid = false;
        } else if (fieldId === 'cardExpiry' && input.value.length !== 5) {
             input.classList.add('error');
             isValid = false;
        } else if (fieldId === 'cardCvv' && input.value.length !== 3) {
             input.classList.add('error');
             isValid = false;
        }
    });

    if (isValid) {
        const orderNumber = Math.floor(Math.random() * 90000) + 10000;
        
        cart = [];
        updateCart();
        orderForm.reset();

        viewSuccess(orderNumber);
    } 
});


// =========================================================================
// 5. МАГИЯ И АНИМАЦИИ
// =========================================================================

// --- Маски ввода (Input Masks) ---

// Маска для телефона: +7 (___) ___-__-__
document.getElementById('phone').addEventListener('input', function (e) {
    let input = e.target;
    let value = input.value.replace(/\D/g, ''); 
    if (value.startsWith('8')) value = '7' + value.substring(1);
    if (value.length > 11) value = value.substring(0, 11);
    
    let formattedValue = '';
    if (value.length >= 1) formattedValue += '+7 ';
    
    let digits = value.substring(1);
    
    if (digits.length > 0) formattedValue += '(' + digits.substring(0, 3);
    if (digits.length >= 4) formattedValue += ') ' + digits.substring(3, 6);
    if (digits.length >= 7) formattedValue += '-' + digits.substring(6, 8);
    if (digits.length >= 9) formattedValue += '-' + digits.substring(8, 10);
    
    input.value = formattedValue.trim();
});


// Маска для номера карты: ____ ____ ____ ____
document.getElementById('cardNumber').addEventListener('input', function (e) {
    let input = e.target;
    let value = input.value.replace(/\s/g, '').replace(/\D/g, '');
    let formattedValue = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formattedValue += ' ';
        }
        formattedValue += value[i];
    }
    input.value = formattedValue.trim().substring(0, 19);
});

// Маска для срока действия: MM/YY
document.getElementById('cardExpiry').addEventListener('input', function (e) {
    let input = e.target;
    let value = input.value.replace(/\D/g, '');
    let formattedValue = '';

    if (value.length > 0) formattedValue += value.substring(0, 2);
    if (value.length >= 3) formattedValue += '/' + value.substring(2, 4);

    if (value.length >= 2) {
        const month = parseInt(value.substring(0, 2));
        if (month === 0) formattedValue = '01' + formattedValue.substring(2);
        else if (month > 12) formattedValue = '12' + formattedValue.substring(2);
    }

    input.value = formattedValue.trim().substring(0, 5);
});

// Маска для CVV
document.getElementById('cardCvv').addEventListener('input', function (e) {
    e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
});


// --- Эффекты (Preloader, Scroll, Ripple) ---

// Скрытие прелоадера
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelector('.preloader').classList.add('hidden');
    }, 800);
});

// Прогресс-бар скролла и скрытие хедера
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    document.querySelector('.scroll-progress').style.width = scrolled + '%';

    const header = document.querySelector('header');
    let currentScroll = window.scrollY || document.documentElement.scrollTop;

    // Скрытие хедера при скролле вниз (если не в самом начале)
    if (currentScroll > lastScrollTop && currentScroll > 100) {
        header.classList.add('hidden');
    } else {
        header.classList.remove('hidden');
    }
    lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});

// Бургер-меню
const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navLinks.classList.toggle('active');
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        burger.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Плавная прокрутка кнопки Hero
heroButton.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
});

// Печатающийся текст
const text = "Шагай в стиле с лучшей обувью";
const typewriter = document.getElementById('typewriter');
let i = 0;

function typeWriter() {
    if (i < text.length) {
        typewriter.innerHTML += text.charAt(i);
        i++;
        setTimeout(typeWriter, 80);
    }
}
setTimeout(typeWriter, 1000);

// Ripple эффект 
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
    ripple.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
    ripple.classList.add('ripple');

    const ripples = button.getElementsByClassName('ripple');
    if (ripples.length > 0) {
        ripples[0].remove();
    }

    button.appendChild(ripple);
}

document.querySelectorAll('.cta-button, .add-to-cart, .newsletter-button').forEach(button => {
    // Проверяем, чтобы не привязывать к "add-to-cart" дважды, если они привязаны выше
    if (!button.classList.contains('add-to-cart')) {
        button.addEventListener('click', createRipple);
    }
});


// --- Анимация элементов при скролле (Intersection Observer) ---

// 1. Счетчик статистики
const statItems = document.querySelectorAll('.stat-item');
let statsAnimated = false;

function animateCounter(element) {
    const numberElement = element.querySelector('.stat-number');
    const target = parseInt(numberElement.getAttribute('data-target'));
    const duration = 2000;
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            numberElement.textContent = target.toLocaleString('ru-RU');
            clearInterval(timer);
        } else {
            numberElement.textContent = Math.floor(current).toLocaleString('ru-RU');
        }
    }, stepTime);
}

const statObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
            statItems.forEach((item, index) => {
                 item.classList.add('visible');
                 setTimeout(() => animateCounter(item), index * 200);
            });
            statsAnimated = true;
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelector('.stats').id && statObserver.observe(document.querySelector('.stats'));


// 2. Анимация карточек товаров
const productObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const index = Array.from(productCards).indexOf(entry.target);
            entry.target.style.setProperty('--delay', `${index * 0.1}s`);
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });

productCards.forEach(card => {
    productObserver.observe(card);
});

// --- Логика Поиска ---

function filterProducts() {
    const query = productSearchInput.value.toLowerCase().trim();
    
    productCards.forEach(card => {
        const name = card.querySelector('.product-name').textContent.toLowerCase();
        
        if (name.includes(query)) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

// Слушатель для поля поиска
productSearchInput.addEventListener('input', filterProducts);


// --- Форма подписки ---
const newsletterForm = document.getElementById('newsletterForm');
const emailInput = document.getElementById('emailInput');
const successMessage = document.getElementById('successMessage');

newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailRegex.test(email)) {
        console.log(`Подписка: Email ${email} успешно отправлен.`);
        
        successMessage.classList.add('show');
        emailInput.classList.remove('shake');
        emailInput.value = '';

        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 3000);
        
    } else {
        emailInput.classList.add('shake');
        setTimeout(() => emailInput.classList.remove('shake'), 500);
    }
});


// Инициализация корзины при загрузке
updateCart();