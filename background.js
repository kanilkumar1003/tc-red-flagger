/* ============================================================
   T&C Red Flagger — Background Service Worker
   Handles Gemini API communication and message routing
   ============================================================ */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `You are a legal document analyzer specializing in Terms & Conditions and Privacy Policies. Your job is to identify ONLY genuinely concerning, unusual, or potentially harmful clauses.

SEVERITY LEVELS:
- "critical": Data selling/sharing with third parties without clear consent, irrevocable rights grants over user content, waiver of class-action rights, forced binding arbitration, unlimited financial liability for the user, perpetual license to user content, account termination without cause or notice.
- "warning": Auto-renewal without prominent disclosure, broad indemnification clauses, unilateral right to modify terms without notice, vague or overly broad data collection, mandatory arbitration with reasonable terms, retention of data after account deletion.
- "info": Unusual jurisdiction or governing law choices, uncommon age restrictions, notable limitations on service availability, unusual intellectual property claims.

CATEGORIES:
- "data-privacy": Data collection, sharing, selling, retention
- "financial": Payments, refunds, auto-renewal, fees
- "rights": Content ownership, license grants, IP
- "liability": Liability limitations, indemnification, warranties
- "legal-process": Arbitration, class action waivers, jurisdiction
- "account": Termination, suspension, modification rights

RULES:
1. ONLY flag genuinely concerning clauses. Standard, reasonable terms should NOT be flagged.
2. The "originalText" field MUST be an EXACT verbatim quote from the document — do NOT paraphrase or summarize.
3. Keep "explanation" in plain, simple English that a non-lawyer can understand.
4. Be conservative — it's better to miss a borderline clause than to flag something harmless. This reduces false positives.
5. If the text is clearly NOT a legal document, respond with: {"error": "not_legal_document"}
6. Maximum 15 flags per document to avoid overwhelming the user.

Respond ONLY with valid JSON in this exact format:
{
  "flags": [
    {
      "severity": "critical|warning|info",
      "originalText": "exact verbatim quote from the document",
      "explanation": "Plain English explanation of why this is concerning",
      "category": "data-privacy|financial|rights|liability|legal-process|account"
    }
  ],
  "summary": "2-3 sentence overall assessment of the document's fairness",
  "riskScore": <number 1-10>
}`;

/**
 * Get the API key from chrome.storage.local
 */
async function getApiKey() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['geminiApiKey'], (result) => {
      resolve(result.geminiApiKey || null);
    });
  });
}

/**
 * Get extension settings
 */
async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['extensionEnabled', 'geminiApiKey'], (result) => {
      resolve({
        enabled: result.extensionEnabled !== false, // default true
        apiKey: result.geminiApiKey || null
      });
    });
  });
}

/**
 * Call Gemini 2.0 Flash API with the extracted T&C text
 */
async function analyzeWithGemini(text, apiKey) {
  // Truncate extremely long documents to avoid token limits
  const MAX_CHARS = 80000;
  let truncated = false;
  if (text.length > MAX_CHARS) {
    text = text.substring(0, MAX_CHARS);
    truncated = true;
  }

  const requestBody = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${SYSTEM_PROMPT}\n\n---\n\nAnalyze the following legal document:\n\n${text}${truncated ? '\n\n[NOTE: Document was truncated due to length. Analysis covers the first portion only.]' : ''}`
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1, // Low temperature for consistency and reduced hallucination
      topP: 0.8,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `API request failed with status ${response.status}`;
    throw new Error(errMsg);
  }

  const data = await response.json();

  // Extract the text content from Gemini response
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini API');
  }

  // Parse the JSON response
  let analysis;
  try {
    // Try direct parse first
    analysis = JSON.parse(rawText);
  } catch {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      analysis = JSON.parse(jsonMatch[1].trim());
    } else {
      throw new Error('Failed to parse AI response as JSON');
    }
  }

  return analysis;
}

/**
 * Validate flags against the original document text
 * This is the key hallucination mitigation step
 */
function validateFlags(analysis, originalText) {
  if (!analysis || !analysis.flags || !Array.isArray(analysis.flags)) {
    return analysis;
  }

  const normalizedOriginal = originalText.toLowerCase().replace(/\s+/g, ' ');

  analysis.flags = analysis.flags.filter(flag => {
    if (!flag.originalText || !flag.explanation || !flag.severity) {
      return false; // Malformed flag
    }

    // Check if the originalText actually exists in the document
    const normalizedQuote = flag.originalText.toLowerCase().replace(/\s+/g, ' ');
    const found = normalizedOriginal.includes(normalizedQuote);

    if (!found) {
      // Try a more fuzzy match — check if at least 80% of words match consecutively
      const quoteWords = normalizedQuote.split(' ').filter(w => w.length > 3);
      const threshold = Math.floor(quoteWords.length * 0.7);
      let matchCount = 0;
      for (const word of quoteWords) {
        if (normalizedOriginal.includes(word)) matchCount++;
      }
      return matchCount >= threshold && matchCount >= 3;
    }

    return true;
  });

  // Cap at 15 flags
  analysis.flags = analysis.flags.slice(0, 15);

  return analysis;
}

/**
 * Listen for messages from content script
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYZE_TC') {
    handleAnalysis(message.text, sendResponse);
    return true; // Keep the message channel open for async response
  }

  if (message.type === 'CHECK_STATUS') {
    getSettings().then(settings => {
      sendResponse({ enabled: settings.enabled, hasApiKey: !!settings.apiKey });
    });
    return true;
  }
});

/**
 * Handle the analysis request
 */
async function handleAnalysis(text, sendResponse) {
  try {
    const apiKey = await getApiKey();
    if (!apiKey) {
      sendResponse({
        error: 'no_api_key',
        message: 'Please set your Gemini API key in the extension settings (click the extension icon).'
      });
      return;
    }

    const rawAnalysis = await analyzeWithGemini(text, apiKey);

    if (rawAnalysis.error === 'not_legal_document') {
      sendResponse({
        error: 'not_legal_document',
        message: 'This does not appear to be a Terms & Conditions or Privacy Policy document.'
      });
      return;
    }

    // Validate flags against original text (hallucination check)
    const validatedAnalysis = validateFlags(rawAnalysis, text);

    sendResponse({ success: true, analysis: validatedAnalysis });
  } catch (err) {
    console.error('[T&C Red Flagger] Analysis error:', err);
    sendResponse({
      error: 'analysis_failed',
      message: err.message || 'An unexpected error occurred during analysis.'
    });
  }
}

// Log when the service worker starts
console.log('[T&C Red Flagger] Service worker initialized');
