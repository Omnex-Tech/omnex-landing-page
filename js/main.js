/**
 * Omnex Landing Page - Main JavaScript
 * Handles smooth scrolling, accessible mobile navigation, scroll reveal, and EmailJS form
 */

(function () {
  'use strict';

  // ===================================
  // EmailJS Configuration
  // ===================================
  const EMAILJS_CONFIG = {
    serviceId: 'service_whj9hvl',
    templateId: 'template_irfd2fc',
    publicKey: 'wHz_2PmRZNltQThkQ'
  };

  // ===================================
  // Configuration
  // ===================================
  const CONFIG = {
    scrollThreshold: 24,
    animationDelay: 80,
    smoothScrollOffset: 76
  };

  // ===================================
  // DOM Elements
  // ===================================
  const elements = {
    header: document.getElementById('header'),
    mobileToggle: document.getElementById('mobileToggle'),
    navList: document.getElementById('navList'),
    navLinks: document.querySelectorAll('.nav__link'),
    contactForm: document.getElementById('contactForm'),
    formStatus: document.getElementById('formStatus'),
    scrollElements: document.querySelectorAll('.fade-in-up')
  };

  // ===================================
  // Header Scroll Effect
  // ===================================
  function handleHeaderScroll() {
    if (!elements.header) return;
    if (window.scrollY > CONFIG.scrollThreshold) {
      elements.header.classList.add('scrolled');
    } else {
      elements.header.classList.remove('scrolled');
    }
  }

  // ===================================
  // Mobile Navigation Toggle
  // ===================================
  function setMobileNavState(isOpen, restoreFocus = false) {
    if (!elements.navList || !elements.mobileToggle) return;

    elements.navList.classList.toggle('active', isOpen);
    elements.mobileToggle.classList.toggle('active', isOpen);
    elements.mobileToggle.setAttribute('aria-expanded', String(isOpen));
    elements.mobileToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );

    const spans = elements.mobileToggle.querySelectorAll('span');
    if (spans.length === 3) {
      if (isOpen) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    }

    if (!isOpen && restoreFocus) {
      elements.mobileToggle.focus();
    }
  }

  function toggleMobileNav() {
    if (!elements.navList) return;
    const isOpen = !elements.navList.classList.contains('active');
    setMobileNavState(isOpen);
  }

  // ===================================
  // Smooth Scrolling
  // ===================================
  function smoothScroll(e) {
    const href = this.getAttribute('href');

    if (href && href.startsWith('#')) {
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        e.preventDefault();
        const prefersReducedMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        const targetPosition =
          targetElement.offsetTop - CONFIG.smoothScrollOffset;

        window.scrollTo({
          top: targetPosition,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });

        if (elements.navList && elements.navList.classList.contains('active')) {
          setMobileNavState(false);
        }
      }
    }
  }

  // ===================================
  // Intersection Observer for Animations
  // ===================================
  function setupScrollAnimations() {
    if (!elements.scrollElements.length) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, index * CONFIG.animationDelay);

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    elements.scrollElements.forEach((element) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(20px)';
      element.style.transition =
        'opacity 0.55s ease-out, transform 0.55s ease-out';
      observer.observe(element);
    });
  }

  // ===================================
  // Form Status & Notifications
  // ===================================
  function setFormStatus(message, type) {
    if (!elements.formStatus) return;
    elements.formStatus.textContent = message;
    elements.formStatus.className = 'form__status';
    if (type) {
      elements.formStatus.classList.add(`form__status--${type}`);
    }
  }

  function showNotification(message, type = 'info') {
    setFormStatus(message, type);

    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 14px 20px;
      background-color: ${type === 'success' ? '#047857' : type === 'error' ? '#b91c1c' : '#0066cc'};
      color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 31, 63, 0.25);
      z-index: 9999;
      max-width: 380px;
      font-size: 14px;
      line-height: 1.5;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 5000);
  }

  // ===================================
  // Contact Form Handler
  // ===================================
  function handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(elements.contactForm);
    const data = Object.fromEntries(formData);

    const name = (data.name || '').trim();
    const email = (data.email || '').trim();
    const company = (data.company || '').trim();
    const message = (data.message || '').trim();

    if (!name || !email || !message) {
      showNotification(
        'Por favor, preencha nome, e-mail e mensagem.',
        'error'
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showNotification('Por favor, insira um e-mail válido.', 'error');
      return;
    }

    if (typeof emailjs === 'undefined') {
      showNotification(
        'Serviço de envio indisponível no momento. Escreva diretamente para comercial@omnexmt.com.br.',
        'error'
      );
      return;
    }

    const submitButton = elements.contactForm.querySelector(
      'button[type="submit"]'
    );
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Enviando...';

    const formInputs = elements.contactForm.querySelectorAll(
      'input, textarea'
    );
    formInputs.forEach((input) => {
      input.disabled = true;
    });
    setFormStatus('', '');

    emailjs
      .send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          from_name: name,
          from_email: email,
          company: company || 'Não informado',
          message: message,
          to_email: 'comercial@omnexmt.com.br'
        },
        EMAILJS_CONFIG.publicKey
      )
      .then(() => {
        showNotification(
          'Mensagem enviada com sucesso! Retornaremos em breve.',
          'success'
        );
        elements.contactForm.reset();
      })
      .catch((error) => {
        console.error('EmailJS error:', error);
        showNotification(
          'Não foi possível enviar agora. Tente novamente ou escreva para comercial@omnexmt.com.br.',
          'error'
        );
      })
      .finally(() => {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
        formInputs.forEach((input) => {
          input.disabled = false;
        });
      });
  }

  // ===================================
  // Active Navigation Link
  // ===================================
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 120;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        elements.navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // ===================================
  // Throttle Helper
  // ===================================
  function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ===================================
  // Event Listeners
  // ===================================
  function initEventListeners() {
    window.addEventListener(
      'scroll',
      throttle(() => {
        handleHeaderScroll();
        updateActiveNavLink();
      }, 100)
    );

    if (elements.mobileToggle) {
      elements.mobileToggle.addEventListener('click', toggleMobileNav);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', smoothScroll);
    });

    if (elements.contactForm) {
      elements.contactForm.addEventListener('submit', handleFormSubmit);
    }

    document.addEventListener('click', (e) => {
      if (
        elements.navList &&
        elements.mobileToggle &&
        elements.navList.classList.contains('active') &&
        !elements.navList.contains(e.target) &&
        !elements.mobileToggle.contains(e.target)
      ) {
        setMobileNavState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (
        e.key === 'Escape' &&
        elements.navList &&
        elements.navList.classList.contains('active')
      ) {
        setMobileNavState(false, true);
      }
    });

    window.addEventListener(
      'resize',
      throttle(() => {
        if (
          window.innerWidth > 768 &&
          elements.navList &&
          elements.navList.classList.contains('active')
        ) {
          setMobileNavState(false);
        }
      }, 250)
    );
  }

  // ===================================
  // Initialize
  // ===================================
  function init() {
    setupScrollAnimations();
    initEventListeners();
    handleHeaderScroll();
    updateActiveNavLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
