<p align="center">
  <img src="assets/banner.png" alt="T&C Red Flagger Banner" width="100%" />
</p>

<h1 align="center">🛡️ T&C Red Flagger</h1>

<p align="center">
  <strong>AI-powered Chrome extension that scans Terms & Conditions and Privacy Policies to flag malicious, unusual, or concerning clauses — in seconds.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome Extension" />
  <img src="https://img.shields.io/badge/Manifest-V3-34A853?style=for-the-badge&logo=google&logoColor=white" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Gemini_2.5-Flash-FF6F00?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini 2.5 Flash" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" />
  <img src="https://img.shields.io/badge/Version-1.0.0-green?style=for-the-badge" alt="Version 1.0.0" />
</p>

<p align="center">
  Nobody reads the Terms and Conditions. <strong>This extension does it for you.</strong><br/>
  When you land on a T&C or Privacy Policy page, T&C Red Flagger detects it automatically and offers to scan the entire document using <strong>Google Gemini 2.5 Flash</strong>. It highlights only the clauses that matter — data selling, forced arbitration, auto-renewal traps, and more — with plain-English explanations anyone can understand.
</p>

---

## 📺 Demo Video

<p align="center">
  <a href="https://youtu.be/SuIuNzmlD00">
    <img src="https://img.shields.io/badge/▶_Watch_Demo-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch Demo on YouTube" />
  </a>
</p>

