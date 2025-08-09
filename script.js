// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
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

// Header background change on scroll
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    // Scrolled state - more opaque white background with border
    header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
    header.style.borderBottom = '1px solid rgba(229, 231, 235, 0.8)';
    header.style.backdropFilter = 'blur(12px)';
    header.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)';
  } else {
    // Top state - transparent
    header.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
    header.style.borderBottom = '1px solid rgba(229, 231, 235, 0.3)';
    header.style.backdropFilter = 'blur(8px)';
    header.style.boxShadow = 'none';
  }
});

// Agents carousel functionality
class ScrollExpandVideo {
  constructor() {
    console.log('ScrollExpandVideo constructor called');
    this.section = document.querySelector('.scroll-expand-section');
    if (!this.section) {
      console.error('scroll-expand-section not found!');
      return;
    }
    console.log('Section found:', this.section);

    this.scrollProgress = 0;
    this.showContent = false;
    this.mediaFullyExpanded = false;
    this.touchStartY = 0;
    this.isMobile = window.innerWidth < 768;
    this.isActive = false;
    this.isVisible = false;
    this.container = this.section; // Definir container como a própria seção

    this.elements = {
      media: this.section.querySelector('.scroll-expand-media'),
      videoContainer: this.section.querySelector('.video-container'),
      titleFirst: this.section.querySelector('.expand-title-first'),
      titleRest: this.section.querySelector('.expand-title-rest'),
      scrollHint: this.section.querySelector('.expand-scroll-hint'),
      date: this.section.querySelector('.expand-date'),
      details: this.section.querySelector('.scroll-expand-details'),
      videoOverlay: this.section.querySelector('.video-overlay')
    };

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupObserver();
    this.handleResize();
  }

