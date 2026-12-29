import Lenis from 'lenis';

interface LightboxPhoto {
  id: string;
  avifSrc: string;
  webpSrc: string;
  thumbWebpSrc: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  orientation: 'landscape' | 'portrait' | 'square';
}

interface LightboxSpec {
  label: string;
  value: string;
}

interface LightboxProject {
  slug: string;
  category: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  specs: LightboxSpec[];
  photos: LightboxPhoto[];
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isFinePointer = window.matchMedia('(pointer: fine)');
const isDesktopViewport = window.matchMedia('(min-width: 768px)');

// ---------------------------------------------------------------------------
// 1. Lenis Smooth Scroll (desktop fine-pointer + no reduced-motion only)
// ---------------------------------------------------------------------------
let lenis: Lenis | null = null;
let lenisRafId = 0;

function initLenis() {
  if (!isFinePointer.matches || prefersReducedMotion.matches) return;

  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    syncTouch: false,
    touchMultiplier: 1,
    anchors: false,
    virtualScroll: (data) => {
      if (data.event.defaultPrevented) return false;
      return true;
    },
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    lenisRafId = requestAnimationFrame(raf);
  };
  lenisRafId = requestAnimationFrame(raf);
}

function stopLenis() {
  lenis?.stop();
}

function startLenis() {
  lenis?.start();
}

const HERO_TOTAL_STEPS = 5;
let heroStep = 0;
let isHeroStepAnimating = false;
let heroTweenRaf = 0;
let heroLenisDoneTimer = 0;
let isBypassingHeroPin = false;
let bypassTimer = 0;
let lastWheelTime = -1000;
let lastWheelNormDelta = 0;
let lastStepTime = -1000;

function cancelHeroMotion() {
  if (heroTweenRaf) {
    cancelAnimationFrame(heroTweenRaf);
    heroTweenRaf = 0;
  }
  if (heroLenisDoneTimer) {
    clearTimeout(heroLenisDoneTimer);
    heroLenisDoneTimer = 0;
  }
  isHeroStepAnimating = false;
}

function scrollToTarget(target: string | HTMLElement) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;

  cancelHeroMotion();
  isBypassingHeroPin = true;
  if (bypassTimer) clearTimeout(bypassTimer);
  bypassTimer = window.setTimeout(() => {
    isBypassingHeroPin = false;
  }, 1250);
  heroStep = el.id === 'inicio' ? 0 : HERO_TOTAL_STEPS;

  if (lenis && !prefersReducedMotion.matches) {
    lenis.scrollTo(el, { offset: 0, duration: 1.05 });
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }
}

window.addEventListener('wheel', onHeroWheel, { capture: true, passive: false });
initLenis();

prefersReducedMotion.addEventListener('change', (event) => {
  if (event.matches && lenis) {
    cancelAnimationFrame(lenisRafId);
    lenis.destroy();
    lenis = null;
  } else if (!event.matches && !lenis) {
    initLenis();
  }
});

// Intercept same-page anchor links for clean offset scrolling with Lenis
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#' || href.length < 2) return;
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;

    e.preventDefault();
    scrollToTarget(target);
    if (history.replaceState) {
      history.replaceState(null, '', href);
    }
  });
});

// ---------------------------------------------------------------------------
// 2. Reading Progress Bar fallback, Header scrolled state & 5-Scroll Hero Stage
// ---------------------------------------------------------------------------
const header = document.getElementById('site-header');
const progressBar = document.querySelector<HTMLElement>('.reading-progress');
const supportsScrollTimeline =
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: scroll()');

const heroParallaxStage = document.getElementById('hero-parallax-stage');
const heroParallaxSection = document.getElementById('inicio');
const heroStepEls = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-step]'));
const heroStepCounter = document.getElementById('hero-step-counter');

let scrollTicking = false;
let cachedMaxScroll = 1;
let cachedPinDistance = 0;

function measureMaxScroll() {
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  cachedPinDistance = Math.max(
    0,
    (heroParallaxSection?.offsetHeight ?? window.innerHeight) - window.innerHeight
  );
}