> 🎬 **[Watch the full demo on YouTube →](https://youtu.be/SuIuNzmlD00)**
>
> See T&C Red Flagger in action — from automatic page detection, to AI-powered scanning, to in-page clause highlighting.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|:-----------|:--------|
| **Chrome Extension (Manifest V3)** | Extension platform with modern service worker architecture |
| **Google Gemini 2.5 Flash API** | AI model for legal document analysis (low-latency, high accuracy) |
| **JavaScript (ES6+)** | Core logic — content scripts, background service worker, popup |
| **HTML5 & CSS3** | Popup UI and in-page floating panel with glassmorphic design |
| **Chrome Storage API** | Secure local storage for API keys and user preferences |
| **Chrome Scripting API** | Dynamic content script injection for manual page scanning |
| **Inter (Google Fonts)** | Clean, modern typography throughout the UI |

---

## 🚀 Quick Start Guide

### Prerequisites

- **Google Chrome** browser (version 88+ for Manifest V3 support)
- **Gemini API Key** (free) — [Get one here](https://aistudio.google.com/apikey)

### Step 1 — Get Your Free Gemini API Key

1. Visit **[Google AI Studio](https://aistudio.google.com/apikey)**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the generated key — you'll need it in Step 3

### Step 2 — Install the Extension

```bash
# Clone the repository
git clone https://github.com/kanilkumar1003/tc-red-flagger.git
```

1. Open Chrome and navigate to **`chrome://extensions/`**
2. Enable **"Developer mode"** (toggle in the top-right corner)
3. Click **"Load unpacked"**
4. Select the cloned `T&C Red Flagger` folder
5. The **🛡️ extension icon** will appear in your toolbar

### Step 3 — Configure Your API Key

1. Click the **🛡️ extension icon** in Chrome's toolbar
2. Paste your Gemini API key into the input field
3. Click **"Save API Key"** — the extension will auto-verify the key
4. You're ready to go! 🎉

<p align="center">
  <img src="assets/popup-screenshot.png" alt="Extension Popup - API Key Configuration" width="380" />
</p>
<p align="center"><em>Extension popup — Configure your API key and control settings</em></p>

### Step 4 — Scan Your First Page

1. Navigate to any **Terms & Conditions** or **Privacy Policy** page
2. The **"🛡️ Scan T&C"** badge appears automatically at the bottom-right corner
3. Click the badge — a sidebar opens with the AI analysis
4. Review flagged clauses and click **"📍 Locate in document"** to highlight them on the page

<p align="center">
  <img src="assets/results-panel.png" alt="Analysis Results Panel" width="400" />
</p>
<p align="center"><em>Results panel — Risk score, severity counts, and detailed clause analysis</em></p>

---

## ✨ Features

### Core Features

| Feature | Description |
|:--------|:------------|
| 🔍 **Smart Page Detection** | Automatically detects T&C, Privacy Policy, EULA, and legal pages via URL patterns, page titles, headings, and meta tags |
| ⚡ **Instant AI Analysis** | Gemini 2.5 Flash scans thousands of words in seconds with structured JSON output |
| 🔴🟡🔵 **Three-Tier Severity** | Critical, Warning, and Info levels with color-coded badges and visual indicators |
| 📍 **Locate in Document** | Click any flagged clause to scroll directly to it and highlight it on the page |
| 🎯 **Risk Score (1-10)** | Overall document risk assessment with visual gauge and progress bar |
| 🛡️ **Hallucination Guard** | AI-quoted text is verified against the actual source document to reduce false positives |
| 🌙 **Premium Dark Sidebar** | Sleek glassmorphic sliding panel that doesn't disrupt your browsing experience |
| 🔘 **Manual Scan** | Force-scan any page via the popup — even if auto-detection doesn't trigger |
| ⚠️ **Legal Disclaimer** | Always-visible reminder that this is AI analysis, not legal advice |
| 🔑 **API Key Verification** | Validates your Gemini API key on save with a lightweight test call |

### Additional Features

- **6 Flag Categories** — Data & Privacy, Financial, Rights & IP, Liability, Legal Process, Account
- **Smart Text Extraction** — Prioritizes `<article>`, `<main>`, and semantic content areas over page noise
- **Document Truncation** — Handles extremely long documents (80K+ chars) gracefully with truncation notices
- **Fuzzy Text Matching** — Tolerates minor formatting differences when locating clauses on the page
- **Staggered Card Animations** — Results cards animate in with cascading delays for a polished feel
- **Responsive Design** — Panel adapts to smaller viewports (< 480px) automatically
- **Double-Injection Prevention** — Content script guards against duplicate loading
- **Severity Sorting** — Flags are automatically sorted: Critical → Warning → Info

---

## 🏗️ Technical Details

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Chrome Browser                       │
│                                                          │
│  ┌──────────────┐    ┌──────────────┐    ┌────────────┐ │
│  │  Popup UI    │    │  Content     │    │ Background │ │
│  │  (popup.*)   │───▶│  Script      │◀──▶│  Service   │ │
│  │              │    │  (content.*) │    │  Worker    │ │
│  │  • Settings  │    │              │    │(background │ │
│  │  • API Key   │    │  • Detection │    │   .js)     │ │
│  │  • Manual    │    │  • Text      │    │            │ │
│  │    Scan      │    │    Extraction│    │  • Gemini  │ │
│  │              │    │  • Floating  │    │    API     │ │
│  │              │    │    Panel UI  │    │  • JSON    │ │
│  │              │    │  • In-Page   │    │    Parsing │ │
│  │              │    │    Highlight │    │  • Flag    │ │
│  └──────────────┘    └──────────────┘    │ Validation │ │
│                                          └──────┬─────┘ │
│                                                 │       │
└─────────────────────────────────────────────────┼───────┘
                                                  │
                                    ┌─────────────▼──────────┐
                                    │  Google Gemini 2.5      │
                                    │  Flash API              │
                                    │  (generativelanguage    │
                                    │   .googleapis.com)      │
                                    └─────────────────────────┘
```

### File Structure

```
T&C Red Flagger/
├── manifest.json        # Chrome extension manifest (Manifest V3)
├── background.js        # Service worker — Gemini API calls, flag validation
├── content.js           # Content script — page detection, UI rendering, highlighting
├── content.css          # Floating badge & panel styles (glassmorphic dark theme)
├── popup.html           # Extension popup page structure
├── popup.js             # Popup logic — settings, API key management, manual scan
├── popup.css            # Popup styles (premium dark theme)
├── icons/               # Extension icons
│   ├── icon16.png       #   16×16 favicon
│   ├── icon48.png       #   48×48 toolbar icon
│   └── icon128.png      #   128×128 store/management icon
├── assets/              # README assets (screenshots, banner)
├── .env                 # Your API key (gitignored)
├── .env.example         # Template for environment variables
├── .gitignore           # Git ignore rules
├── LICENSE              # MIT license
└── README.md            # This file
```

### How Detection Works

The content script uses a **scoring system** to determine if the current page is a legal document:

| Signal | Score | Examples |
|:-------|:-----:|:--------|
| **URL Path Match** | +3 | `/terms`, `/privacy`, `/legal`, `/eula`, `/policy` |
| **Page Title Match** | +3 | "Terms of Service", "Privacy Policy", "EULA" |
| **Heading Match (h1-h3)** | +2 | Headings containing legal keywords |
| **Meta Description Match** | +1 | Meta tags with legal terms |
| **Long Document (>3000 chars)** | +1 | Legal documents tend to be lengthy |

**Detection threshold: score ≥ 3** — This balances sensitivity (catching real legal pages) with specificity (avoiding false triggers on regular pages).

### Hallucination Mitigation

The extension employs a **two-stage verification pipeline** to combat AI hallucination:

1. **Low Temperature (0.1)** — Gemini is configured with near-deterministic output to reduce creative embellishment
2. **Post-Response Validation** — Every `originalText` quote from the AI is cross-checked against the actual document:
   - Exact match (normalized whitespace) is tried first
   - Fuzzy fallback: 70% of significant words (>3 chars) must appear in the source
   - Flags that fail both checks are silently discarded
3. **Structured JSON Output** — `responseMimeType: 'application/json'` forces structured output, reducing format hallucinations

---

## ⚙️ Configuration

### Extension Settings (via Popup)

| Setting | Description | Default |
|:--------|:------------|:--------|
| **Extension Enabled** | Master toggle to enable/disable auto-detection | `true` |
| **Gemini API Key** | Your personal Google Gemini API key | Not set |

### AI Model Configuration (in `background.js`)

| Parameter | Value | Purpose |
|:----------|:------|:--------|
| `temperature` | `0.1` | Near-deterministic output for consistency |
| `topP` | `0.8` | Nucleus sampling threshold |
| `maxOutputTokens` | `8192` | Maximum response length |
| `responseMimeType` | `application/json` | Enforce JSON output format |
| `MAX_CHARS` | `80000` | Document truncation limit |
| Max flags | `15` | Prevents overwhelming the user |

### Severity Definitions

| Level | Triggers On |
|:------|:------------|
| 🔴 **Critical** | Data selling without consent, irrevocable rights grants, class-action waivers, forced binding arbitration, unlimited user liability, perpetual content licenses, termination without cause |
| 🟡 **Warning** | Auto-renewal without disclosure, broad indemnification, unilateral term modifications, vague data collection, mandatory arbitration, post-deletion data retention |
| 🔵 **Info** | Unusual jurisdiction choices, uncommon age restrictions, service availability limitations, unusual IP claims |

---

## 🔒 Privacy & Security

> **Your privacy matters.** T&C Red Flagger is designed with a privacy-first approach.

### Data Handling

| What | How It's Handled |
|:-----|:-----------------|
| **API Key** | Stored locally in Chrome's `chrome.storage.local` — never leaves your browser except in API calls |
| **Page Content** | Sent to Google's Gemini API for analysis — NOT stored by the extension |
| **Analysis Results** | Displayed in-session only — NOT persisted to disk or cloud |
| **User Preferences** | Stored locally via `chrome.storage.local` |

### Security Measures

- ✅ **No External Servers** — The extension communicates only with Google's Gemini API (`generativelanguage.googleapis.com`)
- ✅ **Manifest V3** — Uses the latest, most secure Chrome extension platform
- ✅ **Minimal Permissions** — Only requests `storage`, `activeTab`, and `scripting`
- ✅ **`.env` Gitignored** — API keys are excluded from version control
- ✅ **No Tracking** — Zero analytics, telemetry, or user tracking
- ✅ **Content Security** — All UI is injected via DOM APIs, not `innerHTML` with user input (user text is HTML-escaped)

### Third-Party Services

- **Google Gemini API** — Document text is sent for analysis. Review [Google's Generative AI Terms](https://ai.google.dev/terms) and their [Privacy Policy](https://policies.google.com/privacy)

---

## 🤝 Contributing

Contributions are welcome! Whether it's fixing bugs, adding features, or improving documentation — every bit helps.

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make** your changes with clear, descriptive commits
4. **Test** the extension locally by loading it as an unpacked extension
5. **Submit** a Pull Request with a description of what you changed and why

### Contribution Ideas

- [ ] Support for additional languages (i18n)
- [ ] Export analysis results as PDF
- [ ] Dark/Light theme toggle for the sidebar panel
- [ ] Browser support for Firefox and Edge
- [ ] Comparison mode — diff two versions of the same T&C
- [ ] Highlight severity distribution chart (pie/bar chart)
- [ ] Keyboard shortcuts for navigation
- [ ] Cache analyzed results to avoid re-scanning the same page

### Guidelines

- Follow the existing code style and naming conventions (camelCase, `tc-flagger-` CSS prefix)
- Ensure the extension loads without errors in Chrome
- Test on at least 2-3 different T&C/Privacy Policy pages
- Keep pull requests focused — one feature or fix per PR

---

## ⚠️ Disclaimer

> **This is an AI-powered analysis tool, NOT legal advice.**
>
> The analysis provided by T&C Red Flagger is generated by an AI model (Google Gemini 2.5 Flash) and may contain errors, omissions, or misinterpretations. While we verify quoted text against the source document, the explanations and severity ratings are AI-generated assessments that may not reflect the full legal context.
>
> **Always consult a qualified attorney** for legal matters, contract review, or any decisions based on Terms & Conditions or Privacy Policies.
>
> The developers and contributors of this extension assume no liability for any decisions made based on its analysis.

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

You are free to use, modify, and distribute this software for any purpose, commercial or personal.

---

## ⭐ Show Your Support

If this project helped you spot a shady clause, give it a ⭐ on GitHub — it helps others discover the tool!

---

<p align="center">
  Built with ❤️ to protect users from predatory Terms & Conditions
</p>
<p align="center">
  <a href="https://youtu.be/SuIuNzmlD00">Demo</a> · 
  <a href="https://aistudio.google.com/apikey">Get API Key</a> · 
  <a href="#-contributing">Contribute</a> · 
  <a href="#%EF%B8%8F-disclaimer">Disclaimer</a>
</p>