  setupObserver() {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        console.log('Intersection Observer:', {
          isIntersecting: entry.isIntersecting,
          intersectionRatio: entry.intersectionRatio
        });

        if (entry.isIntersecting) {
          this.isVisible = true;
          this.isActive = true; // Ativar automaticamente quando visível
          console.log('Section is now visible and active');
        } else {
          this.isVisible = false;
          this.isActive = false;
          console.log('Section is now hidden');
          this.resetState();
        }
      });
    }, { threshold: 0.1 });

    this.observer.observe(this.container);
  }

  setupEventListeners() {
    // Wheel events
    this.section.addEventListener('wheel', this.handleWheel.bind(this), { passive: false });

    // Touch events
    this.section.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.section.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.section.addEventListener('touchend', this.handleTouchEnd.bind(this));

    // Resize
    window.addEventListener('resize', this.handleResize.bind(this));

    // Scroll (to lock scroll when expanding)
    window.addEventListener('scroll', this.handleScroll.bind(this));
  }

  handleWheel(e) {
    console.log('handleWheel called', {
      isVisible: this.isVisible,
      isActive: this.isActive,
      deltaY: e.deltaY,
      scrollProgress: this.scrollProgress
    });

    if (!this.isVisible || !this.isActive) return;

    // Se o vídeo está totalmente expandido e o usuário rola para cima
    if (this.mediaFullyExpanded && e.deltaY < 0) {
      this.mediaFullyExpanded = false;
      this.scrollProgress = 0.9; // Volta para quase expandido
      e.preventDefault();
      this.updateDisplay();
      return;
    }

    // Se estamos no estado inicial (scrollProgress = 0), permite scroll normal
    if (this.scrollProgress === 0 && e.deltaY > 0) {
      // Só intercepta se o usuário está tentando rolar para baixo
      e.preventDefault();
      const scrollDelta = e.deltaY * 0.001;
      console.log('Updating progress with delta:', scrollDelta);
      this.updateProgress(scrollDelta);
    } else if (this.scrollProgress > 0 && !this.mediaFullyExpanded) {
      // Intercepta quando já começamos a interação
      e.preventDefault();
      const scrollDelta = e.deltaY * 0.001;
      console.log('Updating progress with delta:', scrollDelta);
      this.updateProgress(scrollDelta);
    }
    // Caso contrário, permite scroll normal
  }

  handleTouchStart(e) {
    if (!this.isVisible || !this.isActive) return;
    this.touchStartY = e.touches[0].clientY;
  }

  handleTouchMove(e) {
    if (!this.isVisible || !this.isActive || !this.touchStartY) return;

    const touchY = e.touches[0].clientY;
    const deltaY = this.touchStartY - touchY;

    if (this.mediaFullyExpanded && deltaY < -20 && window.scrollY <= 5) {
      this.mediaFullyExpanded = false;
      e.preventDefault();
      this.updateDisplay();
    } else if (!this.mediaFullyExpanded) {
      e.preventDefault();
      const scrollFactor = deltaY < 0 ? 0.008 : 0.005;
      const scrollDelta = deltaY * scrollFactor;
      this.updateProgress(scrollDelta);
      this.touchStartY = touchY;
    }
  }

  handleTouchEnd() {
    this.touchStartY = 0;
  }

  handleScroll() {
    // Only prevent scroll when we're actively expanding the media
    if (!this.mediaFullyExpanded && this.isActive && this.scrollProgress > 0) {
      // Allow natural scroll until user starts interacting with the component
      return;
    }
  }

  handleResize() {
    this.isMobile = window.innerWidth < 768;
    // Update display when screen size changes
    this.updateDisplay();
  }

  updateProgress(delta) {
    const newProgress = Math.min(Math.max(this.scrollProgress + delta, 0), 1);
    this.scrollProgress = newProgress;

    if (newProgress >= 1) {
      this.mediaFullyExpanded = true;
      this.showContent = true;
    } else if (newProgress < 0.1) {
      this.showContent = false;
      // Se chegou muito próximo de 0, resetar completamente
      if (newProgress <= 0.05) {
        this.scrollProgress = 0;
        this.mediaFullyExpanded = false;
      }
    } else if (newProgress < 0.75) {
      this.showContent = false;
    }

    this.updateDisplay();
  }

  updateDisplay() {
    // Update media size
    if (this.elements.videoContainer) {
      const baseWidth = this.isMobile ? 350 : 500;
      const baseHeight = this.isMobile ? 450 : 600;
      const maxWidth = this.isMobile ? window.innerWidth * 0.95 : 1550;
      const maxHeight = this.isMobile ? window.innerHeight * 0.6 : 800;

      const width = baseWidth + this.scrollProgress * (maxWidth - baseWidth);
      const height = baseHeight + this.scrollProgress * (maxHeight - baseHeight);

      this.elements.videoContainer.style.width = `${width}px`;
      this.elements.videoContainer.style.height = `${height}px`;
    }

    // Update text positions
    const translateDistance = this.isMobile ? 50 : 150;
    const translateX = this.scrollProgress * translateDistance;

    if (this.elements.titleFirst) {
      this.elements.titleFirst.style.transform = `translateX(-${translateX}px)`;
    }
    if (this.elements.titleRest) {
      this.elements.titleRest.style.transform = `translateX(${translateX}px)`;
    }
    if (this.elements.scrollHint) {
      this.elements.scrollHint.style.transform = `translateX(${translateX}px)`;
    }
    if (this.elements.date) {
      this.elements.date.style.transform = `translateX(-${translateX}px)`;
    }

    // Update video overlay
    if (this.elements.videoOverlay) {
      this.elements.videoOverlay.style.opacity = 0.2 - this.scrollProgress * 0.1;
    }

    // Show/hide expanded content
    if (this.elements.details) {
      // On mobile, always show the details section
      if (this.isMobile) {
        this.elements.details.classList.add('show');
      } else {
        // On desktop, use normal logic
        if (this.showContent) {
          this.elements.details.classList.add('show');
        } else {
          this.elements.details.classList.remove('show');
        }
      }
    }
  }

  resetState() {
    this.scrollProgress = 0;
    this.showContent = false;
    this.mediaFullyExpanded = false;
    this.touchStartY = 0;
    this.updateDisplay();
  }
}

class StackedCards {
  constructor() {
    this.cards = document.querySelectorAll('.agent-card');
    this.currentActive = 0;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupAutoRotation();
  }