function applyHeroVisualProgress(ratio: number, y: number) {
  if (!heroParallaxStage) return;
  const clamped = Math.min(1, Math.max(0, ratio));
  const arc = 4 * clamped * (1 - clamped);
  heroParallaxStage.style.setProperty('--hero-scroll', clamped.toFixed(4));
  heroParallaxStage.style.setProperty('--hero-arc', arc.toFixed(4));

  const activeSteps =
    cachedPinDistance > 0 && y >= cachedPinDistance - 4
      ? HERO_TOTAL_STEPS
      : Math.min(HERO_TOTAL_STEPS, Math.max(0, Math.round(clamped * HERO_TOTAL_STEPS)));

  heroStepEls.forEach((el, idx) => {
    el.dataset.active = idx < activeSteps ? 'true' : 'false';
  });
  if (heroStepCounter) {
    heroStepCounter.textContent = `${activeSteps} / ${HERO_TOTAL_STEPS}`;
  }
}

function updateScrollUI() {
  const y = window.scrollY;
  if (header) {
    header.dataset.scrolled = y > cachedPinDistance + 48 ? 'true' : 'false';
  }
  if (progressBar && !supportsScrollTimeline) {
    const ratio = Math.min(1, Math.max(0, y / cachedMaxScroll));
    progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
  }
  if (heroParallaxStage && cachedPinDistance > 0) {
    const heroRatio = Math.min(1, Math.max(0, y / cachedPinDistance));
    applyHeroVisualProgress(heroRatio, y);
    if (!isHeroStepAnimating && !isBypassingHeroPin) {
      if (y >= cachedPinDistance - 8) {
        heroStep = HERO_TOTAL_STEPS;
      } else if (y <= 4) {
        heroStep = 0;
      } else {
        heroStep = Math.round(heroRatio * HERO_TOTAL_STEPS);
      }
    }
  }
  scrollTicking = false;
}

function animateHeroToStep(targetStep: number) {
  if (cachedPinDistance <= 0) return;
  cancelHeroMotion();
  heroStep = Math.max(0, Math.min(HERO_TOTAL_STEPS, targetStep));
  const targetY = Math.round((heroStep / HERO_TOTAL_STEPS) * cachedPinDistance);
  isHeroStepAnimating = true;

  if (lenis && !prefersReducedMotion.matches) {
    lenis.scrollTo(targetY, {
      immediate: false,
      duration: 0.44,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      force: true,
      onComplete: () => {
        if (heroLenisDoneTimer) {
          clearTimeout(heroLenisDoneTimer);
          heroLenisDoneTimer = 0;
        }
        isHeroStepAnimating = false;
        updateScrollUI();
      },
    });
    heroLenisDoneTimer = window.setTimeout(() => {
      heroLenisDoneTimer = 0;
      isHeroStepAnimating = false;
      updateScrollUI();
    }, 540);
    return;
  }

  const startY = window.scrollY;
  const deltaY = targetY - startY;
  const duration = 360;
  const startTime = performance.now();

  const tick = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const currentY = startY + deltaY * eased;
    window.scrollTo(0, currentY);
    applyHeroVisualProgress(currentY / cachedPinDistance, currentY);
    if (header) {
      header.dataset.scrolled = currentY > cachedPinDistance + 48 ? 'true' : 'false';
    }
    if (t < 1) {
      heroTweenRaf = requestAnimationFrame(tick);
    } else {
      heroTweenRaf = 0;
      window.scrollTo(0, targetY);
      isHeroStepAnimating = false;
      updateScrollUI();
    }
  };
  heroTweenRaf = requestAnimationFrame(tick);
}

function onHeroWheel(e: WheelEvent) {
  if (
    !isFinePointer.matches ||
    cachedPinDistance <= 0 ||
    isMenuOpen ||
    isDialogOpen ||
    isBypassingHeroPin ||
    e.ctrlKey ||
    e.metaKey
  ) {
    return;
  }

  if (Math.abs(e.deltaY) < 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
    return;
  }

  const y = window.scrollY;
  const dir = e.deltaY > 0 ? 1 : -1;
  const now = performance.now();
  const normDelta =
    e.deltaMode === 1
      ? Math.abs(e.deltaY) * 16
      : e.deltaMode === 2
        ? Math.abs(e.deltaY) * window.innerHeight
        : Math.abs(e.deltaY);

  const isNewGesture =
    now - lastStepTime >= 320 &&
    (now - lastWheelTime > 140 ||
      normDelta > lastWheelNormDelta * 1.35 + 6 ||
      (now - lastStepTime > 520 && normDelta >= 18));

  if (dir === 1) {
    if (heroStep >= HERO_TOTAL_STEPS && y >= cachedPinDistance - 8) {
      return;
    }
    if (y < cachedPinDistance + 4) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (isNewGesture) {
        lastStepTime = now;
        animateHeroToStep(heroStep + 1);
      }
      lastWheelTime = now;
      lastWheelNormDelta = normDelta;
    }
  } else {
    if (heroStep === 0 && y <= 2) {
      return;
    }
    if (y <= cachedPinDistance + 8) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (isNewGesture) {
        lastStepTime = now;
        animateHeroToStep(heroStep - 1);
      }
      lastWheelTime = now;
      lastWheelNormDelta = normDelta;
    }
  }
}

