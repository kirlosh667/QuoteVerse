# 🌌 QuoteVerse — Your Daily Ritual for Wisdom

> **QuoteVerse** is an elite, AI-powered emotional intelligence quote companion. Instead of showing random quotes, it detects the user's current mood, curates resonance-matched quotes, lets users collect quotes in an interactive 3D Galaxy of Wisdom, and generates custom quotes in the style of any historical philosopher or thinker on demand.

---

## ✨ Features

*   🧠 **Mood Curation**: Describe how you feel in natural language (e.g., *"anxious about tomorrow's presentation"*), and the app processes the sentiment to fetch tags that match.
*   🤖 **AI Quote Generation (Generative Magic)**: Enter any philosopher, author, or public figure (like *Marcus Aurelius, Rumi, or Einstein*), choose a topic, and watch the Google Gemini 1.5 Flash API stream an original quote word-by-word.
*   💡 **AI Quote Explainer**: A one-click deep-dive explaining the context behind any quote and how it applies to your personal mood today.
*   🌌 **Interactive 3D Quote Galaxy**: View your saved quotes as glowing stars in a fully interactive, rotating star constellation mapped with 3D projection algorithms on a canvas element.
*   📤 **One-Tap Share Cards**: Instant download of beautifully rendered social graphics (1200x630px PNG) optimized for sharing on Instagram, LinkedIn, or Twitter.
*   🌍 **Community wall**: Share quotes globally and browse/like what others have posted in real-time.
*   🔥 **Streak Tracker**: Tracks consecutive days of visits to build a daily mindfulness habit.

---

## 🛠️ Technology Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend Core** | Vanilla HTML5, CSS3, ES6 JavaScript | Zero build step, light bundle footprint, maximum speed |
| **Styling & FX** | Custom HSL Variable System, CSS Glassmorphism | Vibrant, modern look with real-time blur filters |
| **Animations** | HTML5 Canvas 2D + Custom Math | Fluid 60fps interaction for constellations & particles |
| **Generative AI** | Google Gemini 1.5 Flash API | Rapid, streaming, conversational generation & analysis |
| **Icons** | Lucide Icons (CDN) | Clean, premium, developer-focused iconography |
| **Typography** | Google Fonts (*Playfair Display* & *Inter*) | Premium serif-sans typeface combination |
| **Persistence** | LocalStorage | Offline-first, serverless user experience |

---

## 🔒 Security & Bring Your Own Key (BYOK)

To keep this app serverless and protect private credentials:
1.  **Client-Side Security**: Entering your Gemini API key stores it locally inside your browser's secure `localStorage`. It is never uploaded to external servers and is sent directly to Google's official endpoint.
2.  **Visual Eye-Toggle**: Key inputs are masked by default with an eyeball visibility toggle.
3.  **Active Status Indicator**: The UI displays a glowing green `● Active` badge when configured, and a yellow `● Demo Mode` badge when empty.
4.  **Graceful Fallbacks**: If no key is configured, the application runs in a simulated **Demo Mode** using offline local templates with real typing animation, so you can test it risk-free.

---

## 🚀 Quick Start & How to Run

Since the project is zero-dependency, you don't need `npm install` or any complex configuration.

### Method 1: Direct File Launch
Simply double-click [index.html](index.html) in your file manager to open the app locally in any modern browser.

### Method 2: Local HTTP Server (Recommended)
If your browser restricts certain API call behaviors when running from a `file://` scheme, spin up a simple server:

**With Node.js:**
```bash
npx http-server -p 8080
```
**With Python:**
```bash
python -m http.server 8080
```
Open your browser to **`http://localhost:8080`**.

---

## 📂 Project Structure

```bash
Quote Generator/
├── index.html              # Main SPA HTML structure & modal layouts
├── README.md               # Project documentation
├── styles/
│   ├── main.css            # Custom CSS variables, global scrollbars, layout
│   ├── components.css      # Modal boxes, cards, inputs, glassmorphic layout
│   └── animations.css      # Keyframes for floats, ripples, and heart pops
└── scripts/
    ├── app.js              # Application state and DOM controller
    ├── quotes.js           # Mood detection, Quotable API, local fallbacks
    ├── ai.js               # Gemini 1.5 Flash API integration & demo simulator
    ├── galaxy.js           # 3D coordinate calculation & galaxy canvas renderer
    ├── share.js            # Canvas-drawn share graphics engine (PNG exporter)
    ├── community.js        # Community wall local DB mock and template creator
    └── particles.js        # Floating space dust interactive background
```

---

## 📝 Configuration
To activate generative AI features:
1.  Go to [Google AI Studio](https://aistudio.google.com/) and grab a free Gemini API key.
2.  Click **AI Generate** inside the QuoteVerse app.
3.  Scroll to the **Gemini API Settings** section at the bottom.
4.  Enter your key and click **Save Key**. The status badge will glow green `● Active`.