  setupEventListeners() {
    this.cards.forEach((card, index) => {
      card.addEventListener('click', () => {
        this.activateCard(index);
      });

      card.addEventListener('mouseenter', () => {
        this.pauseAutoRotation();
      });

      card.addEventListener('mouseleave', () => {
        this.resumeAutoRotation();
      });
    });
  }

  activateCard(index) {
    // Remove active class from all cards
    this.cards.forEach(card => card.classList.remove('active'));

    // Add active class to clicked card
    this.cards[index].classList.add('active');
    this.currentActive = index;

    // Reorder z-index
    this.reorderCards(index);
  }

  reorderCards(activeIndex) {
    this.cards.forEach((card, index) => {
      card.classList.remove('card-1', 'card-2', 'card-3', 'card-4');

      if (index === activeIndex) {
        card.classList.add('card-1');
      } else if (index === (activeIndex + 1) % this.cards.length) {
        card.classList.add('card-2');
      } else if (index === (activeIndex + 2) % this.cards.length) {
        card.classList.add('card-3');
      } else {
        card.classList.add('card-4');
      }
    });
  }

  setupAutoRotation() {
    this.autoRotationInterval = setInterval(() => {
      const nextIndex = (this.currentActive + 1) % this.cards.length;
      this.activateCard(nextIndex);
    }, 4000);
  }

  pauseAutoRotation() {
    if (this.autoRotationInterval) {
      clearInterval(this.autoRotationInterval);
    }
  }

  resumeAutoRotation() {
    this.setupAutoRotation();
  }
}

class AgentsCarousel {
  constructor() {
    this.currentSlide = 0;
    this.totalSlides = 4;
    this.track = document.getElementById('agents-track');
    this.dots = document.querySelectorAll('[data-dot]');
    this.prevBtn = document.getElementById('agents-prev');
    this.nextBtn = document.getElementById('agents-next');
    this.autoPlayInterval = null;

    this.init();
  }

  init() {
    this.updateSlide();
    this.bindEvents();
    this.startAutoPlay();
  }

  updateSlide() {
    if (!this.track) return;

    this.track.style.transform = `translateX(-${this.currentSlide * 100}%)`;

    // Update dots
    this.dots.forEach((dot, index) => {
      if (index === this.currentSlide) {
        dot.style.background = 'var(--roxo-vibrante)';
        dot.classList.remove('bg-slate-600');
      } else {
        dot.style.background = '';
        dot.classList.add('bg-slate-600');
      }
    });
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
    this.updateSlide();
  }

  prevSlide() {
    this.currentSlide = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
    this.updateSlide();
  }

  goToSlide(index) {
    this.currentSlide = index;
    this.updateSlide();
  }

  bindEvents() {
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.nextSlide();
        this.resetAutoPlay();
      });
    }

    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.prevSlide();
        this.resetAutoPlay();
      });
    }

    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        this.goToSlide(index);
        this.resetAutoPlay();
      });
    });
  }

  startAutoPlay() {
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopAutoPlay() {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
    }
  }

  resetAutoPlay() {
    this.stopAutoPlay();
    this.startAutoPlay();
  }
}

// Social proof cards horizontal scroll
class SocialProofScroll {
  constructor() {
    this.container = document.querySelector('.overflow-x-auto');
    this.prevBtn = document.querySelector('[aria-label="Anterior"]');
    this.nextBtn = document.querySelector('[aria-label="Próximo"]');
    this.cards = document.querySelectorAll('.min-w-\\[260px\\]');

    this.init();
  }

  init() {
    if (!this.container) return;
    this.bindEvents();
  }

  bindEvents() {
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.scrollLeft();
      });
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.scrollRight();
      });
    }
  }

  scrollLeft() {
    this.container.scrollBy({
      left: -280,
      behavior: 'smooth'
    });
  }

  scrollRight() {
    this.container.scrollBy({
      left: 280,
      behavior: 'smooth'
    });
  }
}

// Intersection Observer for animations
class AnimationObserver {
  constructor() {
    this.observer = null;
    this.init();
  }

  init() {
    const options = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, options);

