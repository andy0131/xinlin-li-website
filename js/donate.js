/* 已停止收受政治獻金。此頁僅透過既有服務查詢收據進度。 */

'use strict';

const DONATION_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwAsXBODoIszfMj_umSpiIOCFZihk2InFYlG--XoXNIUeRtVpN8m_Hqx49Aif0iv5oGEA/exec';

const sForm   = document.getElementById('statusForm');
const sId     = document.getElementById('statusIdInput');
const sCode   = document.getElementById('statusCodeInput');
const sSubmit = document.getElementById('statusSubmit');
const sError  = document.getElementById('statusError');
const sResult = document.getElementById('statusResult');

const STATUS_CLASS = {
  '未對帳':   'case-status-received',
  '已對帳':   'case-status-working',
  '已開收據': 'case-status-forwarded',
  '已交付':   'case-status-done',
  '退還':     'case-status-rejected',
  '繳庫':     'case-status-rejected',
};

sForm.addEventListener('submit', (event) => {
  event.preventDefault();
  runStatusLookup(sId.value, sCode.value);
});

async function runStatusLookup(rawId, rawCode) {
  if (sSubmit.disabled) return;

  const id = rawId.trim().toUpperCase();
  const code = rawCode.trim().toUpperCase();

  sResult.hidden = true;
  sError.hidden = true;

  if (!id || !code) {
    showStatusError('請同時輸入回報編號與查詢碼。');
    return;
  }

  sSubmit.disabled = true;
  sSubmit.textContent = '查詢中…';

  try {
    const url = DONATION_ENDPOINT
      + '?action=status&id=' + encodeURIComponent(id)
      + '&code=' + encodeURIComponent(code);
    const res = await fetch(url, { cache: 'no-store', referrerPolicy: 'no-referrer' });
    const data = await res.json();

    if (!data.ok) {
      showStatusError(data.error || '查詢失敗，請稍後再試。');
      return;
    }
    renderStatus(data.report);
  } catch {
    showStatusError('網路連線出了問題，請稍後再試一次。');
  } finally {
    sSubmit.disabled = false;
    sSubmit.textContent = '查詢';
  }
}

function renderStatus(item) {
  const status = item['狀態'] || '未對帳';
  const statusClass = STATUS_CLASS[status] || 'case-status-received';

  const rows = [
    ['捐款金額', item['金額'] ? item['金額'] + ' 元' : ''],
    ['捐款日期', item['捐款日期']],
    ['收據編號', item['收據編號']],
    ['說明',     item['處理備註']],
  ];

  const head = document.createElement('div');
  head.className = 'case-result-head';

  const idEl = document.createElement('span');
  idEl.className = 'case-result-id';
  idEl.textContent = item['回報編號'];

  const statusEl = document.createElement('span');
  statusEl.className = 'case-status ' + statusClass;
  statusEl.textContent = status;

  head.append(idEl, statusEl);

  const list = document.createElement('dl');
  list.className = 'case-fields';
  rows.forEach(([label, value]) => {
    const field = document.createElement('div');
    field.className = 'case-field';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value || '';   // 空值由 CSS 補上破折號
    field.append(dt, dd);
    list.appendChild(field);
  });

  sResult.replaceChildren(head, list);
  sResult.hidden = false;
}

function showStatusError(message) {
  sError.textContent = message;
  sError.hidden = false;
}
