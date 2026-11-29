import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from './data.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Custom lightweight SplitText-style helper:
 * Splits element children/text by <br> into masked 3D line spans.
 */
function prepareSplitLines(element) {
  if (!element || element.dataset.splitDone === 'true') return [];
  const rawHtml = element.innerHTML.trim();
  const lines = rawHtml
    .split(/<br\s*\/?>/i)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return [];

  element.innerHTML = lines
    .map(
      (line) =>
        `<span class="split-line-wrap"><span class="split-line-inner">${line}</span></span>`
    )
    .join('');
  element.dataset.splitDone = 'true';

  return Array.from(element.querySelectorAll('.split-line-inner'));
}

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader = document.getElementById('preloader');
  const urlParams = new URLSearchParams(window.location.search);
  const skipLoader = urlParams.get('skipLoader') === '1';

  if (prefersReducedMotion) {
    if (preloader) preloader.classList.add('is-hidden');
    return;
  }

  // 1. Preloader & Hero 3D Intro Timeline
  const runHeroIntro = () => {
    const heroTitle = document.querySelector('.js-hero-title');
    const heroLines = heroTitle ? prepareSplitLines(heroTitle) : [];
    const heroBg = document.querySelector('.hero-bg-wrap');
    const heroStagger = document.querySelectorAll('.js-hero-stagger');
    const heroLeaves = document.querySelectorAll('.js-hero-leaf');

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    if (heroBg) {
      tl.fromTo(
        heroBg,
        { clipPath: 'inset(10% 5% 10% 5%)', scale: 1.1 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.25 },
        0
      );
    }

    if (heroLines.length) {
      tl.from(
        heroLines,
        {
          yPercent: 115,
          rotateX: 28,
          transformPerspective: 1000,
          transformOrigin: 'center bottom',
          opacity: 0,
          duration: 1.0,
          stagger: 0.11,
        },
        0.15
      );
    }

    if (heroStagger.length) {
      tl.from(
        heroStagger,
        {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.09,
        },
        0.35
      );
    }

    if (heroLeaves.length) {
      tl.fromTo(
        heroLeaves,
        { strokeDashoffset: 320, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1, duration: 1.35, stagger: 0.12, ease: 'power2.out' },
        0.3
      );
    }
  };

  if (preloader && !skipLoader) {
    const barFill = preloader.querySelector('.preloader-bar-fill');
    const emblem = preloader.querySelector('.preloader-emblem');
    const loaderTl = gsap.timeline({
      onComplete: () => {
        preloader.classList.add('is-hidden');
        runHeroIntro();
      },
    });

    if (emblem) {
      loaderTl.from(emblem, { scale: 0.78, opacity: 0, duration: 0.45, ease: 'power3.out' });
    }
    if (barFill) {
      loaderTl.to(barFill, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 0.12);
    }
    loaderTl.to(preloader, {
      yPercent: -100,
      duration: 0.65,
      ease: 'expo.inOut',
    });
  } else {
    if (preloader) preloader.classList.add('is-hidden');
    runHeroIntro();
  }

  // 2. Hero 3D Scroll Depth Parallax & Subtle Mouse Sway
  const heroSection = document.querySelector('.hero-section');
  const heroBgImg = document.querySelector('.hero-bg-img');
  const heroContent = document.querySelector('.hero-content');
  const heroDeco = document.querySelector('.hero-deco-leaves');

  if (heroSection && heroBgImg) {
    gsap.to(heroBgImg, {
      yPercent: 16,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  if (heroSection && heroContent) {
    gsap.to(heroContent, {
      y: -48,
      rotateX: 7,
      z: -60,
      opacity: 0.25,
      transformPerspective: 1200,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  if (heroSection && heroDeco) {
    const xTo = gsap.quickTo(heroDeco, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(heroDeco, 'y', { duration: 0.7, ease: 'power3.out' });
    const rotTo = gsap.quickTo(heroDeco, 'rotationY', { duration: 0.7, ease: 'power3.out' });

    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(relX * -26);
      yTo(relY * -18);
      rotTo(relX * 14);
    });
  }

  // 3. Generic 3D Split Headings Reveal on Scroll
  document.querySelectorAll('.js-split-heading').forEach((heading) => {
    const lines = prepareSplitLines(heading);
    if (!lines.length) return;
    gsap.from(lines, {
      yPercent: 115,
      rotateX: 24,
      transformPerspective: 900,
      transformOrigin: 'center bottom',
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: heading,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // 4. 3D Perspective Clip-Path Image Reveals
  document.querySelectorAll('.js-clip-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      {
        clipPath: 'inset(15% 0% 12% 0%)',
        rotateX: 10,
        y: 34,
        transformPerspective: 1200,
        opacity: 0.35,
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        rotateX: 0,
        y: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      }
    );
  });

  // 5. Differential Parallax Elements
  document.querySelectorAll('[data-parallax-speed]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallaxSpeed || '0');
    if (!speed) return;
    gsap.to(el, {
      y: () => speed * 45,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  // 6. SVG Stroke Draw Animations
  document.querySelectorAll('.js-svg-draw').forEach((path) => {
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 400;
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: path.closest('section') || path,
        start: 'top 78%',
        once: true,
      },
    });
  });

  // 7. 3D Perspective Stagger Groups
  document.querySelectorAll('.js-stagger-group').forEach((group) => {
    const items = group.querySelectorAll('.js-stagger-item');
    if (!items.length) return;
    gsap.from(items, {
      y: 38,
      rotateX: 16,
      z: -50,
      transformPerspective: 1100,
      transformOrigin: 'center top',
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: group,
        start: 'top 84%',
        once: true,
      },
    });
  });

  // 8. Layered 3D Tilt on Strength Cards (Desktop)
  if (window.innerWidth >= 992) {
    document.querySelectorAll('.js-tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: x * 9,
          rotateX: y * -9,
          transformPerspective: 1000,
          duration: 0.35,
          ease: 'power2.out',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.55,
          ease: 'power3.out',
        });
      });
    });
  }

  // 9. Magnetic Hover Effect on Primary CTA Buttons
  if (window.innerWidth >= 992) {
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        gsap.to(btn, { x, y, duration: 0.25, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  // 10. Desktop 3D Horizontal Scroll for Products + Pinned Field-to-Factory
  const mm = gsap.matchMedia();

  mm.add('(min-width: 992px)', () => {
    const productsSection = document.querySelector('#products');
    const productsTrack = document.querySelector('.products-track');
    const productsViewport = document.querySelector('.products-horizontal-viewport');
    const productCards = Array.from(document.querySelectorAll('.products-track .product-card'));

    if (productsSection && productsTrack && productsViewport) {
      const getScrollAmount = () => {
        const distance = productsTrack.scrollWidth - productsViewport.clientWidth;
        return distance > 0 ? -distance : 0;
      };

      const updateProductCards3D = () => {
        const vpRect = productsViewport.getBoundingClientRect();
        const vpCenter = vpRect.left + vpRect.width / 2;
        productCards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width / 2;
          const norm = Math.max(-1, Math.min(1, (cardCenter - vpCenter) / (vpRect.width * 0.75)));
          gsap.set(card, {
            rotateY: norm * -15,
            scale: 1 - Math.abs(norm) * 0.08,
            z: -Math.abs(norm) * 55,
            transformPerspective: 1200,
          });
        });
      };

      updateProductCards3D();

      gsap.to(productsTrack, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: productsSection,
          start: 'top top',
          end: () => `+=${Math.max(productsTrack.scrollWidth - productsViewport.clientWidth, 400)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onUpdate: updateProductCards3D,
        },
      });
    }

    // Field to Factory Storytelling with 3D Visual Flip Transition
    const processSection = document.querySelector('#process');
    const stepCards = document.querySelectorAll('.process-step-card');
    const progressFill = document.querySelector('.process-progress-fill');
    const visualPanel = document.querySelector('.process-visual-panel');
    const visualImg = document.querySelector('#process-visual-img');
    const visualCaption = document.querySelector('#process-visual-caption');

    if (processSection && stepCards.length && progressFill) {
      let currentStepIndex = 0;

      const setActiveStep = (idx) => {
        if (idx === currentStepIndex && stepCards[idx]?.classList.contains('is-active')) return;
        currentStepIndex = idx;
        stepCards.forEach((card, i) => {
          card.classList.toggle('is-active', i === idx);
        });
        const stepData = PROCESS_STEPS[idx];
        if (stepData && visualImg && visualCaption) {
          visualImg.src = stepData.image;
          visualImg.alt = stepData.title;
          visualCaption.textContent = stepData.caption;
          if (visualPanel) {
            gsap.fromTo(
              visualPanel,
              { rotateY: -9, scale: 0.96, transformPerspective: 1100 },
              { rotateY: 0, scale: 1, duration: 0.55, ease: 'power3.out' }
            );
          }
        }
      };

      ScrollTrigger.create({
        trigger: processSection,
        start: 'top top',
        end: '+=1500',
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          gsap.set(progressFill, { scaleX: self.progress });
          const idx = Math.min(
            PROCESS_STEPS.length - 1,
            Math.floor(self.progress * PROCESS_STEPS.length)
          );
          setActiveStep(idx);
        },
      });
    }
  });

  // Allow clicking process step cards on any viewport (including mobile/tablet)
  const stepCardsAll = document.querySelectorAll('.process-step-card');
  const visualPanelAll = document.querySelector('.process-visual-panel');
  const visualImg = document.querySelector('#process-visual-img');
  const visualCaption = document.querySelector('#process-visual-caption');
  stepCardsAll.forEach((card, idx) => {
    card.addEventListener('click', () => {
      stepCardsAll.forEach((c, i) => c.classList.toggle('is-active', i === idx));
      const stepData = PROCESS_STEPS[idx];
      if (stepData && visualImg && visualCaption) {
        visualImg.src = stepData.image;
        visualImg.alt = stepData.title;
        visualCaption.textContent = stepData.caption;
        if (visualPanelAll) {
          gsap.fromTo(
            visualPanelAll,
            { rotateY: -8, scale: 0.97, transformPerspective: 1100 },
            { rotateY: 0, scale: 1, duration: 0.45, ease: 'power3.out' }
          );
        }
      }
    });
  });

  // 11. Rice Grain Visual Experience 3D Orbital Depth
  const grainSection = document.querySelector('.grain-experience-section');
  const grainOrbit = document.querySelector('.grain-orbit-svg');
  const grainOrbImg = document.querySelector('.grain-macro-orb img');

  if (grainSection && grainOrbit) {
    gsap.to(grainOrbit, {
      rotation: 140,
      ease: 'none',
      scrollTrigger: {
        trigger: grainSection,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  if (grainSection && grainOrbImg) {
    gsap.fromTo(
      grainOrbImg,
      { scale: 1.16, rotation: -8 },
      {
        scale: 1,
        rotation: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: grainSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  // 12. Farmers Editorial Moving Strip & Image Scale
  const farmersMarquee = document.querySelector('.farmers-marquee-inner');
  if (farmersMarquee) {
    gsap.to(farmersMarquee, {
      xPercent: -25,
      ease: 'none',
      scrollTrigger: {
        trigger: '.farmers-editorial',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
      },
    });
  }

  const farmersPhoto = document.querySelector('.farmers-hero-media img');
  if (farmersPhoto) {
    gsap.fromTo(
      farmersPhoto,
      { scale: 1.12 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.farmers-hero-media',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  // 13. Statistics Counter Animation
  document.querySelectorAll('.js-counter').forEach((counterEl) => {
    const target = parseInt(counterEl.dataset.target || '0', 10);
    const suffix = counterEl.dataset.suffix || '';
    const state = { val: 0 };

    gsap.to(state, {
      val: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: counterEl,
        start: 'top 86%',
        once: true,
      },
      onUpdate: () => {
        counterEl.textContent = `${Math.round(state.val).toLocaleString('vi-VN')}${suffix}`;
      },
    });
  });
}
