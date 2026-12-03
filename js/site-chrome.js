(() => {
  'use strict';

  const headerMount = document.querySelector('[data-site-header]');
  const footerMount = document.querySelector('[data-site-footer]');
  const root = new URL('../', document.currentScript.src);
  const href = path => new URL(path, root).href;
  const currentUrl = new URL(location.href);
  currentUrl.search = '';
  currentUrl.hash = '';
  const items = [
    ['news', '最新消息'],
    ['services', '里民服務'],
    ['progress', '里政進度'],
    ['contact', '聯絡我們'],
  ];

  if (headerMount) {
    const navLinks = items.map(([page, label]) => {
      const url = href(page + '/');
      const currentPage = [url, url + 'index.html'].includes(currentUrl.href);
      const current = currentPage ? 'page' : document.body.dataset.page === page ? 'location' : '';
      return `<li><a href="${url}"${current ? ` aria-current="${current}"` : ''}>${label}</a></li>`;
    }).join('');

    headerMount.innerHTML = `
      <a class="site-skip" href="#main-content">跳至主要內容</a>
      <header class="site-header">
        <div class="site-shell site-header-inner">
          <a class="site-brand" href="${href('')}" aria-label="新林里里民服務首頁">
            <img src="${href('assets/images/logo-full.svg')}" alt="" width="32" height="32" />
            <span>謝誌謙<span class="site-brand-detail">新林里里民服務</span></span>
          </a>
          <nav class="site-primary-nav" id="site-primary-nav" aria-label="主要導覽">
            <ul>${navLinks}</ul>
            <!-- 只在手機版選單出現：最常用的兩個動作不必再多點一層 -->
            <div class="site-menu-actions">
              <a class="site-menu-cta" href="${href('petition/')}">反映里內問題</a>
              <a class="site-menu-call" href="tel:0968013131">撥打服務電話</a>
            </div>
          </nav>
          <div class="site-header-tools">
            <button class="site-theme-toggle" type="button" aria-pressed="false" aria-label="深色模式">
              <svg class="site-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 14.2A8.5 8.5 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/></svg>
              <svg class="site-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
            </button>
            <button class="site-menu-toggle" type="button" aria-expanded="false" aria-controls="site-primary-nav">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
              選單
            </button>
          </div>
        </div>
      </header>`;

    const menuToggle = headerMount.querySelector('.site-menu-toggle');
    const menu = headerMount.querySelector('.site-primary-nav');
    const themeToggle = headerMount.querySelector('.site-theme-toggle');

    function setMenuOpen(open) {
      menu.toggleAttribute('data-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    }

    menuToggle.addEventListener('click', () => setMenuOpen(!menu.hasAttribute('data-open')));
    menu.addEventListener('click', event => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('click', event => {
      if (!headerMount.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !menu.hasAttribute('data-open')) return;
      setMenuOpen(false);
      menuToggle.focus();
    });
    window.matchMedia('(max-width: 700px)').addEventListener('change', () => setMenuOpen(false));

    if (document.body.dataset.page === 'home') {
      const updateHeader = () => headerMount.toggleAttribute('data-over-hero', window.scrollY <= 40);
      window.addEventListener('scroll', updateHeader, { passive: true });
      updateHeader();
    }

    function reflectTheme() {
      themeToggle.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'dark'));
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
