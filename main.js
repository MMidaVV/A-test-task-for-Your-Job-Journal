document.addEventListener('DOMContentLoaded', () => {
    const bookBtn = document.getElementById('hero-book-btn');
    const formSection = document.getElementById('booking-form');
    
    if (bookBtn && formSection) {
        bookBtn.addEventListener('click', (e) => {
            e.preventDefault();
            formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    const galleryImages = document.querySelectorAll('.gallery__image img');
    const dots = document.querySelectorAll('.gallery__dot');
    const leftButton = document.querySelector('.gallery__left-button');
    const rightButton = document.querySelector('.gallery__right-button');
    
    const totalImages = 9;
    let currentIndex = 0;
    
    const getVisibleCount = () => window.innerWidth < 960 ? 1 : 3;
    
    const updateGallery = () => {
        const visibleCount = getVisibleCount();
        
        for (let i = 0; i < visibleCount; i++) {
            const imageNumber = (currentIndex + i) % totalImages + 1;
            galleryImages[i].src = `./public/png/c${imageNumber}.png`;
            galleryImages[i].alt = `Image ${imageNumber}`;
        }
        
        dots.forEach((dot, index) => {
            dot.classList.toggle('gallery__selected-dot', index === currentIndex);
        });
    };
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateGallery();
        });
    });
    
    leftButton.addEventListener('click', () => {
        currentIndex = currentIndex <= 0 ? totalImages - 1 : currentIndex - 1;
        updateGallery();
    });
    
    rightButton.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % totalImages;
        updateGallery();
    });
    
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(updateGallery, 250);
    });

    const popUp = document.querySelector('.pop-up');
    const closeBtn = document.getElementById('closePopUpBtn');
    
    const closePopUp = () => {
        if (!popUp) return;
        popUp.classList.remove('pop-up--active');
        document.body.style.overflow = '';
    };
    
    closeBtn?.addEventListener('click', closePopUp);
    
    popUp?.addEventListener('click', (e) => {
        if (e.target === popUp) closePopUp();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popUp?.classList.contains('pop-up--active')) {
            closePopUp();
        }
    });

    updateGallery();

    const submitBtn = document.getElementById('submitBtn');
    const inputs = formSection?.querySelectorAll('.form__input') || [];

    const validators = {
        name: (val) => val.trim().length >= 2 ? '' : 'Минимум 2 символа',
        surname: (val) => val.trim().length >= 2 ? '' : 'Минимум 2 символа',
        email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'Некорректный email',
        phone: (val) => {
            const cleaned = val.replace(/\D/g, '');
            return cleaned.length === 11 ? '' : 'Введите 11 цифр (например, +7 999 123-45-67)';
        }
    };

    const formatPhone = (input) => {
        let val = input.value.replace(/\D/g, '');
        if (val.startsWith('8')) val = '7' + val.slice(1);
        if (!val.startsWith('7')) val = '7' + val;
        
        let formatted = '+7';
        if (val.length > 1) formatted += ' (' + val.slice(1, 4);
        if (val.length >= 5) formatted += ') ' + val.slice(4, 7);
        if (val.length >= 8) formatted += '-' + val.slice(7, 9);
        if (val.length >= 10) formatted += '-' + val.slice(9, 11);
        
        input.value = formatted;
        return formatted;
    };

    const validateField = (input, showErrors = true) => {
        const type = input.dataset.validate;
        const errorSpan = document.getElementById(`error-${type}`);
        const validator = validators[type];
        
        if (!validator || !errorSpan) return true;
        
        const error = validator(input.value);
        if (error) {
            if (showErrors) {
                input.classList.add('error');
                input.classList.remove('success');
                errorSpan.textContent = error;
            }
            return false;
        } else {
            if (showErrors) {
                input.classList.remove('error');
                input.classList.add('success');
                errorSpan.textContent = '';
            }
            return true;
        }
    };

    const checkFormValidity = (showErrors = false) => {
        const allValid = Array.from(inputs).every(input => validateField(input, showErrors));
        if (submitBtn) submitBtn.disabled = !allValid;
        return allValid;
    };

    inputs.forEach(input => {
        if (input.dataset.validate === 'phone') {
            input.addEventListener('input', () => formatPhone(input));
        }
        
        input.addEventListener('input', () => checkFormValidity(true));
        input.addEventListener('blur', () => validateField(input, true));
    });

    formSection?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (checkFormValidity(true)) {
            const formData = Object.fromEntries(new FormData(formSection));
            console.log('Форма отправлена:', formData);
            
            popUp?.classList.add('pop-up--active');
            document.body.style.overflow = 'hidden';
            
            formSection.reset();
            inputs.forEach(input => {
                input.classList.remove('success', 'error');
            });
            if (submitBtn) submitBtn.disabled = true;
        }
    });

    checkFormValidity(false);
});