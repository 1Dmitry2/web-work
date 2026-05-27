'use strict';
(function initNav() {
  const burger = document.querySelector('.burger');
  const nav    = document.querySelector('.nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const expanded = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    });
  });

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !burger.contains(e.target)) {
      burger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    }
  });
})();

(function initScrollAnimations() {
  const items = document.querySelectorAll('[data-animate]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.classList.add('is-visible');
      }, delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.12 });

  items.forEach(el => observer.observe(el));
})();

(function initStagesCarousel() {
  const carousel  = document.getElementById('stagesCarousel');
  const prevBtn   = document.getElementById('stagesPrev');
  const nextBtn   = document.getElementById('stagesNext');
  const dotsWrap  = document.getElementById('stagesDots');
  if (!carousel || !prevBtn || !nextBtn || !dotsWrap) return;

  const cards = Array.from(carousel.querySelectorAll('.stage-card'));
  let current = 0;

  function getVisible() {
    const w = window.innerWidth;
    if (w <= 768)  return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function totalPages() {
    return Math.ceil(cards.length / getVisible());
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const n = totalPages();
    for (let i = 0; i < n; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', 'Страница ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    dotsWrap.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  function goTo(page) {
    const pages = totalPages();
    current = Math.max(0, Math.min(page, pages - 1));
    const vis = getVisible();
    const gap = 24;
    const wrapWidth = carousel.parentElement.offsetWidth;
    const cardWidth = (wrapWidth - gap * (vis - 1)) / vis;
    const offset = current * vis * (cardWidth + gap);
    carousel.style.transform = `translateX(-${offset}px)`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= pages - 1;
    updateDots();
  }

  function setCardWidths() {
    const vis = getVisible();
    const gap = 24;
    const wrapWidth = carousel.parentElement.offsetWidth;
    const cardW = (wrapWidth - gap * (vis - 1)) / vis;
    cards.forEach(card => {
      card.style.width = cardW + 'px';
    });
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setCardWidths();
      buildDots();
      goTo(Math.min(current, totalPages() - 1));
    }, 100);
  });

  setCardWidths();
  buildDots();
  goTo(0);
})();

(function initParticipantsCarousel() {
  const track    = document.getElementById('participantsTrack');
  const prevBtn  = document.getElementById('participantsPrev');
  const nextBtn  = document.getElementById('participantsNext');
  const dotsWrap = document.getElementById('participantsDots');
  if (!track || !prevBtn || !nextBtn || !dotsWrap) return;

  const ORIGINAL_CARDS = Array.from(track.querySelectorAll('.participant-card'));
  const TOTAL = ORIGINAL_CARDS.length;
  let AUTO_INTERVAL = 4000;
  let timer = null;
  let isTransitioning = false;
  let currentPage = 0;

  function getVisible() {
    const w = window.innerWidth;
    if (w <= 480)  return 2;
    if (w <= 768)  return 3;
    if (w <= 1024) return 4;
    return 5;
  }

  function totalPages() {
    return Math.ceil(TOTAL / getVisible());
  }

  function setCardWidths() {
    const vis = getVisible();
    const gap = 24;
    const wrapWidth = track.parentElement.offsetWidth;
    const cardW = (wrapWidth - gap * (vis - 1)) / vis;
    ORIGINAL_CARDS.forEach(card => {
      card.style.width = cardW + 'px';
      card.style.flexShrink = '0';
    });
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const n = totalPages();
    for (let i = 0; i < n; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === currentPage ? ' active' : '');
      dot.setAttribute('aria-label', 'Страница ' + (i + 1));
      dot.addEventListener('click', () => { goTo(i, true); });
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    dotsWrap.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentPage);
    });
  }

  function goTo(page, stopAutoPlay) {
    if (isTransitioning) return;
    const pages = totalPages();
    const vis   = getVisible();
    const gap   = 24;

    currentPage = ((page % pages) + pages) % pages;

    const wrapWidth = track.parentElement.offsetWidth;
    const cardWidth = (wrapWidth - gap * (vis - 1)) / vis;
    const offset    = currentPage * vis * (cardWidth + gap);

    isTransitioning = true;
    track.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
    track.style.transform  = `translateX(-${offset}px)`;

    setTimeout(() => { isTransitioning = false; }, 520);

    updateDots();

    if (stopAutoPlay) {
      clearInterval(timer);
      timer = setInterval(autoAdvance, AUTO_INTERVAL);
    }
  }

  function autoAdvance() {
    goTo(currentPage + 1, false);
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(autoAdvance, AUTO_INTERVAL);
  }

  function stopAuto() {
    clearInterval(timer);
  }

  prevBtn.addEventListener('click', () => goTo(currentPage - 1, true));
  nextBtn.addEventListener('click', () => goTo(currentPage + 1, true));

  const wrapper = track.closest('.participants-carousel-wrap');
  if (wrapper) {
    wrapper.addEventListener('mouseenter', stopAuto);
    wrapper.addEventListener('mouseleave', startAuto);
    wrapper.addEventListener('touchstart', stopAuto, { passive: true });
    wrapper.addEventListener('touchend', startAuto, { passive: true });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setCardWidths();
      buildDots();
      goTo(Math.min(currentPage, totalPages() - 1), false);
    }, 100);
  });

  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      goTo(diff > 0 ? currentPage + 1 : currentPage - 1, true);
    }
  }, { passive: true });

  setCardWidths();
  buildDots();
  goTo(0, false);
  startAuto();
})();

(function addStagesSwipe() {
  const carousel = document.getElementById('stagesCarousel');
  if (!carousel) return;
  let startX = 0;

  carousel.addEventListener('touchstart', e => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      const btn = diff > 0
        ? document.getElementById('stagesNext')
        : document.getElementById('stagesPrev');
      if (btn && !btn.disabled) btn.click();
    }
  }, { passive: true });
})();

(function initForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const original = btn.textContent;
    btn.textContent = 'Отправлено ✓';
    btn.disabled = true;
    btn.style.background = '#27ae60';
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
      btn.style.background = '';
      form.reset();
    }, 3500);
  });
})();

(function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  function update() {
    if (window.scrollY > 20) {
      header.style.background = 'rgba(26,21,16,0.98)';
    } else {
      header.style.background = 'rgba(26,21,16,0.92)';
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();
