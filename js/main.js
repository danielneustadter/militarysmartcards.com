/* MilitarySmartCards.com: progressive enhancements only. Every page works without this file. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* Theme toggle: remembers an explicit choice, otherwise follows the OS. */
  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return systemPrefersDark() ? 'dark' : 'light';
  }
  function updateThemeButton(btn) {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.setAttribute('title', 'Switch to ' + next + ' theme');
  }
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.hidden = false;
    updateThemeButton(themeBtn);
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
      updateThemeButton(themeBtn);
    });
  }

  /* Sidebar: open on wide screens, collapsed on narrow ones. */
  var sidebar = document.querySelector('.sidebar-details');
  if (sidebar && window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
    sidebar.removeAttribute('open');
  }

  /* Copy buttons on code blocks. */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand('copy')) resolve(); else reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }
  var blocks = document.querySelectorAll('pre > code');
  Array.prototype.forEach.call(blocks, function (code) {
    var pre = code.parentNode;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    btn.addEventListener('click', function () {
      copyText(code.innerText.replace(/\s+$/, '')).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1800);
      }, function () {
        btn.textContent = 'Press Ctrl+C';
      });
    });
    pre.classList.add('has-copy');
    pre.appendChild(btn);
  });

  /* Expand or collapse all troubleshooting steps. */
  var foldTools = document.querySelectorAll('[data-fold-tools]');
  Array.prototype.forEach.call(foldTools, function (box) {
    box.hidden = false;
    box.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-fold]');
      if (!btn) return;
      var open = btn.getAttribute('data-fold') === 'open';
      Array.prototype.forEach.call(document.querySelectorAll('details.fold'), function (d) {
        d.open = open;
      });
    });
  });

  /* Open a <details> when the URL hash points at it or inside it. */
  function openFromHash() {
    if (!location.hash) return;
    var target;
    try { target = document.querySelector(decodeURIComponent(location.hash)); } catch (e) { return; }
    if (!target) return;
    var d = target.closest('details');
    while (d) {
      d.open = true;
      d = d.parentElement ? d.parentElement.closest('details') : null;
    }
    if (target.tagName === 'DETAILS') target.open = true;
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  /* Home page: highlight the guide for the visitor's operating system. */
  var osGrid = document.querySelector('[data-os-grid]');
  if (osGrid) {
    var ua = navigator.userAgent || '';
    var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    var os = null;
    if (/CrOS/.test(ua) || /Chrome OS|ChromeOS/i.test(plat)) os = 'chromeos';
    else if (/Android|iPhone|iPad|iPod/i.test(ua)) os = 'mobile';
    else if (/Mac/i.test(plat) && navigator.maxTouchPoints > 1) os = 'mobile';
    else if (/Win/i.test(plat) || /Windows/i.test(ua)) os = 'windows';
    else if (/Mac/i.test(plat) || /Macintosh/i.test(ua)) os = 'mac';
    else if (/Linux|X11/i.test(plat) || /Linux|X11/i.test(ua)) os = 'linux';

    var names = { windows: 'Windows', mac: 'macOS', linux: 'Linux', chromeos: 'ChromeOS', mobile: 'a phone or tablet' };
    var key = os === 'chromeos' ? 'mobile' : os;
    var card = key ? osGrid.querySelector('[data-os="' + key + '"]') : null;
    var hint = document.getElementById('os-hint');
    if (card) {
      card.classList.add('is-detected');
      var badge = document.createElement('span');
      badge.className = 'detected-badge';
      badge.textContent = 'Your device';
      card.appendChild(badge);
      if (hint) {
        hint.textContent = '';
        hint.appendChild(document.createTextNode('It looks like you are on ' + names[os] + '. '));
        var link = document.createElement('a');
        link.href = card.getAttribute('href');
        link.textContent = 'Open the ' + card.querySelector('h3').textContent + ' guide';
        hint.appendChild(link);
        hint.appendChild(document.createTextNode('.'));
      }
    }
  }

  /* Site search: small JSON index, loaded on first use. */
  var searchBtn = document.getElementById('search-open');
  var dialog = document.getElementById('search-dialog');
  if (!searchBtn || !dialog || typeof dialog.showModal !== 'function') return;

  searchBtn.hidden = false;
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var closeBtn = document.getElementById('search-close');
  var index = null;
  var loading = null;

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch('/search-index.json', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        index = data.map(function (d) {
          return {
            u: d.u, t: d.t, s: d.s || '', x: d.x || '',
            lt: d.t.toLowerCase(), ls: (d.s || '').toLowerCase(), lx: (d.x || '').toLowerCase()
          };
        });
        return index;
      });
    loading.catch(function () { loading = null; });
    return loading;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function countOf(hay, term) {
    var n = 0, i = hay.indexOf(term);
    while (i !== -1 && n < 10) { n++; i = hay.indexOf(term, i + term.length); }
    return n;
  }

  function snippet(doc, terms) {
    var text = doc.x;
    var pos = -1;
    for (var i = 0; i < terms.length && pos === -1; i++) pos = doc.lx.indexOf(terms[i]);
    var start = Math.max(0, pos - 60);
    var out = (start > 0 ? '... ' : '') + text.substr(start, 180) + (start + 180 < text.length ? ' ...' : '');
    var safe = escapeHtml(out);
    var re = new RegExp('(' + terms.map(function (t) { return escapeRegExp(escapeHtml(t)); }).join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 1 || /\d/.test(t); });
    if (!terms.length) return { terms: terms, hits: [] };
    var hits = [];
    index.forEach(function (doc) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        var inT = doc.lt.indexOf(t) !== -1, inS = doc.ls.indexOf(t) !== -1, nx = countOf(doc.lx, t);
        if (!inT && !inS && !nx) return;
        score += (inT ? 6 : 0) + (inS ? 8 : 0) + Math.min(nx, 5);
      }
      hits.push({ doc: doc, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return { terms: terms, hits: hits.slice(0, 12) };
  }

  function render(q) {
    if (!index) return;
    results.innerHTML = '';
    var trimmed = q.trim();
    if (!trimmed) {
      status.textContent = 'Type to search every guide. Try "firefox", "PIN", or "InstallRoot".';
      return;
    }
    var r = search(trimmed);
    if (!r.hits.length) {
      status.textContent = 'No results for "' + trimmed + '". Try a shorter or different word.';
      return;
    }
    status.textContent = r.hits.length + (r.hits.length === 1 ? ' result' : ' results');
    var html = r.hits.map(function (h) {
      var d = h.doc;
      return '<li><a href="' + escapeHtml(d.u) + '"><span class="r-title">' + escapeHtml(d.t) + '</span>' +
        (d.s ? ' <span class="r-sec">&rsaquo; ' + escapeHtml(d.s) + '</span>' : '') +
        '<span class="r-snip">' + snippet(d, r.terms) + '</span></a></li>';
    }).join('');
    results.innerHTML = html;
  }

  var timer = null;
  function openSearch() {
    dialog.showModal();
    input.focus();
    input.select();
    status.textContent = 'Loading search index...';
    loadIndex().then(function () { render(input.value); }, function () {
      status.textContent = 'Search is unavailable right now. Use the navigation instead.';
    });
  }

  searchBtn.addEventListener('click', openSearch);
  closeBtn.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (ev) {
    if (ev.target === dialog) dialog.close();
  });
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      loadIndex().then(function () { render(input.value); }, function () { /* status already set */ });
    }, 80);
  });
  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown') {
      var first = results.querySelector('a');
      if (first) { ev.preventDefault(); first.focus(); }
    } else if (ev.key === 'Enter') {
      var top = results.querySelector('a');
      if (top) { ev.preventDefault(); top.click(); dialog.close(); }
    }
  });
  results.addEventListener('keydown', function (ev) {
    var links = Array.prototype.slice.call(results.querySelectorAll('a'));
    var i = links.indexOf(document.activeElement);
    if (i === -1) return;
    if (ev.key === 'ArrowDown' && i < links.length - 1) { ev.preventDefault(); links[i + 1].focus(); }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); if (i === 0) input.focus(); else links[i - 1].focus(); }
  });
  results.addEventListener('click', function (ev) {
    if (ev.target.closest('a')) dialog.close();
  });
  document.addEventListener('keydown', function (ev) {
    var tag = (ev.target && ev.target.tagName) || '';
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (ev.target && ev.target.isContentEditable);
    if (dialog.open) return;
    if ((ev.key === '/' && !typing) || ((ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K'))) {
      ev.preventDefault();
      openSearch();
    }
  });
})();
