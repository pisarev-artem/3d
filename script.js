// ============================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavbar();
    initScrollAnimations();
    initProcessScroll();
    initCounterAnimation();
    initContactForm();
    initBurgerMenu();
    initParallax();
});

// ============================================
// ЧАСТИЦЫ НА ФОНЕ HERO
// ============================================

function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (4 + Math.random() * 4) + 's';
        
        // Случайный размер
        const size = 2 + Math.random() * 3;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        
        // Случайный цвет (акцентные)
        const colors = ['#6c63ff', '#00d4ff', '#a78bfa', '#67e8f9'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        container.appendChild(particle);
    }
}

// ============================================
// НАВИГАЦИЯ - ЭФФЕКТ ПРИ СКРОЛЛЕ
// ============================================

function initNavbar() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ============================================
// БУРГЕР-МЕНЮ (МОБИЛЬНОЕ)
// ============================================

function initBurgerMenu() {
    const burger = document.getElementById('burger');
    const navLinks = document.querySelector('.nav-links');
    
    if (!burger || !navLinks) return;
    
    burger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        burger.classList.toggle('active');
    });
    
    // Закрытие при клике на ссылку
    navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            burger.classList.remove('active');
        });
    });
}

// ============================================
// SCROLL АНИМАЦИИ (Intersection Observer)
// ============================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Добавляем задержку для каскадного появления
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
            }
        });
    }, observerOptions);

    // Наблюдаем за всеми элементами с анимацией
    const animatedElements = document.querySelectorAll(
        '[data-scroll-reveal], .stage, .portfolio-item, .service-card, .about-text, .about-stats, .contact-info, .contact-form'
    );

    animatedElements.forEach((el, index) => {
        // Каскадная задержка для групп элементов
        if (el.classList.contains('portfolio-item') || el.classList.contains('service-card')) {
            el.dataset.delay = (index % 4) * 150;
        }
        if (el.classList.contains('stage')) {
            el.dataset.delay = index * 200;
        }
        observer.observe(el);
    });
}

// ============================================
// ПРОЦЕСС МОДЕЛИРОВАНИЯ - ЭФФЕКТ "НАКЛЕИВАНИЯ"
// ============================================

function initProcessScroll() {
    const revealContainer = document.getElementById('process-reveal');
    const layer2 = document.getElementById('reveal-layer-2');
    const layer3 = document.getElementById('reveal-layer-3');
    const indicators = document.querySelectorAll('.reveal-indicator-dot');
    
    if (!revealContainer || !layer2 || !layer3) return;

    function updateReveal() {
        const rect = revealContainer.getBoundingClientRect();
        const containerHeight = revealContainer.offsetHeight;
        const windowHeight = window.innerHeight;
        
        // Прогресс скролла внутри контейнера (0 to 1)
        // 0 = контейнер только появился внизу экрана
        // 1 = контейнер полностью прокручен
        const scrollableDistance = containerHeight - windowHeight;
        const scrolled = -rect.top;
        const progress = Math.max(0, Math.min(1, scrolled / scrollableDistance));
        
        /*
         * Распределение прогресса по фазам:
         * 0.00 - 0.10: видна только базовая модель (фаза 1)
         * 0.10 - 0.50: текстуры "наклеиваются" снизу вверх (фаза 2)
         * 0.50 - 0.55: пауза, видна текстурированная модель
         * 0.55 - 0.95: финальный рендер "наклеивается" снизу вверх (фаза 3)
         * 0.95 - 1.00: финальное состояние
         */
        
        // Фаза 2: появление текстур (прогресс 0.10 → 0.50)
        let layer2Progress = 0;
        if (progress >= 0.10 && progress <= 0.50) {
            layer2Progress = (progress - 0.10) / 0.40;
        } else if (progress > 0.50) {
            layer2Progress = 1;
        }
        
        // Фаза 3: появление финального рендера (прогресс 0.55 → 0.95)
        let layer3Progress = 0;
        if (progress >= 0.55 && progress <= 0.95) {
            layer3Progress = (progress - 0.55) / 0.40;
        } else if (progress > 0.95) {
            layer3Progress = 1;
        }
        
        // Применяем clip-path: inset(top right bottom left)
        // inset(100% 0 0 0) = полностью скрыто
        // inset(0% 0 0 0) = полностью видно
        // При уменьшении top от 100% до 0% картинка появляется СВЕРХУ ВНИЗ
        // Нам нужно СНИЗУ ВВЕРХ, поэтому используем другой подход:
        // clip-path: inset(0 0 X% 0) где X идёт от 100% до 0%
        // Это значит: невидимая часть снизу уменьшается → картинка растёт снизу вверх
        
        const layer2Clip = 100 - (layer2Progress * 100);
        const layer3Clip = 100 - (layer3Progress * 100);
        
        layer2.style.clipPath = `inset(${layer2Clip}% 0 0 0)`;
        layer3.style.clipPath = `inset(${layer3Clip}% 0 0 0)`;
        
        // Обновляем индикаторы
        let activeIndicator = 1;
        if (progress >= 0.10) activeIndicator = 2;
        if (progress >= 0.55) activeIndicator = 3;
        
        indicators.forEach((dot, index) => {
            if (index < activeIndicator) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // Используем requestAnimationFrame для плавности
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateReveal();
                ticking = false;
            });
            ticking = true;
        }
    });
    
    // Первоначальный вызов
    updateReveal();
}

