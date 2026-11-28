'use strict';

const STORAGE_KEY = 'fx-rates-v1';
const DEFAULT_JPY = 1000;
const DECS = { JPY: 0, HKD: 2, CAD: 2 };
const IDS = { JPY: 'jpy', HKD: 'hkd', CAD: 'cad' };
const APIS = [
  {
    url: 'https://open.er-api.com/v6/latest/JPY',
    parse: function (data) {
      if (!data || data.result !== 'success' || !data.rates) return null;
      return pickRates(data.rates.HKD, data.rates.CAD);
    }
  },
  {
    url: 'https://api.frankfurter.app/latest?from=JPY&to=HKD,CAD',
    parse: function (data) {
      if (!data || !data.rates) return null;
      return pickRates(data.rates.HKD, data.rates.CAD);
    }
  },
  {
    url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/jpy.json',
    parse: function (data) {
      const block = data && (data.jpy || data.JPY);
      if (!block) return null;
      return pickRates(block.hkd || block.HKD, block.cad || block.CAD);
    }
  }
];

function pickRates(hkd, cad) {
  const HKD = Number(hkd);
  const CAD = Number(cad);
  if (!(HKD > 0) || !(CAD > 0) || !Number.isFinite(HKD) || !Number.isFinite(CAD)) return null;
  return { HKD: HKD, CAD: CAD };
}

function parseAmount(str) {
  if (str == null) return NaN;
  var s = String(str).trim().replace(/[，,\s]/g, '');
  s = s.replace(/[０-９．]/g, function (ch) {
    return ch === '．' ? '.' : String.fromCharCode(ch.charCodeAt(0) - 0xFF10 + 0x30);
  });
  if (s === '' || s === '.' || s === '-' || s === '-.') return NaN;
  var n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

function formatAmount(n, currency) {
  if (!Number.isFinite(n)) return '';
  var dec = DECS[currency];
  var rounded = dec === 0 ? Math.round(n) : Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec);
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

function convert(amount, from, rates) {
  if (!rates || !Number.isFinite(amount) || !Number.isFinite(rates.HKD) || !Number.isFinite(rates.CAD)) return null;
  var jpy = from === 'JPY' ? amount : amount / rates[from];
  if (!Number.isFinite(jpy)) return null;
  return { JPY: jpy, HKD: jpy * rates.HKD, CAD: jpy * rates.CAD };
}

function formatTokyo(ms) {
  var d = new Date(ms);
  if (isNaN(d.getTime())) return '';
  var parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(d);
  var map = {};
  parts.forEach(function (p) { map[p.type] = p.value; });
  return map.month + '月' + map.day + '日 ' + map.hour + ':' + map.minute;
}

function loadCache() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    var data = JSON.parse(raw);
    var rates = pickRates(data && data.rates && data.rates.HKD, data && data.rates && data.rates.CAD);
    var fetchedAt = Number(data && data.fetchedAt);
    if (!rates || !fetchedAt) return null;
    return { rates: rates, fetchedAt: fetchedAt, source: data.source || '' };
  } catch (err) {
    return null;
  }
}

function saveCache(entry) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    rates: entry.rates,
    fetchedAt: entry.fetchedAt,
    source: entry.source || ''
  }));
}

function fetchWithTimeout(url, ms) {
  var ctrl = new AbortController();
  var t = setTimeout(function () { ctrl.abort(); }, ms);
  return fetch(url, { signal: ctrl.signal, cache: 'no-store' }).finally(function () {
    clearTimeout(t);
  });
}