window.addEventListener(
  'scroll',
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  },
  { passive: true }
);
window.addEventListener(
  'resize',
  () => {
    requestAnimationFrame(() => {
      measureMaxScroll();
      updateScrollUI();
    });
  },
  { passive: true }
);
requestAnimationFrame(() => {
  measureMaxScroll();
  if (cachedPinDistance > 0) {
    heroStep =
      window.scrollY >= cachedPinDistance - 8
        ? HERO_TOTAL_STEPS
        : window.scrollY <= 4
          ? 0
          : Math.round((window.scrollY / cachedPinDistance) * HERO_TOTAL_STEPS);
  }
  updateScrollUI();
});

// ---------------------------------------------------------------------------
// 3. Scrollspy (IntersectionObserver)
// ---------------------------------------------------------------------------
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
const spySectionIds = ['inicio', 'projetos', 'servicos', 'sobre', 'faq', 'contato'];
const spySections = spySectionIds
  .map((id) => document.getElementById(id))
  .filter((el): el is HTMLElement => Boolean(el));

function setActiveNav(id: string) {
  navLinks.forEach((link) => {
    if (link.dataset.navLink === id) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

if (spySections.length > 0 && 'IntersectionObserver' in window) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) {
        setActiveNav(visible[0].target.id);
      }
    },
    {
      rootMargin: '-38% 0px -55% 0px',
      threshold: [0, 0.25, 0.5],
    }
  );
  spySections.forEach((sec) => spyObserver.observe(sec));
  setActiveNav('inicio');
}

// ---------------------------------------------------------------------------
// 4. Fullscreen Mobile Menu (focus trap + Esc + Lenis pause)
// ---------------------------------------------------------------------------
const menuToggle = document.getElementById('mobile-menu-toggle');
const menuClose = document.getElementById('mobile-menu-close');
const mobileMenu = document.getElementById('mobile-menu');
const floatingCta = document.getElementById('floating-cta');

let isMenuOpen = false;
let isHeroVisible = true;
let isContactVisible = false;
let isDialogOpen = false;

function syncFloatingCta() {
  if (!floatingCta) return;
  const shouldShow = !isHeroVisible && !isContactVisible && !isMenuOpen && !isDialogOpen;
  floatingCta.dataset.visible = shouldShow ? 'true' : 'false';
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function openMobileMenu() {
  if (!mobileMenu || !menuToggle || isMenuOpen) return;
  isMenuOpen = true;
  mobileMenu.dataset.open = 'true';
  mobileMenu.setAttribute('aria-hidden', 'false');
  menuToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  stopLenis();
  syncFloatingCta();
  requestAnimationFrame(() => menuClose?.focus());
}

function closeMobileMenu(restoreFocus = true) {
  if (!mobileMenu || !menuToggle || !isMenuOpen) return;
  isMenuOpen = false;
  mobileMenu.dataset.open = 'false';
  mobileMenu.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  startLenis();
  syncFloatingCta();
  if (restoreFocus) {
    menuToggle.focus();
  }
}

menuToggle?.addEventListener('click', openMobileMenu);
menuClose?.addEventListener('click', () => closeMobileMenu(true));

mobileMenu?.querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link]').forEach((link) => {
  link.addEventListener('click', () => closeMobileMenu(false));
});

