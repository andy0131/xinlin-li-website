'use strict';

// 首頁沿用競選期版型的互動：打字機、背景輪播、星點、捲動淡入、回到頂端。
// 每一段都先確認元素存在，子頁面載入本檔也不會出錯。
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── 打字機效果 ─────────────────────────────────────────────
const typewriterEl = document.getElementById('typewriter');
if (typewriterEl) {
  const phrases = [
    '有人聽 有人管 有人回',
    '全職投入・隨時找得到人',
    '你的問題，我追到底',
    '堅持不懈‧勇往直前',
  ];

  if (reduceMotion) {
    typewriterEl.textContent = phrases[0];
  } else {
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const typeEffect = () => {
      const current = phrases[phraseIdx];
      if (!deleting) {
        charIdx++;
        typewriterEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(typeEffect, 2400);
          return;
        }
      } else {
        charIdx--;
        typewriterEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
        }
      }
      setTimeout(typeEffect, deleting ? 55 : 95);
    };
    setTimeout(typeEffect, 800);
  }
}

// ─── Hero 背景輪播 ───────────────────────────────────────────
const heroSlides = document.querySelectorAll('.hero-bg-slide');
if (heroSlides.length) {
  // 第 2-4 張等主執行緒閒置後才抓，避免與首屏搶頻寬
  const loadDeferredSlides = () => {
    heroSlides.forEach((slide) => {
      const bg = slide.dataset.bg;
      if (bg) {
        slide.style.backgroundImage = `url('${bg}')`;
        delete slide.dataset.bg;
      }
    });
  };
  if ('requestIdleCallback' in window) {
    requestIdleCallback(loadDeferredSlides, { timeout: 2000 });
  } else {
    setTimeout(loadDeferredSlides, 1200);
  }

  if (heroSlides.length > 1 && !reduceMotion) {
    let slideIdx = 0;
    setInterval(() => {
      heroSlides[slideIdx].classList.remove('active');
      slideIdx = (slideIdx + 1) % heroSlides.length;
      heroSlides[slideIdx].classList.add('active');
    }, 6000);
  }
}

// ─── 星點粒子 ────────────────────────────────────────────────
const particleBox = document.getElementById('heroParticles');
if (particleBox && !reduceMotion) {
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 4 + 1;
    p.className = 'particle';
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 4 + 4}s;
      animation-delay: ${Math.random() * 6}s;
      background: ${Math.random() > 0.5 ? '#f5c842' : '#4f8ef7'};
      opacity: 0;
    `;
    particleBox.appendChild(p);
  }
}

// ─── 捲動淡入 ────────────────────────────────────────────────
// .reveal 預設是透明的，一定要加上 .visible 才看得到；
// 不支援 IntersectionObserver 或使用者關閉動態時直接全部顯示。
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length) {
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    document.querySelectorAll('.community-grid').forEach((grid) => {
      grid.querySelectorAll('.community-card').forEach((el, i) => { el.dataset.delay = i * 120; });
    });
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = parseInt(entry.target.dataset.delay || 0, 10);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }
}

// ─── 回到頂端按鈕 ────────────────────────────────────────────
const scrollTopBtn = document.getElementById('scrollTopBtn');
if (scrollTopBtn) {
  const updateScrollTop = () => scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  window.addEventListener('scroll', updateScrollTop, { passive: true });
  updateScrollTop();
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

// ─── 年份自動更新 ────────────────────────────────────────────
const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ─── 圖片燈箱（地址查詢區塊的里界圖與鄰別對照表）────────────
const lightbox        = document.getElementById('lightbox');
const lightboxStage   = document.getElementById('lightboxStage');
const lightboxImg     = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose   = document.getElementById('lightboxClose');

if (lightbox) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastFocused = null;
  let closeTimer;

  function setZoom(on, originX, originY) {
    lightbox.classList.toggle('is-zoomed', on);
    if (!on) return;
    // 以點擊位置為中心捲動，讓使用者點哪就看哪
    requestAnimationFrame(() => {
      const ratioX = originX != null ? originX : 0.5;
      const ratioY = originY != null ? originY : 0.5;
      lightboxStage.scrollLeft =
        ratioX * lightboxImg.offsetWidth  - lightboxStage.clientWidth  / 2;
      lightboxStage.scrollTop  =
        ratioY * lightboxImg.offsetHeight - lightboxStage.clientHeight / 2;
    });
  }

  function openLightbox(trigger) {
    const img = trigger.querySelector('img');
    const caption = trigger.closest('figure').querySelector('figcaption');
    if (!img) return;

    clearTimeout(closeTimer);
    lastFocused = trigger;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    lightboxCaption.textContent = caption ? caption.textContent.trim() : '';

    setZoom(false);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
    const finish = () => {
      lightbox.hidden = true;
      lightboxImg.removeAttribute('src');
      setZoom(false);
      if (lastFocused) lastFocused.focus();
    };
    clearTimeout(closeTimer);
    if (motionPreference.matches) finish();
    else closeTimer = setTimeout(finish, 250);
  }

  document.querySelectorAll('[data-lightbox]').forEach(trigger => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  lightboxClose.addEventListener('click', closeLightbox);

  // 點圖片切換放大／縮回；點圖片以外的背景則關閉
  lightboxImg.addEventListener('click', (e) => {
    e.stopPropagation();
    const zoomed = lightbox.classList.contains('is-zoomed');
    const rect = lightboxImg.getBoundingClientRect();
    setZoom(!zoomed, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  });
  lightboxStage.addEventListener('click', (e) => {
    if (e.target === lightboxStage) closeLightbox();
  });

  // 放大後可用滑鼠拖曳平移
  let panning = false, panX = 0, panY = 0, panLeft = 0, panTop = 0;
  lightboxStage.addEventListener('pointerdown', (e) => {
    if (!lightbox.classList.contains('is-zoomed') || e.pointerType === 'touch') return;
    panning = true;
    panX = e.clientX; panY = e.clientY;
    panLeft = lightboxStage.scrollLeft; panTop = lightboxStage.scrollTop;
    lightboxStage.classList.add('is-panning');
    lightboxStage.setPointerCapture(e.pointerId);
  });
  lightboxStage.addEventListener('pointermove', (e) => {
    if (!panning) return;
    lightboxStage.scrollLeft = panLeft - (e.clientX - panX);
    lightboxStage.scrollTop  = panTop  - (e.clientY - panY);
  });
  ['pointerup', 'pointercancel'].forEach(evt => {
    lightboxStage.addEventListener(evt, () => {
      panning = false;
      lightboxStage.classList.remove('is-panning');
    });
  });

  // Esc 關閉；Tab 鎖在燈箱內（唯一可聚焦控制項為關閉鈕）
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      lightboxClose.focus();
    }
  });
}