// ============================================
// АНИМАЦИЯ СЧЁТЧИКОВ
// ============================================

function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const observerOptions = {
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const countTo = parseInt(target.dataset.count);
                animateCounter(target, countTo);
                observer.unobserve(target);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (easeOutExpo)
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (target - start) * eased);
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target;
        }
    }
    
    requestAnimationFrame(update);
}

// ============================================
// КОНТАКТНАЯ ФОРМА
// ============================================
function initContactForm() {
    const form = document.getElementById('contact-form');
    const successMsg = document.getElementById('form-success');
    
    if (!form) return;

    const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xwlbvbqb'; 


    const inputs = form.querySelectorAll('input:not([type="checkbox"]), textarea');
    const consentCheckbox = form.querySelector('#privacy-consent');
    const submitBtn = form.querySelector('.btn-submit');
    
    inputs.forEach(input => {
        const checkFilled = () => {
            if (input.value.trim() !== '') {
                input.classList.add('filled');
            } else {
                input.classList.remove('filled');
            }
        };

        input.addEventListener('input', checkFilled);
        input.addEventListener('blur', checkFilled);
        input.addEventListener('change', checkFilled);
        

        setTimeout(checkFilled, 100);
    });


    if (consentCheckbox && submitBtn) {
        submitBtn.disabled = !consentCheckbox.checked;

        consentCheckbox.addEventListener('change', () => {
            submitBtn.disabled = !consentCheckbox.checked;
        });
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (consentCheckbox && !consentCheckbox.checked) {
            return;
        }


        if (submitBtn) submitBtn.disabled = true;
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        try {
            const response = await fetch(FORMSPREE_ENDPOINT, {
                method: 'POST',
                body: JSON.stringify(data),
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                if (successMsg) {
                    successMsg.classList.add('show');
                }
                
                form.reset();
                

                inputs.forEach(input => input.classList.remove('filled'));
                

                if (submitBtn && consentCheckbox) {
                    submitBtn.disabled = true;
                }
                
                setTimeout(() => {
                    if (successMsg) {
                        successMsg.classList.remove('show');
                    }
                }, 5000);
            } else {
                const errorData = await response.json();
                console.error('Formspree error:', errorData);
                alert('Ошибка при отправке формы. Пожалуйста, попробуйте еще раз.');
                // Возвращаем кнопку в активное состояние при ошибке
                if (submitBtn) submitBtn.disabled = false;
            }
        } catch (error) {
            console.error('Network error:', error);
            alert('Ошибка сети. Проверьте подключение к интернету и попробуйте снова.');
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}


// ============================================
// ПАРАЛЛАКС ЭФФЕКТ
// ============================================

function initParallax() {
    const hero = document.querySelector('.hero');
    const heroContent = document.querySelector('.hero-content');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        
        if (heroContent && scrolled < window.innerHeight) {
            heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
            heroContent.style.opacity = 1 - (scrolled / window.innerHeight);
        }
    });
    
    // Эффект движения мыши на hero
    if (hero) {
        hero.addEventListener('mousemove', (e) => {
            const rect = hero.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            
            const particles = document.getElementById('particles');
            if (particles) {
                particles.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
            }
        });
    }
}

// ============================================
// ПЛАВНАЯ ПРОКРУТКА К СЕКЦИЯМ
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