async function fetchRates() {
  var lastErr = null;
  for (var i = 0; i < APIS.length; i++) {
    var api = APIS[i];
    try {
      var res = await fetchWithTimeout(api.url, 8000);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var rates = api.parse(await res.json());
      if (!rates) throw new Error('bad payload');
      return { rates: rates, fetchedAt: Date.now(), source: api.url };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('fetch failed');
}

var FX = {
  STORAGE_KEY: STORAGE_KEY,
  DEFAULT_JPY: DEFAULT_JPY,
  parseAmount: parseAmount,
  formatAmount: formatAmount,
  convert: convert,
  pickRates: pickRates,
  formatTokyo: formatTokyo,
  loadCache: loadCache,
  saveCache: saveCache,
  fetchRates: fetchRates
};

if (typeof window !== 'undefined') window.FX = FX;
if (typeof module !== 'undefined' && module.exports) module.exports = FX;

function boot() {
  var inputs = {
    JPY: document.getElementById('jpy'),
    HKD: document.getElementById('hkd'),
    CAD: document.getElementById('cad')
  };
  var statusEl = document.getElementById('status');
  var refreshBtn = document.getElementById('refresh');
  var refEl = document.getElementById('ref');
  var rates = null;
  var sourceCur = 'JPY';
  var fetching = false;

  function currentAmount() {
    return parseAmount(inputs[sourceCur].value);
  }

  function paintStatus(kind, fetchedAt) {
    if (kind === 'none') {
      statusEl.textContent = '未有匯率。請連網之後撳「更新」。';
      return;
    }
    if (kind === 'loading') {
      statusEl.textContent = rates ? '匯率更新：' + formatTokyo(fetchedAt) + ' · 更新緊…' : '更新緊匯率…';
      return;
    }
    var stamp = '匯率更新：' + formatTokyo(fetchedAt);
    if (kind === 'ok') statusEl.textContent = stamp;
    else if (kind === 'offline') statusEl.textContent = stamp + '（離線）';
    else statusEl.textContent = stamp + '（未能更新）';
  }

  function paintRef() {
    if (!rates) {
      refEl.hidden = true;
      refEl.textContent = '';
      return;
    }
    var row = convert(DEFAULT_JPY, 'JPY', rates);
    refEl.hidden = false;
    refEl.textContent = '¥' + formatAmount(DEFAULT_JPY, 'JPY') +
      ' ≈ HK$' + formatAmount(row.HKD, 'HKD') +
      ' ≈ C$' + formatAmount(row.CAD, 'CAD');
  }

  function render(except) {
    paintRef();
    if (!rates) {
      ['JPY', 'HKD', 'CAD'].forEach(function (cur) {
        if (cur !== except && cur !== 'JPY') inputs[cur].value = '';
      });
      if (except !== 'JPY' && !inputs.JPY.value) inputs.JPY.value = formatAmount(DEFAULT_JPY, 'JPY');
      return;
    }
    var amount = currentAmount();
    if (!Number.isFinite(amount)) {
      ['JPY', 'HKD', 'CAD'].forEach(function (cur) {
        if (cur !== except) inputs[cur].value = '';
      });
      return;
    }
    var row = convert(amount, sourceCur, rates);
    ['JPY', 'HKD', 'CAD'].forEach(function (cur) {
      if (cur !== except) inputs[cur].value = formatAmount(row[cur], cur);
    });
  }

  function onEdit(cur) {
    sourceCur = cur;
    render(cur);
  }

  ['JPY', 'HKD', 'CAD'].forEach(function (cur) {
    var el = inputs[cur];
    el.addEventListener('input', function () { onEdit(cur); });
    el.addEventListener('focus', function () {
      var node = el;
      requestAnimationFrame(function () { node.select(); });
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        el.blur();
      }
    });
    el.addEventListener('blur', function () {
      if (!rates) return;
      var amount = parseAmount(el.value);
      if (!Number.isFinite(amount)) return;
      sourceCur = cur;
      el.value = formatAmount(amount, cur);
      render(cur);
    });
  });

  async function refresh(userInitiated) {
    if (fetching) return;
    fetching = true;
    refreshBtn.disabled = true;
    paintStatus('loading', rates && loadCache() ? loadCache().fetchedAt : undefined);
    try {
      var entry = await fetchRates();
      rates = entry.rates;
      saveCache(entry);
      if (!Number.isFinite(currentAmount())) {
        sourceCur = 'JPY';
        inputs.JPY.value = formatAmount(DEFAULT_JPY, 'JPY');
      }
      render(sourceCur);
      paintStatus('ok', entry.fetchedAt);
    } catch (err) {
      if (rates) paintStatus(navigator.onLine ? 'fail' : 'offline', (loadCache() || {}).fetchedAt);
      else paintStatus('none');
      if (userInitiated && !rates) {
        /* status already explains what to do */
      }
    } finally {
      fetching = false;
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener('click', function () { refresh(true); });

  inputs.JPY.value = formatAmount(DEFAULT_JPY, 'JPY');
  inputs.HKD.value = '';
  inputs.CAD.value = '';

  var cached = loadCache();
  if (cached) {
    rates = cached.rates;
    render('JPY');
    paintStatus(navigator.onLine ? 'ok' : 'offline', cached.fetchedAt);
  } else {
    paintStatus('none');
  }

  if (navigator.onLine) refresh(false);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js');
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}
