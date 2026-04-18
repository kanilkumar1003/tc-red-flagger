/* ============================================================
   T&C Red Flagger — Content Script
   Detects T&C pages, extracts text, displays floating analysis panel
   ============================================================ */

(function () {
  'use strict';

  // Prevent double-injection
  if (window.__tcRedFlaggerLoaded) return;
  window.__tcRedFlaggerLoaded = true;

  /* ----------------------------------------------------------
     CONSTANTS
     ---------------------------------------------------------- */

  const TC_KEYWORDS = [
    'terms of service', 'terms and conditions', 'terms & conditions',
    'privacy policy', 'privacy notice', 'cookie policy',
    'end user license agreement', 'eula', 'user agreement',
    'acceptable use policy', 'data processing agreement',
    'terms of use', 'legal notice', 'legal terms',
    'subscriber agreement', 'service agreement',
    'refund policy', 'cancellation policy'
  ];

  const URL_KEYWORDS = [
    '/terms', '/tos', '/privacy', '/legal', '/eula',
    '/policy', '/conditions', '/agreement', '/gdpr',
    '/cookie-policy', '/data-policy', '/acceptable-use'
  ];

  const SEVERITY_CONFIG = {
    critical: { emoji: '🔴', label: 'Critical', color: '#ff4d4f' },
    warning: { emoji: '🟡', label: 'Warning', color: '#faad14' },
    info: { emoji: '🔵', label: 'Info', color: '#1890ff' }
  };

  const CATEGORY_LABELS = {
    'data-privacy': '🔒 Data & Privacy',
    'financial': '💰 Financial',
    'rights': '📝 Rights & IP',
    'liability': '⚖️ Liability',
    'legal-process': '🏛️ Legal Process',
    'account': '👤 Account',
    'other': '📋 Other'
  };

  /* ----------------------------------------------------------
     T&C PAGE DETECTION
     ---------------------------------------------------------- */

  function detectTCPage() {
    // Check URL path
    const urlPath = window.location.pathname.toLowerCase();
    const urlMatch = URL_KEYWORDS.some(kw => urlPath.includes(kw));

    // Check page title
    const title = (document.title || '').toLowerCase();
    const titleMatch = TC_KEYWORDS.some(kw => title.includes(kw));

    // Check headings (h1-h3)
    const headings = document.querySelectorAll('h1, h2, h3');
    let headingMatch = false;
    headings.forEach(h => {
      const text = (h.textContent || '').toLowerCase();
      if (TC_KEYWORDS.some(kw => text.includes(kw))) {
        headingMatch = true;
      }
    });

    // Check meta tags
    const metaDesc = document.querySelector('meta[name="description"]');
    const metaMatch = metaDesc && TC_KEYWORDS.some(kw =>
      (metaDesc.content || '').toLowerCase().includes(kw)
    );

    // Score the detection
    let score = 0;
    if (urlMatch) score += 3;
    if (titleMatch) score += 3;
    if (headingMatch) score += 2;
    if (metaMatch) score += 1;

    // Also check if there's a significant amount of text (legal docs are long)
    const bodyText = document.body?.innerText || '';
    if (bodyText.length > 3000) score += 1;

    return score >= 3;
  }

  /**
   * Extract the main legal text from the page
   */
  function extractLegalText() {
    // Try to find the main content area
    const selectors = [
      'article', 'main', '[role="main"]',
      '.terms', '.policy', '.legal', '.content', '.entry-content',
      '#terms', '#policy', '#legal', '#content', '#main-content'
    ];

    let contentEl = null;
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.innerText.length > 1000) {
        contentEl = el;
        break;
      }
    }

    // Fallback to body
    if (!contentEl) {
      contentEl = document.body;
    }

    return contentEl.innerText;
  }

  /* ----------------------------------------------------------
     FLOATING BADGE (Scan Trigger)
     ---------------------------------------------------------- */

  function createBadge() {
    // Remove any existing badge
    const existing = document.getElementById('tc-flagger-badge');
    if (existing) existing.remove();

    const badge = document.createElement('div');
    badge.id = 'tc-flagger-badge';
    badge.innerHTML = `
      <div class="tc-flagger-badge-inner">
        <span class="tc-flagger-badge-icon">🛡️</span>
        <span class="tc-flagger-badge-text">Scan T&C</span>
      </div>
    `;
    badge.addEventListener('click', startScan);

    document.body.appendChild(badge);

    // Animate in after a small delay
    requestAnimationFrame(() => {
      setTimeout(() => badge.classList.add('tc-flagger-badge-visible'), 100);
    });
  }

  /* ----------------------------------------------------------
     SCANNING & RESULTS PANEL
     ---------------------------------------------------------- */

  let panelElement = null;

  function startScan() {
    // Remove badge
    const badge = document.getElementById('tc-flagger-badge');
    if (badge) badge.classList.remove('tc-flagger-badge-visible');
    setTimeout(() => badge?.remove(), 300);

    // Show panel with loading state
    showPanel('loading');

    // Extract text and send to background
    const text = extractLegalText();

    chrome.runtime.sendMessage(
      { type: 'ANALYZE_TC', text },
      (response) => {
        if (chrome.runtime.lastError) {
          showPanel('error', { message: 'Extension error: ' + chrome.runtime.lastError.message });
          return;
        }

        if (response.error) {
          showPanel('error', {
            message: response.message,
            isNoKey: response.error === 'no_api_key'
          });
          return;
        }

        if (response.success) {
          showPanel('results', response.analysis);
        }
      }
    );
  }

  /**
   * Show the floating panel
   */
  function showPanel(state, data) {
    // Remove existing panel
    if (panelElement) {
      panelElement.remove();
      panelElement = null;
    }

    panelElement = document.createElement('div');
    panelElement.id = 'tc-flagger-panel';

    let contentHTML = '';

    if (state === 'loading') {
      contentHTML = buildLoadingHTML();
    } else if (state === 'error') {
      contentHTML = buildErrorHTML(data);
    } else if (state === 'results') {
      contentHTML = buildResultsHTML(data);
    }

    panelElement.innerHTML = `
      <div class="tc-flagger-panel-inner">
        <div class="tc-flagger-panel-header">
          <div class="tc-flagger-panel-title">
            <span class="tc-flagger-panel-logo">🛡️</span>
            <span>T&C Red Flagger</span>
          </div>
          <button class="tc-flagger-panel-close" id="tc-flagger-close" aria-label="Close panel">✕</button>
        </div>
        <div class="tc-flagger-panel-body">
          ${contentHTML}
        </div>
        <div class="tc-flagger-panel-footer">
          <div class="tc-flagger-disclaimer">
            ⚠️ <strong>Disclaimer:</strong> This is an AI-powered analysis tool, <strong>NOT legal advice</strong>. 
            AI can make mistakes. Always consult a qualified attorney for legal matters.
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(panelElement);

    // Bind close button
    document.getElementById('tc-flagger-close').addEventListener('click', closePanel);

    // Bind retry button if present
    const retryBtn = document.getElementById('tc-flagger-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        closePanel();
        setTimeout(startScan, 500);
      });
    }

    // Animate in
    requestAnimationFrame(() => {
      setTimeout(() => panelElement.classList.add('tc-flagger-panel-visible'), 50);
    });

    // Bind card click handlers for in-page highlighting
    if (state === 'results' && data?.flags) {
      bindCardClickHandlers(data.flags);
    }
  }

  function closePanel() {
    if (panelElement) {
      panelElement.classList.remove('tc-flagger-panel-visible');
      setTimeout(() => {
        panelElement?.remove();
        panelElement = null;
        // Remove any in-page highlights
        clearHighlights();
      }, 400);
    }
  }

  /* ----------------------------------------------------------
     PANEL CONTENT BUILDERS
     ---------------------------------------------------------- */

  function buildLoadingHTML() {
    return `
      <div class="tc-flagger-loading">
        <div class="tc-flagger-spinner"></div>
        <p class="tc-flagger-loading-title">Analyzing legal document...</p>
        <p class="tc-flagger-loading-sub">Gemini Flash is scanning for red flags</p>
      </div>
    `;
  }

  function buildErrorHTML(data) {
    const icon = data.isNoKey ? '🔑' : '❌';
    return `
      <div class="tc-flagger-error">
        <div class="tc-flagger-error-icon">${icon}</div>
        <p class="tc-flagger-error-msg">${escapeHTML(data.message)}</p>
        ${data.isNoKey ? '<p class="tc-flagger-error-hint">Click the extension icon in your toolbar to set up your API key.</p>' : ''}
        <button class="tc-flagger-retry-btn" id="tc-flagger-retry">Try Again</button>
      </div>
    `;
  }

  function buildResultsHTML(analysis) {
    const { flags = [], summary = '', riskScore = 0 } = analysis;

    // Count by severity
    const counts = { critical: 0, warning: 0, info: 0 };
    flags.forEach(f => { if (counts[f.severity] !== undefined) counts[f.severity]++; });

    // Risk score color
    let riskColor = '#52c41a'; // green
    if (riskScore >= 7) riskColor = '#ff4d4f'; // red
    else if (riskScore >= 4) riskColor = '#faad14'; // amber

    let html = `
      <!-- Risk Score -->
      <div class="tc-flagger-risk-score">
        <div class="tc-flagger-risk-gauge" style="--risk-color: ${riskColor}; --risk-pct: ${riskScore * 10}%">
          <div class="tc-flagger-risk-number" style="color: ${riskColor}">${riskScore}</div>
          <div class="tc-flagger-risk-label">Risk Score</div>
        </div>
        <div class="tc-flagger-risk-bar">
          <div class="tc-flagger-risk-fill" style="width: ${riskScore * 10}%; background: ${riskColor}"></div>
        </div>
      </div>

      <!-- Summary -->
      <div class="tc-flagger-summary">
        <p>${escapeHTML(summary)}</p>
      </div>

      <!-- Severity Counts -->
      <div class="tc-flagger-counts">
        <div class="tc-flagger-count tc-flagger-count-critical">
          <span class="tc-flagger-count-num">${counts.critical}</span>
          <span class="tc-flagger-count-label">Critical</span>
        </div>
        <div class="tc-flagger-count tc-flagger-count-warning">
          <span class="tc-flagger-count-num">${counts.warning}</span>
          <span class="tc-flagger-count-label">Warning</span>
        </div>
        <div class="tc-flagger-count tc-flagger-count-info">
          <span class="tc-flagger-count-num">${counts.info}</span>
          <span class="tc-flagger-count-label">Info</span>
        </div>
      </div>
    `;

    if (flags.length === 0) {
      html += `
        <div class="tc-flagger-no-flags">
          <div class="tc-flagger-no-flags-icon">✅</div>
          <p>No major red flags detected!</p>
          <p class="tc-flagger-no-flags-sub">This document appears to use fairly standard terms.</p>
        </div>
      `;
    } else {
      // Sort: critical first, then warning, then info
      const order = { critical: 0, warning: 1, info: 2 };
      const sorted = [...flags].sort((a, b) => (order[a.severity] || 3) - (order[b.severity] || 3));

      html += '<div class="tc-flagger-flags">';
      sorted.forEach((flag, i) => {
        const sev = SEVERITY_CONFIG[flag.severity] || SEVERITY_CONFIG.info;
        const cat = CATEGORY_LABELS[flag.category] || CATEGORY_LABELS.other;

        html += `
          <div class="tc-flagger-card tc-flagger-card-${flag.severity}" data-flag-index="${i}">
            <div class="tc-flagger-card-header">
              <span class="tc-flagger-severity-badge" style="background: ${sev.color}20; color: ${sev.color}; border: 1px solid ${sev.color}40">
                ${sev.emoji} ${sev.label}
              </span>
              <span class="tc-flagger-category-badge">${cat}</span>
            </div>
            <blockquote class="tc-flagger-card-quote">"${escapeHTML(truncateText(flag.originalText, 200))}"</blockquote>
            <p class="tc-flagger-card-explanation">${escapeHTML(flag.explanation)}</p>
            <button class="tc-flagger-locate-btn" data-flag-index="${i}" title="Find in page">
              📍 Locate in document
            </button>
          </div>
        `;
      });
      html += '</div>';
    }

    return html;
  }

  /* ----------------------------------------------------------
     IN-PAGE HIGHLIGHTING
     ---------------------------------------------------------- */

  function bindCardClickHandlers(flags) {
    document.querySelectorAll('.tc-flagger-locate-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.flagIndex);
        const flag = flags[idx];
        if (flag) highlightInPage(flag.originalText, flag.severity);
      });
    });
  }

  function highlightInPage(text, severity) {
    clearHighlights();

    const searchText = text.substring(0, 150); // Use first 150 chars for matching
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          // Skip our own panel
          if (node.parentElement?.closest('#tc-flagger-panel')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const normalizedSearch = searchText.toLowerCase().replace(/\s+/g, ' ').trim();
    let found = false;

    // Collect all text nodes and their positions
    let allText = '';
    const textNodes = [];
    while (walker.nextNode()) {
      textNodes.push({
        node: walker.currentNode,
        start: allText.length,
        text: walker.currentNode.textContent
      });
      allText += walker.currentNode.textContent;
    }

    const normalizedAll = allText.toLowerCase().replace(/\s+/g, ' ');
    const matchIndex = normalizedAll.indexOf(normalizedSearch);

    if (matchIndex !== -1) {
      // Find which text node(s) contain the match
      // Simple approach: find the first text node that contains a significant portion
      for (const tn of textNodes) {
        const nodeNormalized = tn.text.toLowerCase().replace(/\s+/g, ' ');
        const words = normalizedSearch.split(' ').filter(w => w.length > 3);
        const matchedWords = words.filter(w => nodeNormalized.includes(w));

        if (matchedWords.length >= Math.min(3, words.length * 0.5)) {
          const parent = tn.node.parentElement;
          if (parent && !parent.closest('#tc-flagger-panel')) {
            parent.classList.add('tc-flagger-highlight', `tc-flagger-highlight-${severity}`);
            parent.scrollIntoView({ behavior: 'smooth', block: 'center' });
            found = true;
            break;
          }
        }
      }
    }

    if (!found) {
      // Fallback: try simple text search on elements
      const allElements = document.querySelectorAll('p, li, span, div, td, section');
      const firstWords = normalizedSearch.split(' ').slice(0, 8).join(' ');

      for (const el of allElements) {
        if (el.closest('#tc-flagger-panel')) continue;
        const elText = el.textContent.toLowerCase().replace(/\s+/g, ' ');
        if (elText.includes(firstWords)) {
          el.classList.add('tc-flagger-highlight', `tc-flagger-highlight-${severity}`);
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
        }
      }
    }
  }

  function clearHighlights() {
    document.querySelectorAll('.tc-flagger-highlight').forEach(el => {
      el.classList.remove(
        'tc-flagger-highlight',
        'tc-flagger-highlight-critical',
        'tc-flagger-highlight-warning',
        'tc-flagger-highlight-info'
      );
    });
  }

  /* ----------------------------------------------------------
     UTILITIES
     ---------------------------------------------------------- */

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function truncateText(text, maxLen) {
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen) + '…';
  }

  /* ----------------------------------------------------------
     INITIALIZATION
     ---------------------------------------------------------- */

  function init() {
    // Check if extension is enabled
    chrome.runtime.sendMessage({ type: 'CHECK_STATUS' }, (response) => {
      if (chrome.runtime.lastError) return;
      if (!response || !response.enabled) return;

      // Detect if this is a T&C page
      if (detectTCPage()) {
        createBadge();
      }
    });
  }

  // Listen for force-scan from popup
  window.addEventListener('tc-flagger-force-scan', () => {
    startScan();
  });

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // Small delay to let the page settle
    setTimeout(init, 800);
  }
})();