    this.observeElements();
  }

  observeElements() {
    const elements = document.querySelectorAll('section > div, .grid > div, h1, h2, p');
    elements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      this.observer.observe(el);
    });
  }
}

// Mobile menu toggle
class MobileMenu {
  constructor() {
    this.menuBtn = document.querySelector('[aria-label="menu"]');
    this.nav = document.querySelector('nav');
    this.isOpen = false;

    this.init();
  }

  init() {
    if (!this.menuBtn) return;
    this.bindEvents();
  }

  bindEvents() {
    this.menuBtn.addEventListener('click', () => {
      this.toggle();
    });

    // Close menu when clicking on navigation links
    document.addEventListener('click', (e) => {
      if (this.isOpen && e.target.tagName === 'A' && this.nav.contains(e.target)) {
        this.toggle();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.nav.contains(e.target) && !this.menuBtn.contains(e.target)) {
        this.toggle();
      }
    });
  }

  toggle() {
    this.isOpen = !this.isOpen;
    const hamburgerIcon = this.menuBtn.querySelector('svg');

    if (this.isOpen) {
      this.nav.classList.remove('hidden', 'md:flex');
      this.nav.classList.add('flex', 'flex-col', 'absolute', 'top-16', 'left-0', 'right-0', 'bg-white/95', 'backdrop-blur-sm', 'p-6', 'border-b', 'border-gray-200', 'shadow-lg', 'z-50');

      // Change hamburger to X
      hamburgerIcon.innerHTML = '<path d="M18 6L6 18M6 6l12 12"></path>';

      // Update navigation links for mobile layout
      const navLinks = this.nav.querySelectorAll('a');
      navLinks.forEach(link => {
        link.classList.add('block', 'py-3', 'text-gray-700', 'hover:text-[var(--coral)]', 'border-b', 'border-gray-100', 'last:border-b-0', 'transition-colors', 'font-medium');
        link.classList.remove('gap-10');
      });

      // Add mobile CTA button if it doesn't exist
      if (!this.nav.querySelector('.mobile-cta')) {
        const mobileCtaContainer = document.createElement('div');
        mobileCtaContainer.className = 'mobile-cta mt-4 pt-4 border-t border-gray-200';

        const mobileCtaBtn = document.createElement('button');
        mobileCtaBtn.className = 'w-full px-6 py-3 rounded-lg text-sm text-white font-medium transition-all hover:scale-105';
        mobileCtaBtn.style.background = 'linear-gradient(90deg, var(--coral), var(--laranja))';
        mobileCtaBtn.style.boxShadow = '0 4px 12px rgba(220, 88, 42, 0.3)';
        mobileCtaBtn.textContent = 'Solicite uma demo';

        mobileCtaContainer.appendChild(mobileCtaBtn);
        this.nav.appendChild(mobileCtaContainer);
      }
    } else {
      this.nav.classList.add('hidden', 'md:flex');
      this.nav.classList.remove('flex', 'flex-col', 'absolute', 'top-16', 'left-0', 'right-0', 'bg-white/95', 'backdrop-blur-sm', 'p-6', 'border-b', 'border-gray-200', 'shadow-lg', 'z-50');

      // Change X back to hamburger
      hamburgerIcon.innerHTML = '<path d="M1 2h18M1 8h18M1 14h18"></path>';

      // Reset navigation links to desktop layout
      const navLinks = this.nav.querySelectorAll('a');
      navLinks.forEach(link => {
        link.classList.remove('block', 'py-3', 'text-gray-700', 'hover:text-[var(--coral)]', 'border-b', 'border-gray-100', 'last:border-b-0', 'transition-colors', 'font-medium');
        link.classList.add('gap-10');
      });

      // Remove mobile CTA
      const mobileCta = this.nav.querySelector('.mobile-cta');
      if (mobileCta) {
        mobileCta.remove();
      }
    }
  }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AgentsCarousel();
  new SocialProofScroll();
  new AnimationObserver();
  new MobileMenu();
});

// Add loading animation
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
  document.body.style.transition = 'opacity 0.5s ease';
});

// Add parallax effect to background
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  const parallax = document.querySelector('.fixed.inset-0.-z-10 img');
  if (parallax) {
    const speed = scrolled * 0.5;
    parallax.style.transform = `translateY(${speed}px)`;
  }
});

