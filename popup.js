/* ============================================================
   T&C Red Flagger — Popup Script
   Manages settings, API key, and manual scan trigger
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const toggleEnabled = document.getElementById('toggle-enabled');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleKeyVisibility = document.getElementById('toggle-key-visibility');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const keyStatus = document.getElementById('key-status');
  const manualScanBtn = document.getElementById('manual-scan-btn');
  const statusEl = document.getElementById('popup-status');

  /* ----------------------------------------------------------
     LOAD SAVED SETTINGS
     ---------------------------------------------------------- */

  chrome.storage.local.get(['extensionEnabled', 'geminiApiKey'], (result) => {
    // Extension enabled state (default: true)
    const isEnabled = result.extensionEnabled !== false;
    toggleEnabled.checked = isEnabled;
    updateStatusUI(isEnabled);

    // API key
    if (result.geminiApiKey) {
      apiKeyInput.value = result.geminiApiKey;
      showKeyStatus('✓ API key saved', 'success');
    }
  });

  /* ----------------------------------------------------------
     EXTENSION TOGGLE
     ---------------------------------------------------------- */

  toggleEnabled.addEventListener('change', () => {
    const enabled = toggleEnabled.checked;
    chrome.storage.local.set({ extensionEnabled: enabled });
    updateStatusUI(enabled);
  });

  function updateStatusUI(enabled) {
    if (enabled) {
      statusEl.classList.remove('popup-status-disabled');
      statusEl.querySelector('.popup-status-text').textContent = 'Active';
    } else {
      statusEl.classList.add('popup-status-disabled');
      statusEl.querySelector('.popup-status-text').textContent = 'Disabled';
    }
  }

  /* ----------------------------------------------------------
     API KEY MANAGEMENT
     ---------------------------------------------------------- */

  // Toggle visibility
  let keyVisible = false;
  toggleKeyVisibility.addEventListener('click', () => {
    keyVisible = !keyVisible;
    apiKeyInput.type = keyVisible ? 'text' : 'password';
    toggleKeyVisibility.textContent = keyVisible ? '🙈' : '👁️';
  });

  // Save API key
  saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();

    if (!key) {
      showKeyStatus('✗ Please enter an API key', 'error');
      return;
    }

    // Basic format validation (Gemini keys are typically 39 chars, starting with "AI")
    if (key.length < 10) {
      showKeyStatus('✗ API key seems too short', 'error');
      return;
    }

    chrome.storage.local.set({ geminiApiKey: key }, () => {
      showKeyStatus('✓ API key saved successfully!', 'success');

      // Quick validation — try a lightweight API call
      validateApiKey(key);
    });
  });

  function showKeyStatus(message, type) {
    keyStatus.textContent = message;
    keyStatus.className = 'popup-key-status';
    if (type) keyStatus.classList.add(`popup-key-status-${type}`);
  }

  async function validateApiKey(key) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Say "ok"' }] }],
            generationConfig: { maxOutputTokens: 5 }
          })
        }
      );

      if (response.ok) {
        showKeyStatus('✓ API key verified and working!', 'success');
      } else {
        const err = await response.json().catch(() => ({}));
        showKeyStatus(`⚠ Key saved but validation failed: ${err?.error?.message || 'Unknown error'}`, 'error');
      }
    } catch (e) {
      showKeyStatus('⚠ Key saved. Could not verify (network error).', 'error');
    }
  }

  /* ----------------------------------------------------------
     MANUAL SCAN
     ---------------------------------------------------------- */

  manualScanBtn.addEventListener('click', async () => {
    // Get the current active tab and inject scan trigger
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      return;
    }

    // Send message to content script to start scanning
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Trigger the scan directly
          if (window.__tcRedFlaggerLoaded) {
            // Remove any existing badge and start scan
            const badge = document.getElementById('tc-flagger-badge');
            if (badge) badge.click();
            else {
              // Manually trigger by dispatching a custom event
              window.dispatchEvent(new CustomEvent('tc-flagger-force-scan'));
            }
          }
        }
      });
    } catch (e) {
      console.error('Could not trigger scan:', e);
    }

    // Close popup
    window.close();
  });
});