mobileMenu?.addEventListener('keydown', (e) => {
  if (!isMenuOpen) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeMobileMenu(true);
    return;
  }
  if (e.key === 'Tab') {
    const focusables = getFocusableElements(mobileMenu);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// ---------------------------------------------------------------------------
// 5. Below-the-fold reveals (NEVER applied to Hero #inicio)
// ---------------------------------------------------------------------------
const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => (el.dataset.reveal = 'visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.reveal = 'visible';
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// ---------------------------------------------------------------------------
// 6. Floating CTA visibility observer
// ---------------------------------------------------------------------------
const heroEl = document.getElementById('inicio');
const contactEl = document.getElementById('contato');

if ('IntersectionObserver' in window) {
  if (heroEl) {
    new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? false;
        syncFloatingCta();
      },
      { threshold: 0.15 }
    ).observe(heroEl);
  }
  if (contactEl) {
    new IntersectionObserver(
      (entries) => {
        isContactVisible = entries[0]?.isIntersecting ?? false;
        syncFloatingCta();
      },
      { threshold: 0.1 }
    ).observe(contactEl);
  }
}

// ---------------------------------------------------------------------------
// 7. Subtle Portrait Parallax (#sobre, ±16px desktop only)
// ---------------------------------------------------------------------------
const parallaxEl = document.querySelector<HTMLElement>('[data-parallax-portrait]');
if (parallaxEl) {
  let parallaxTicking = false;

  const updateParallax = () => {
    if (prefersReducedMotion.matches || !isDesktopViewport.matches) {
      parallaxEl.style.transform = '';
      parallaxTicking = false;
      return;
    }
    const rect = parallaxEl.getBoundingClientRect();
    const viewH = window.innerHeight || 1;
    const progress = Math.min(1, Math.max(-1, (rect.top + rect.height / 2 - viewH / 2) / viewH));
    const offsetY = (-progress * 16).toFixed(2);
    parallaxEl.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    parallaxTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!parallaxTicking) {
        parallaxTicking = true;
        requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );
  requestAnimationFrame(updateParallax);
}

// ---------------------------------------------------------------------------
// 8. Portfolio Category Filter (no reload, aria-pressed, aria-live)
// ---------------------------------------------------------------------------
const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter-btn]'));
const projectCards = Array.from(document.querySelectorAll<HTMLElement>('[data-project-card]'));
const portfolioGrid = document.getElementById('portfolio-grid');
const portfolioStatus = document.getElementById('portfolio-status');

const categoryLabels: Record<string, string> = {
  todos: 'todas as categorias',
  residencias: 'Residências',
  escritorios: 'Escritórios',
  consultorios: 'Clínicas e Consultórios',
};

function applyPortfolioFilter(category: string) {
  filterButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.filterBtn === category ? 'true' : 'false');
  });

  let visibleCount = 0;
  projectCards.forEach((card) => {
    const match = category === 'todos' || card.dataset.category === category;
    if (match) {
      visibleCount += 1;
      card.dataset.filteredOut = 'false';
      card.dataset.reveal = 'visible';
      if (!prefersReducedMotion.matches) {
        card.dataset.entering = 'true';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            card.dataset.entering = 'false';
          });
        });
      }
    } else {
      card.dataset.filteredOut = 'true';
    }
  });

  if (portfolioGrid) {
    if (category === 'todos') {
      portfolioGrid.dataset.filterActive = 'false';
    } else if (visibleCount === 1) {
      portfolioGrid.dataset.filterActive = 'single';
    } else {
      portfolioGrid.dataset.filterActive = 'true';
    }
  }

  if (portfolioStatus) {
    const noun = visibleCount === 1 ? 'série curada' : 'séries curadas';
    if (category === 'todos') {
      portfolioStatus.textContent = `Exibindo ${visibleCount} ${noun}`;
    } else {
      portfolioStatus.textContent = `Exibindo ${visibleCount} ${noun} em ${categoryLabels[category] ?? category}`;
    }
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.filterBtn ?? 'todos';
    applyPortfolioFilter(cat);
  });
});

// ---------------------------------------------------------------------------
// 9. Fullscreen Editorial Project Modal (<dialog>) — On-Demand Lazy Gallery
// ---------------------------------------------------------------------------
const dialog = document.getElementById('project-dialog') as HTMLDialogElement | null;
const dataEl = document.getElementById('portfolio-data');
const projectsData: LightboxProject[] = dataEl?.textContent ? JSON.parse(dataEl.textContent) : [];
const projectsBySlug = new Map(projectsData.map((p) => [p.slug, p]));

