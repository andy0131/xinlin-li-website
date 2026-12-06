(() => {
  'use strict';

  const headerMount = document.querySelector('[data-site-header]');
  const footerMount = document.querySelector('[data-site-footer]');
  const root = new URL('../', document.currentScript.src);
  const href = path => new URL(path, root).href;
  const isHome = document.body.dataset.page === 'home';
  const pageKey = url => {
    const u = new URL(url);
    u.search = '';
    u.hash = '';
    return u.href.replace(/index\.html$/, '');
  };
  const here = pageKey(location.href);

  // 主選單：沿用競選期的下拉子選單版型（樣式在 style.css 的 .navbar／.nav-sub）。
  // 以「里民最常來做的事」排序：先看公告、再辦事、查地址，其次才是政見與個人介紹。
  // 政治獻金已停止收受，只剩收據查詢，放在頁尾即可，不佔主選單位置。
  const menu = [
    { label: '最新消息', sub: [
      ['全部消息', 'news/'],
      ['會勘進度', 'news/?cat=會勘進度'],
    ] },
    { label: '里民服務', sub: [
      ['服務總覽', 'services/'],
      ['我要陳情', 'petition/'],
      ['案件進度查詢', 'petition/#caseLookup'],
      ['公開陳情進度', 'petition-board/'],
    ] },
    { label: '地址查詢', sub: [
      ['快速查詢', '#lookup'],
      ['門牌對照表', 'xinlin-address/'],
    ] },
    { label: '政見與進度', sub: [
      ['我怎麼做事', '#method'],
      ['第一件事', '#foundation'],
      ['里務進度', 'progress/'],
      ['政策白皮書', 'whitepaper/'],
    ] },
    { label: '關於誌謙', href: '#about' },
    { label: '社群與聯絡', sub: [
      ['聯絡方式', 'contact/'],
      ['社群平台', '#community'],
    ] },
  ];

  // 首頁區塊的錨點：在首頁就地捲動，在內頁則連回首頁該區塊
  const resolve = path => (isHome && path.startsWith('#') ? path : href(path));

  function linkHtml(label, path, cls) {
    const url = resolve(path);
    const current = !/[#?]/.test(path) && pageKey(url) === here;
    return `<a href="${url}" class="${cls}${current ? ' active' : ''}"${current ? ' aria-current="page"' : ''}>${label}</a>`;
  }

  const caret = '<svg class="nav-sub-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>';

  const menuHtml = menu.map((item, i) => {
    if (!item.sub) return `<li>${linkHtml(item.label, item.href, 'nav-link')}</li>`;
    const id = `navSub${i}`;
    const subs = item.sub.map(([label, path]) => `<li>${linkHtml(label, path, 'nav-sub-link')}</li>`).join('');
    const active = subs.includes('aria-current');
    return `<li class="nav-item-has-sub">
        <button type="button" class="nav-link nav-sub-toggle${active ? ' active' : ''}" aria-expanded="false" aria-controls="${id}">${item.label}${caret}</button>
        <ul class="nav-sub" id="${id}" role="list">${subs}</ul>
      </li>`;
  }).join('');

  if (headerMount) {
    headerMount.innerHTML = `
      <a class="site-skip" href="#main-content">跳至主要內容</a>
      <nav id="navbar" class="navbar" aria-label="主要導覽">
        <div class="nav-container">
          <a href="${href('')}" class="nav-logo" aria-label="謝誌謙，回到首頁">
            <svg class="nav-logo-mark" viewBox="0 0 90.7 90.7" aria-hidden="true">
              <rect x="0" y="85.7" width="90.7" height="5" fill="#4f8ef7" opacity="0.75" />
              <polygon points="5,56.1 15.1,50.4 15.1,85.7 5,85.7" fill="#5a6478" />
              <polygon points="22.7,33.4 32.8,27.7 32.8,85.7 22.7,85.7" fill="#5a6478" />
              <polygon points="40.3,5.7 50.4,0 50.4,85.7 40.3,85.7" fill="#f5c842" />
              <polygon points="58,37.8 68,43.5 68,85.7 58,85.7" fill="#5a6478" />
              <polygon points="75.6,58 85.7,63.6 85.7,85.7 75.6,85.7" fill="#5a6478" />
            </svg>
            <span class="nav-logo-text">
              <span class="nav-logo-name">謝誌謙</span>
              <span class="nav-logo-sub">新林里里長當選人</span>
            </span>
          </a>
          <div class="nav-right">
            <ul class="nav-links" id="navLinks" role="list">${menuHtml}</ul>
            <button class="theme-toggle" id="themeToggle" type="button" aria-label="切換深色／淺色模式" aria-pressed="false">
              <svg class="icon theme-toggle-icon icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" /></svg>
              <svg class="icon theme-toggle-icon icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            </button>
            <button class="nav-toggle" id="navToggle" type="button" aria-label="開啟選單" aria-expanded="false" aria-controls="navLinks">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </nav>`;

    const navbar = headerMount.querySelector('.navbar');
    const navToggle = headerMount.querySelector('.nav-toggle');
    const navLinks = headerMount.querySelector('.nav-links');
    const themeToggle = headerMount.querySelector('.theme-toggle');
    const navSubs = [];

    function setMobileOpen(open) {
      navToggle.classList.toggle('open', open);
      navLinks.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
      if (!open) closeAllNavSubs();
    }

    function closeAllNavSubs() {
      navSubs.forEach(sub => sub.set(false));
    }

    navToggle.addEventListener('click', () => setMobileOpen(!navLinks.classList.contains('open')));

    // 點了任何實際連結（不含子選單開合鈕）就收起手機選單
    navLinks.addEventListener('click', event => {
      if (event.target.closest('a')) setMobileOpen(false);
    });

    // 子選單：桌面靠 hover 展開（CSS 負責），這裡處理點擊、觸控與鍵盤；同時只開一組
    headerMount.querySelectorAll('.nav-sub-toggle').forEach(toggle => {
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      const wrap = toggle.closest('.nav-item-has-sub');
      const sub = {
        wrap, toggle,
        isOpen: () => panel.classList.contains('open'),
        set(open) {
          panel.classList.toggle('open', open);
          toggle.setAttribute('aria-expanded', String(open));
        },
      };
      navSubs.push(sub);
      toggle.addEventListener('click', event => {
        event.stopPropagation();
        const willOpen = !sub.isOpen();
        closeAllNavSubs();
        sub.set(willOpen);
      });
      wrap.addEventListener('focusout', event => {
        if (!wrap.contains(event.relatedTarget)) sub.set(false);
      });
    });

    document.addEventListener('click', event => {
      navSubs.forEach(sub => {
        if (!sub.wrap.contains(event.target)) sub.set(false);
      });
      if (!headerMount.contains(event.target)) setMobileOpen(false);
    });

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const open = navSubs.find(sub => sub.isOpen());
      if (open) {
        open.set(false);
        open.toggle.focus();
      } else if (navLinks.classList.contains('open')) {
        setMobileOpen(false);
        navToggle.focus();
      }
    });

    window.matchMedia('(max-width: 1024px)').addEventListener('change', () => setMobileOpen(false));

    // 首頁：依目前捲到的區塊標示選單（子選單項目命中時父層一起亮）
    const spyLinks = isHome ? [...navLinks.querySelectorAll('a[href^="#"]')] : [];
    function updateActiveNav() {
      let current = '';
      document.querySelectorAll('main section[id]').forEach(section => {
        if (window.scrollY >= section.offsetTop - 100) current = section.id;
      });
      navLinks.querySelectorAll('.nav-sub-toggle').forEach(t => t.classList.remove('active'));
      spyLinks.forEach(link => {
        const hit = link.getAttribute('href') === `#${current}`;
        link.classList.toggle('active', hit);
        if (hit) link.closest('.nav-item-has-sub')?.querySelector('.nav-sub-toggle').classList.add('active');
      });
    }

    function onScroll() {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
      if (isHome) updateActiveNav();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function reflectTheme() {
      const dark = document.documentElement.dataset.theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? '切換至淺色模式' : '切換至深色模式');
    }
    themeToggle.addEventListener('click', window.toggleSiteTheme);
    document.addEventListener('site-theme-change', reflectTheme);
    reflectTheme();
  }

  // 頁尾沿用競選期的三欄版型（樣式在 style.css 的 .footer），全站共用
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">

            <div class="footer-brand">
              <div class="footer-brand-name"><span>謝誌謙</span></div>
              <div class="footer-brand-slogan">新林里里長當選人 · 堅持不懈‧勇往直前</div>
              <p class="footer-brand-desc">
                有人聽、有人管、有人回，<br />
                為新林里帶來真正有感的里政服務。
              </p>
            </div>

            <nav class="footer-col" aria-label="快速導覽">
              <h4>快速導覽</h4>
              <ul>
                <li><a href="${href('news/')}">最新消息</a></li>
                <li><a href="${href('petition/')}">反映里內問題</a></li>
                <li><a href="${href('petition-board/')}">公開陳情進度</a></li>
                <li><a href="${href('xinlin-address/')}">門牌鄰別對照表</a></li>
                <li><a href="${href('progress/')}">首屆里務進度</a></li>
                <li><a href="${href('contact/')}">聯絡我們</a></li>
                <li><a href="${href('whitepaper/')}">競選政見原文</a></li>
                <li><a href="${href('donate/')}">政治獻金收據查詢</a></li>
              </ul>
            </nav>

            <div class="footer-col">
              <h4>關注我們</h4>
              <ul>
                <li><a href="https://www.facebook.com/profile.php?id=61592284322183" target="_blank" rel="noopener noreferrer">Facebook 粉絲專頁</a></li>
                <li><a href="https://lin.ee/Yxr8Nk2" target="_blank" rel="noopener noreferrer">LINE 官方帳號</a></li>
                <li><a href="tel:0968013131">服務電話 0968-013-131</a></li>
              </ul>
            </div>

          </div>

          <div class="footer-bottom">
            <p>© ${new Date().getFullYear()} <strong>新林里里長當選人 謝誌謙</strong> · 新北市林口區新林里</p>
          </div>
        </div>
      </footer>`;
  }
})();
