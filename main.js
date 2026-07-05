/* ==========================================================================
   Body Conditioning Lab - Main JavaScript Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Header Scroll Effect
  const header = document.getElementById('header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once at load
  
  // 2. Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = navMenu.querySelectorAll('a');
  
  const toggleMobileMenu = () => {
    const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
    mobileToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
    
    // Toggle body scroll lock
    if (!isExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  };
  
  mobileToggle.addEventListener('click', toggleMobileMenu);
  
  // Close menu when clicking link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        toggleMobileMenu();
      }
    });
  });

  // 3. Scroll Reveal Animations (Intersection Observer)
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Unobserve after showing
        observer.unobserve(entry.target);
      }
    });
  };
  
  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px' // Trigger slightly before element enters view fully
  });
  
  revealElements.forEach(el => revealObserver.observe(el));

  // 4. Diagram Sequential Active Animation
  const steps = document.querySelectorAll('.mechanism-step');
  const arrows = document.querySelectorAll('.mechanism-arrow');
  const mechanismSection = document.getElementById('mechanism');
  
  let animationTriggered = false;
  let activeIndex = 0;
  let intervalId = null;
  
  const animateSteps = () => {
    // Clear any previous active states
    steps.forEach(s => s.classList.remove('active'));
    arrows.forEach(a => a.classList.remove('active'));
    
    // Set current active
    steps[activeIndex].classList.add('active');
    
    // Set arrow active if not the last one
    if (activeIndex > 0) {
      arrows[activeIndex - 1].classList.add('active');
    }
    
    // Move to next step
    activeIndex = (activeIndex + 1) % steps.length;
  };
  
  const startDiagramAnimation = () => {
    if (animationTriggered) return;
    animationTriggered = true;
    
    // Start running sequence loop every 3 seconds
    animateSteps(); // Run immediately
    intervalId = setInterval(animateSteps, 3000);
  };
  
  // Trigger diagram animation when it scrolls into view
  const diagramObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startDiagramAnimation();
        // Keep observing to pause/resume or stop
      } else {
        // Optional: Pause when out of view to save resource
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
          animationTriggered = false;
        }
      }
    });
  }, {
    root: null,
    threshold: 0.2
  });
  
  if (mechanismSection) {
    diagramObserver.observe(mechanismSection);
  }
  
  // Add manual click overrides on steps
  steps.forEach((step, idx) => {
    step.addEventListener('click', () => {
      // Pause automatic rotation
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      
      // Reset and highlight selected
      steps.forEach(s => s.classList.remove('active'));
      arrows.forEach(a => a.classList.remove('active'));
      
      step.classList.add('active');
      for (let i = 0; i < idx; i++) {
        if (arrows[i]) arrows[i].classList.add('active');
      }
      
      // Update index for when we resume
      activeIndex = (idx + 1) % steps.length;
    });
  });

  // 5. Smooth Anchor Scrolling with dynamic offset for sticky header
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      e.preventDefault();
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        const headerOffset = header.classList.contains('scrolled') ? 70 : 80;
        const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

});
