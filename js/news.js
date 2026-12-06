/* ============================================================
   最新消息 — 從 Google 試算表（tools/news/Code.gs）讀取公開消息與會勘進度
   ------------------------------------------------------------
   NEWS_ENDPOINT 還沒填的時候什麼都不做，頁面維持 HTML 裡寫死的內容；
   讀取失敗也一樣，寫死的內容就是備援。
   ============================================================ */

'use strict';

(() => {
  // 部署 tools/news/Code.gs 的網頁應用程式後，把網址貼在這裡
  const NEWS_ENDPOINT =
    'https://script.google.com/macros/s/AKfycbwuXr68MY66d9RnQY3fklEaOGZEdtktyNIPofE7enlVaUbN1rHboGBiK8bhAzMFm_xwSw/exec';

  const CACHE_KEY = 'news_feed_cache';
  const CACHE_MS = 2 * 60 * 1000;
  const CATEGORY_ORDER = ['里政公告', '會勘進度', '里政進度', '活動', '生活資訊'];
  const ALL = '全部';

  const list = document.getElementById('newsList');
  const filterBar = document.getElementById('newsFilters');
  if (!NEWS_ENDPOINT || !list) return;

  let current = new URLSearchParams(location.search).get('cat') || ALL;
  let lastText = '';

  load();

  async function load() {
    const cached = readCache();
    if (cached) render(cached);

    try {
      const res = await fetch(NEWS_ENDPOINT + '?t=' + Date.now(), { cache: 'no-store' });
      const feed = await res.json();
      if (!feed || !feed.ok) return;
      writeCache(feed);
      render(feed);
    } catch {
      // 讀不到就保留快取或頁面原本的內容
    }
  }

  function readCache() {
    try {
      const hit = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return hit && Date.now() - hit.at < CACHE_MS ? hit.feed : null;
    } catch {
      return null;
    }
  }

  function writeCache(feed) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), feed }));
    } catch {
      // 儲存空間滿了或被停用，不影響顯示
    }
  }

  /* ---------- 組裝 ---------- */

  function render(feed) {
    const text = JSON.stringify([feed.news, feed.inspections]);
    if (text === lastText) return;            // 快取與最新資料相同就不重畫
    lastText = text;

    const inspections = feed.inspections || [];
    const inspectionIds = new Set(inspections.map(i => i['會勘編號']));
    const items = [
      ...(feed.news || []).map(n => ({ cat: n['欄目'] || '里政公告', date: n['日期'], pinned: n['置頂'], el: newsCard(n, inspectionIds) })),
      ...inspections.map(i => ({ cat: '會勘進度', date: i['最後更新'], pinned: false, el: inspectionCard(i) })),
    ].sort((a, b) => (b.pinned - a.pinned) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    list.replaceChildren(...items.map(item => {
      item.el.dataset.cat = item.cat;
      return item.el;
    }));

    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'resident-panel news-empty';
      empty.textContent = '目前沒有新的消息。';
      list.append(empty);
    }

    renderFilters(items);
    jumpToHash();
  }

  function renderFilters(items) {
    if (!filterBar) return;
    const counts = {};
    items.forEach(i => { counts[i.cat] = (counts[i.cat] || 0) + 1; });
    if (current !== ALL && !counts[current] && CATEGORY_ORDER.includes(current)) counts[current] = 0;
    const cats = Object.keys(counts).sort((a, b) => rank(a) - rank(b));
    if (!cats.includes(current)) current = ALL;

    filterBar.replaceChildren(...[ALL, ...cats].map(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'news-filter';
      btn.dataset.cat = cat;
      btn.setAttribute('aria-pressed', String(cat === current));
      btn.innerHTML = `${esc(cat)}<span class="news-filter-count">${cat === ALL ? items.length : counts[cat]}</span>`;
      btn.addEventListener('click', () => setFilter(cat));
      return btn;
    }));
    filterBar.hidden = cats.length < 2 && current === ALL;
    applyFilter();
  }

  function rank(cat) {
    const i = CATEGORY_ORDER.indexOf(cat);
    return i < 0 ? 99 : i;
  }

  function setFilter(cat) {
    current = cat;
    filterBar.querySelectorAll('.news-filter').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat));
    });
    applyFilter();
    const url = new URL(location.href);
    if (cat === ALL) url.searchParams.delete('cat');
    else url.searchParams.set('cat', cat);
    url.hash = '';
    history.replaceState(null, '', url);
  }

  function applyFilter() {
    let shown = 0;
    list.querySelectorAll('[data-cat]').forEach(el => {
      el.hidden = current !== ALL && el.dataset.cat !== current;
      if (!el.hidden) shown++;
    });
    let note = list.querySelector('.news-empty--filter');
    if (!shown && current !== ALL) {
      if (!note) {
        note = document.createElement('p');
        note.className = 'resident-panel news-empty news-empty--filter';
        list.append(note);
      }
      note.textContent = `目前還沒有公開的${current}。`;
    } else if (note) {
      note.remove();
    }
  }

  // 內容是非同步載入的，網址上的 #錨點 在頁面剛開時還找不到目標，畫完再捲過去
  function jumpToHash() {
    if (!location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target || !list.contains(target)) return;
    if (target.hidden) setFilter(ALL);
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }

  /* ---------- 卡片 ---------- */

  function newsCard(n, inspectionIds) {
    const card = document.createElement('article');
    card.className = 'resident-panel resident-announcement news-item';
    if (n['編號']) card.id = n['編號'];
    const meta = [n['地點'], n['鄰別']].filter(Boolean).map(esc).join('　');
    card.innerHTML = `
      <header>
        <div class="news-tags">
          <p class="resident-tag resident-tag--gold">${esc(n['欄目'] || '里政公告')}</p>
          ${n['置頂'] ? '<span class="news-pin">置頂</span>' : ''}
        </div>
        <h2>${esc(n['標題'])}</h2>
        <p class="resident-news-date">${dateHtml(n['日期'])}${meta ? `<span class="news-place">${meta}</span>` : ''}</p>
      </header>
      ${paragraphs(n['內文'])}`;
    appendPhotos(card, n['公開照片'], '相關照片');
    const related = n['相關會勘'];
    if (related && inspectionIds.has(related)) {
      card.insertAdjacentHTML('beforeend',
        `<p><a class="resident-more" href="#${encodeURIComponent(related)}">看這件會勘的進度 →</a></p>`);
    }
    return card;
  }

  function inspectionCard(i) {
    const card = document.createElement('article');
    card.className = 'resident-panel resident-announcement news-item news-inspection';
    card.id = i['會勘編號'];
    const status = i['目前狀態'];
    const facts = [
      ['地點', i['地點']],
      ['鄰別', i['鄰別']],
      ['權責單位', i['權責單位']],
      ['相關陳情', i['相關陳情']],
    ].filter(([, v]) => v);
    card.innerHTML = `
      <header>
        <div class="news-tags">
          <p class="resident-tag resident-tag--gold">會勘進度</p>
          ${status ? `<span class="news-stage news-stage--${stageClass(status)}">${esc(status)}</span>` : ''}
        </div>
        <h2>${esc(i['標題'])}</h2>
        <p class="resident-news-date">最後更新　${dateHtml(i['最後更新'])}</p>
      </header>
      ${facts.length ? `<dl class="news-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${paragraphs(i['摘要'])}`;

    const timeline = document.createElement('ol');
    timeline.className = 'news-timeline';
    timeline.setAttribute('aria-label', '會勘進度紀錄（新到舊）');
    [...(i.logs || [])].reverse().forEach(log => {
      const li = document.createElement('li');
      li.innerHTML = `
        <p class="news-timeline-head">${dateHtml(log['日期'])}<strong>${esc(log['階段'])}</strong></p>
        ${paragraphs(log['說明'])}`;
      appendPhotos(li, log['公開照片'], '現場照片');
      timeline.append(li);
    });
    card.append(timeline);
    return card;
  }

  function stageClass(stage) {
    if (stage === '已完成') return 'done';
    if (stage.startsWith('暫緩')) return 'paused';
    return 'active';
  }

  function appendPhotos(parent, photos, caption) {
    if (typeof renderCasePhotos !== 'function') return;
    const el = renderCasePhotos(photos, caption);
    if (el) parent.append(el);
  }

  /* ---------- 文字 ---------- */

  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // 空一行＝分段；段內換行保留
  function paragraphs(text) {
    return String(text || '').trim().split(/\n\s*\n/).filter(Boolean)
      .map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br />')}</p>`).join('');
  }

  function dateHtml(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    return `<time datetime="${iso}">${m[1]} 年 ${Number(m[2])} 月 ${Number(m[3])} 日</time>`;
  }
})();