// Button hover effects
document.querySelectorAll('button').forEach(button => {
  button.addEventListener('mouseenter', function () {
    this.style.transform = 'translateY(-2px)';
  });

  button.addEventListener('mouseleave', function () {
    this.style.transform = 'translateY(0)';
  });
});

// Initialize Scroll Expand Video
document.addEventListener('DOMContentLoaded', () => {
  const scrollExpandSection = document.querySelector('.scroll-expand-section');
  if (scrollExpandSection) {
    new ScrollExpandVideo();
  }
});

// Initialize Stacked Cards
document.addEventListener('DOMContentLoaded', () => {
  const stackedCardsContainer = document.querySelector('.stacked-cards-container');
  if (stackedCardsContainer) {
    new StackedCards();
  }
});

// Social Proof Slider Controls
document.addEventListener('DOMContentLoaded', () => {
  const scrollContainer = document.querySelector('.overflow-x-auto');
  const prevBtn = document.querySelector('button[aria-label="Anterior"]');
  const nextBtn = document.querySelector('button[aria-label="Próximo"]');

  if (scrollContainer && prevBtn && nextBtn) {
    const cardWidth = 280 + 16; // card width + gap

    prevBtn.addEventListener('click', () => {
      scrollContainer.scrollBy({
        left: -cardWidth,
        behavior: 'smooth'
      });
    });

    nextBtn.addEventListener('click', () => {
      scrollContainer.scrollBy({
        left: cardWidth,
        behavior: 'smooth'
      });
    });
  }
});

// Gradient Social Proof Navigation
document.addEventListener('DOMContentLoaded', () => {
  const socialProofContainer = document.getElementById('social-proof-container');
  const socialPrevBtn = document.getElementById('social-proof-prev');
  const socialNextBtn = document.getElementById('social-proof-next');

  if (socialProofContainer && socialPrevBtn && socialNextBtn) {
    const cardWidth = 280 + 16; // card width + gap

    socialPrevBtn.addEventListener('click', () => {
      socialProofContainer.scrollBy({
        left: -cardWidth,
        behavior: 'smooth'
      });
    });

    socialNextBtn.addEventListener('click', () => {
      socialProofContainer.scrollBy({
        left: cardWidth,
        behavior: 'smooth'
      });
    });

    // Auto-scroll functionality (optional)
    let autoScrollInterval;

    const startAutoScroll = () => {
      autoScrollInterval = setInterval(() => {
        const maxScroll = socialProofContainer.scrollWidth - socialProofContainer.clientWidth;

        if (socialProofContainer.scrollLeft >= maxScroll) {
          // Reset to beginning
          socialProofContainer.scrollTo({
            left: 0,
            behavior: 'smooth'
          });
        } else {
          // Continue scrolling
          socialProofContainer.scrollBy({
            left: cardWidth,
            behavior: 'smooth'
          });
        }
      }, 4000); // Auto-scroll every 4 seconds
    };

    const stopAutoScroll = () => {
      if (autoScrollInterval) {
        clearInterval(autoScrollInterval);
        autoScrollInterval = null;
      }
    };

    // Start auto-scroll
    startAutoScroll();

    // Pause auto-scroll on hover or interaction
    socialProofContainer.addEventListener('mouseenter', stopAutoScroll);
    socialProofContainer.addEventListener('mouseleave', startAutoScroll);
    socialProofContainer.addEventListener('touchstart', stopAutoScroll);

    // Restart auto-scroll after user interaction ends
    let touchTimeout;
    socialProofContainer.addEventListener('touchend', () => {
      clearTimeout(touchTimeout);
      touchTimeout = setTimeout(startAutoScroll, 2000);
    });
  }
});

// Form validation for demo requests
document.querySelectorAll('button').forEach(button => {
  if (button.textContent.includes('demonstração') || button.textContent.includes('demo')) {
    button.addEventListener('click', () => {
      // Here you would typically open a modal or redirect to a form
      alert('Funcionalidade de demonstração será implementada aqui!');
    });
  }
});