const dialogCounter = document.getElementById('project-dialog-counter');
const dialogCategory = document.getElementById('project-dialog-category');
const dialogSubtitle = document.getElementById('project-dialog-subtitle');
const dialogTitle = document.getElementById('project-dialog-title');
const dialogDescription = document.getElementById('project-dialog-description');
const dialogSpecs = document.getElementById('project-dialog-specs');
const dialogMedia = document.getElementById('project-dialog-media');
const dialogCaption = document.getElementById('project-dialog-caption');
const dialogThumbs = document.getElementById('project-dialog-thumbs');
const dialogPrev = document.getElementById('project-dialog-prev');
const dialogNext = document.getElementById('project-dialog-next');
const dialogClose = document.getElementById('project-dialog-close');
const dialogInquire = document.getElementById('project-dialog-inquire');
const dialogWhatsapp = document.getElementById('project-dialog-whatsapp') as HTMLAnchorElement | null;
const dialogStage = document.getElementById('project-dialog-stage');

let activeProject: LightboxProject | null = null;
let activePhotoIndex = 0;
let lastTriggerEl: HTMLElement | null = null;

function createPictureElement(photo: LightboxPhoto): HTMLPictureElement {
  const picture = document.createElement('picture');
  picture.className = 'block max-w-full max-h-[62svh]';

  const sourceAvif = document.createElement('source');
  sourceAvif.type = 'image/avif';
  sourceAvif.srcset = photo.avifSrc;

  const sourceWebp = document.createElement('source');
  sourceWebp.type = 'image/webp';
  sourceWebp.srcset = photo.webpSrc;

  const img = document.createElement('img');
  img.src = photo.webpSrc;
  img.width = photo.width;
  img.height = photo.height;
  img.alt = photo.alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'block max-w-full max-h-[62svh] w-auto h-auto object-contain mx-auto';

  picture.append(sourceAvif, sourceWebp, img);
  return picture;
}

function preloadPhoto(photo: LightboxPhoto | undefined) {
  if (!photo) return;
  const img = new Image();
  img.src = photo.webpSrc;
}

function renderActivePhoto() {
  if (!activeProject || !dialogMedia) return;
  const total = activeProject.photos.length;
  const photo = activeProject.photos[activePhotoIndex];
  if (!photo) return;

  dialogMedia.innerHTML = '';
  dialogMedia.appendChild(createPictureElement(photo));

  if (dialogCounter) {
    dialogCounter.textContent = `${String(activePhotoIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }
  if (dialogCaption) {
    dialogCaption.textContent = photo.caption;
  }

  const singlePhoto = total <= 1;
  dialogPrev?.toggleAttribute('hidden', singlePhoto);
  dialogNext?.toggleAttribute('hidden', singlePhoto);

  if (dialogThumbs) {
    Array.from(dialogThumbs.querySelectorAll<HTMLButtonElement>('button')).forEach((btn, idx) => {
      if (idx === activePhotoIndex) {
        btn.setAttribute('aria-current', 'true');
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  // Preload adjacent slides inside the open modal
  if (total > 1) {
    preloadPhoto(activeProject.photos[(activePhotoIndex + 1) % total]);
    preloadPhoto(activeProject.photos[(activePhotoIndex - 1 + total) % total]);
  }
}

function openProjectModal(slug: string, trigger?: HTMLElement | null) {
  const project = projectsBySlug.get(slug);
  if (!dialog || !project) return;

  activeProject = project;
  activePhotoIndex = 0;
  lastTriggerEl = trigger ?? (document.activeElement as HTMLElement | null);

  if (dialogCategory) dialogCategory.textContent = project.categoryLabel;
  if (dialogSubtitle) dialogSubtitle.textContent = project.subtitle;
  if (dialogTitle) dialogTitle.textContent = project.title;
  if (dialogDescription) dialogDescription.textContent = project.description;

  if (dialogSpecs) {
    dialogSpecs.innerHTML = '';
    project.specs.forEach((spec) => {
      const row = document.createElement('div');
      row.className = 'py-3 border-b border-[var(--hairline-dark)] grid grid-cols-12 gap-3 items-baseline';

      const dt = document.createElement('dt');
      dt.className = 'col-span-4 micro-label text-[var(--palette-muted-ash)]';
      dt.textContent = spec.label;

      const dd = document.createElement('dd');
      dd.className = 'col-span-8 m-0 text-[0.875rem] leading-[1.45] text-[var(--palette-alabaster)]';
      dd.textContent = spec.value;

      row.append(dt, dd);
      dialogSpecs.appendChild(row);
    });
  }

  // Contextual WhatsApp when configured, otherwise clean jump + prefill to #contato
  const whatsappNumber = dialog.dataset.whatsappNumber?.replace(/\D/g, '') ?? '';
  if (whatsappNumber && dialogWhatsapp && dialogInquire) {
    const msg = `Olá, Ilka! Vi a série "${project.title}" no site Arquitetura & Design e gostaria de conversar sobre um projeto.`;
    dialogWhatsapp.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    dialogWhatsapp.target = '_blank';
    dialogWhatsapp.rel = 'noopener noreferrer';
    dialogWhatsapp.hidden = false;
    dialogInquire.classList.add('btn-outline-dark');
    dialogInquire.classList.remove('btn-solid-bronze-dark');
  } else if (dialogWhatsapp && dialogInquire) {
    dialogWhatsapp.removeAttribute('href');
    dialogWhatsapp.removeAttribute('target');
    dialogWhatsapp.removeAttribute('rel');
    dialogWhatsapp.hidden = true;
    dialogInquire.classList.add('btn-solid-bronze-dark');
    dialogInquire.classList.remove('btn-outline-dark');
  }

  // Inject thumbnails lazily ONLY when modal opens
  if (dialogThumbs) {
    dialogThumbs.innerHTML = '';
    if (project.photos.length > 1) {
      dialogThumbs.classList.remove('hidden');
      project.photos.forEach((photo, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'project-dialog-thumb shrink-0 w-16 h-16 overflow-hidden';
        btn.setAttribute('aria-label', `Ver foto ${idx + 1} de ${project.photos.length}: ${photo.caption}`);

        const thumbImg = document.createElement('img');
        thumbImg.src = photo.thumbWebpSrc;
        thumbImg.alt = '';
        thumbImg.loading = 'lazy';
        thumbImg.decoding = 'async';
        thumbImg.className = 'w-full h-full object-cover';

        btn.appendChild(thumbImg);
        btn.addEventListener('click', () => {
          activePhotoIndex = idx;
          renderActivePhoto();
        });
        dialogThumbs.appendChild(btn);
      });
    } else {
      dialogThumbs.classList.add('hidden');
    }
  }

  renderActivePhoto();

  isDialogOpen = true;
  syncFloatingCta();
  stopLenis();
  document.body.style.overflow = 'hidden';

  if (!dialog.open) {
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  requestAnimationFrame(() => dialogClose?.focus());
}

function stepPhoto(delta: number) {
  if (!activeProject || activeProject.photos.length <= 1) return;
  const total = activeProject.photos.length;
  activePhotoIndex = (activePhotoIndex + delta + total) % total;
  renderActivePhoto();
}

function closeProjectModal(restoreFocus = true) {
  if (!dialog?.open) return;
  dialog.close();
  isDialogOpen = false;
  document.body.style.overflow = '';
  startLenis();
  syncFloatingCta();

  // Clear stage DOM nodes on close so heavy bitmaps can be released
  if (dialogMedia) dialogMedia.innerHTML = '';
  if (dialogThumbs) dialogThumbs.innerHTML = '';

  if (restoreFocus && lastTriggerEl) {
    lastTriggerEl.focus();
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-open-project]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slug = btn.dataset.openProject;
    if (slug) openProjectModal(slug, btn);
  });
});

dialogClose?.addEventListener('click', () => closeProjectModal(true));
dialogPrev?.addEventListener('click', () => stepPhoto(-1));
dialogNext?.addEventListener('click', () => stepPhoto(1));

dialog?.addEventListener('close', () => {
  isDialogOpen = false;
  document.body.style.overflow = '';
  startLenis();
  syncFloatingCta();
  if (dialogMedia) dialogMedia.innerHTML = '';
  if (dialogThumbs) dialogThumbs.innerHTML = '';
});

dialog?.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeProjectModal(true);
});

dialog?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepPhoto(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepPhoto(1);
  }
});

// Touch swipe on dialog stage
let touchStartX = 0;
dialogStage?.addEventListener(
  'touchstart',
  (e) => {
    touchStartX = e.changedTouches[0]?.clientX ?? 0;
  },
  { passive: true }
);
dialogStage?.addEventListener(
  'touchend',
  (e) => {
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const dx = endX - touchStartX;
    if (Math.abs(dx) > 48) {
      stepPhoto(dx > 0 ? -1 : 1);
    }
  },
  { passive: true }
);

// Inquire about this project -> close modal, jump to #contato, prefill #assunto
dialogInquire?.addEventListener('click', () => {
  const title = activeProject?.title ?? '';
  closeProjectModal(false);

  const assuntoInput = document.getElementById('contact-assunto') as HTMLInputElement | null;
  const nomeInput = document.getElementById('contact-nome') as HTMLInputElement | null;
  if (assuntoInput && title) {
    assuntoInput.value = `Consulta — ${title}`;
  }

  scrollToTarget('#contato');
  setTimeout(() => {
    nomeInput?.focus({ preventScroll: true });
  }, prefersReducedMotion.matches ? 50 : 650);
});

// ---------------------------------------------------------------------------
// 10. Contact Form (Web3Forms ready + graceful local validation & fallback)
// ---------------------------------------------------------------------------
const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
const contactFeedback = document.getElementById('contact-feedback');
const contactFeedbackTitle = document.getElementById('contact-feedback-title');
const contactFeedbackBody = document.getElementById('contact-feedback-body');
const contactFeedbackActions = document.getElementById('contact-feedback-actions');
const contactSubmit = document.getElementById('contact-submit') as HTMLButtonElement | null;

function setFieldError(fieldId: string, message: string) {
  const errEl = document.getElementById(`contact-${fieldId}-error`);
  const inputEl = document.getElementById(`contact-${fieldId}`);
  if (!errEl || !inputEl) return;

  if (message) {
    errEl.textContent = message;
    errEl.classList.remove('hidden');
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.setAttribute('aria-describedby', errEl.id);
  } else {
    errEl.textContent = '';
    errEl.classList.add('hidden');
    inputEl.removeAttribute('aria-invalid');
    inputEl.removeAttribute('aria-describedby');
  }
}

function showFeedback(
  title: string,
  body: string,
  actions: { label: string; href: string; external?: boolean }[] = []
) {
  if (!contactFeedback || !contactFeedbackTitle || !contactFeedbackBody || !contactFeedbackActions) return;
  contactFeedbackTitle.textContent = title;
  contactFeedbackBody.textContent = body;
  contactFeedbackActions.innerHTML = '';

  actions.forEach((act) => {
    const a = document.createElement('a');
    a.href = act.href;
    a.className = 'btn-outline-dark';
    if (act.external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.textContent = act.label;
    contactFeedbackActions.appendChild(a);
  });

  contactFeedback.classList.remove('hidden');
}

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = new FormData(contactForm);
  const isBot =
    Boolean(formData.get('botcheck')) ||
    String(formData.get('_honey') ?? '').trim().length > 0;
  if (isBot) {
    contactForm.reset();
    return;
  }

  const nome = String(formData.get('nome') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const assunto = String(formData.get('assunto') ?? '').trim();
  const mensagem = String(formData.get('mensagem') ?? '').trim();

  setFieldError('nome', '');
  setFieldError('email', '');

  let hasError = false;
  if (!nome) {
    setFieldError('nome', 'Por favor, informe seu nome.');
    hasError = true;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError('email', 'Por favor, informe um e-mail válido.');
    hasError = true;
  }
  if (hasError) {
    const firstInvalid = contactForm.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus();
    return;
  }

  const formEmail = contactForm.dataset.formEmail?.trim() ?? '';
  const web3Key = contactForm.dataset.web3formsKey?.trim() ?? '';
  const phoneDisplay = contactForm.dataset.phoneDisplay ?? '(13) 3271-8264';
  const phoneHref = contactForm.dataset.phoneHref ?? 'tel:+551332718264';
  const whatsappNumber = contactForm.dataset.whatsappNumber?.replace(/\D/g, '') ?? '';
  const publicEmail = contactForm.dataset.publicEmail?.trim() ?? '';

  const buildFallbackActions = () => {
    const summaryText = `Olá! Meu nome é ${nome} (${email}).${assunto ? ` Assunto: ${assunto}.` : ''}${mensagem ? ` Mensagem: ${mensagem}` : ''}`;
    const list: { label: string; href: string; external?: boolean }[] = [
      { label: `Ligar ${phoneDisplay}`, href: phoneHref },
    ];
    if (whatsappNumber) {
      list.unshift({
        label: 'Enviar pelo WhatsApp ↗',
        href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summaryText)}`,
        external: true,
      });
    }
    const targetEmail = publicEmail || formEmail;
    if (targetEmail) {
      list.push({
        label: 'Abrir rascunho de e-mail',
        href: `mailto:${targetEmail}?subject=${encodeURIComponent(assunto || 'Contato — Arquitetura & Design')}&body=${encodeURIComponent(summaryText)}`,
      });
    }
    return list;
  };

  if (!web3Key && !formEmail) {
    showFeedback(
      'Solicitação registrada para envio direto',
      `Obrigado, ${nome}! O envio automático do formulário será ativado assim que a chave Web3Forms do escritório for conectada. Para atendimento imediato, fale diretamente pelo telefone ${phoneDisplay}.`,
      buildFallbackActions()
    );
    return;
  }

  if (contactSubmit) {
    contactSubmit.disabled = true;
    contactSubmit.querySelector('span')!.textContent = 'Enviando...';
  }

  try {
    if (web3Key) {
      const payload = new FormData();
      payload.append('access_key', web3Key);
      payload.append('subject', assunto || `Novo contato pelo site — ${nome}`);
      payload.append('from_name', nome);
      payload.append('replyto', email);
      payload.append('nome', nome);
      payload.append('email', email);
      payload.append('assunto', assunto);
      payload.append('mensagem', mensagem);

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: payload,
      });
      const json = (await res.json()) as { success?: boolean };

      if (res.ok && json.success) {
        contactForm.reset();
        showFeedback(
          'Mensagem enviada com sucesso',
          'Obrigado por entrar em contato. Retornaremos em breve — enquanto isso, fique à vontade para rever a galeria de projetos.',
          [{ label: 'Rever portfólio ↑', href: '#projetos' }]
        );
      } else {
        throw new Error('Web3Forms error');
      }
    } else {
      const subjectLine = assunto
        ? `${assunto} — ${nome} (Arquitetura & Design)`
        : `Novo contato pelo site — ${nome}`;

      const res = await fetch(`https://formsubmit.co/ajax/${formEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          Nome: nome,
          'E-mail': email,
          email,
          Assunto: assunto || 'Consulta pelo site',
          Mensagem: mensagem || '(Sem mensagem adicional)',
          _subject: subjectLine,
          _replyto: email,
          _template: 'table',
          _captcha: 'false',
        }),
      });
      const json = (await res.json()) as { success?: boolean | string; message?: string };
      const isSuccess = json.success === true || json.success === 'true';
      const msgLower = String(json.message ?? '').toLowerCase();
      const needsActivation = msgLower.includes('activation') || msgLower.includes('activate');

      if (res.ok && isSuccess) {
        contactForm.reset();
        showFeedback(
          'Mensagem enviada com sucesso',
          'Obrigado por entrar em contato. Sua mensagem foi enviada ao escritório e retornaremos em breve — enquanto isso, fique à vontade para rever a galeria de projetos.',
          [{ label: 'Rever portfólio ↑', href: '#projetos' }]
        );
      } else if (needsActivation) {
        contactForm.reset();
        showFeedback(
          'Mensagem encaminhada — ativação única pendente',
          'Sua mensagem foi registrada! Para liberar o recebimento automático neste domínio, basta clicar uma única vez em "Activate Form" no e-mail de confirmação enviado pelo FormSubmit para a caixa de entrada (ou spam) do escritório.',
          buildFallbackActions()
        );
      } else {
        throw new Error(json.message || 'FormSubmit error');
      }
    }
  } catch {
    showFeedback(
      'Não foi possível enviar agora',
      `Ocorreu uma instabilidade no envio automático. Seus dados foram mantidos — você pode falar diretamente pelo telefone ${phoneDisplay}.`,
      buildFallbackActions()
    );
  } finally {
    if (contactSubmit) {
      contactSubmit.disabled = false;
      contactSubmit.querySelector('span')!.textContent = 'Enviar mensagem';
    }
  }
});
