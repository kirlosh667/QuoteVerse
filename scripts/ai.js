/* =====================================================
   QuoteVerse — Gemini AI Integration
   ===================================================== */

const AIEngine = (function() {
  'use strict';

  const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
  const STORAGE_KEY = 'qv_gemini_key';

  // ── Stylistic author profiles for offline fallback ──
  const AUTHOR_STYLES = {
    'marcus aurelius': ['stoic', 'discipline', 'virtue', 'reason'],
    'rumi': ['mystical', 'love', 'soul', 'universe'],
    'einstein': ['curiosity', 'imagination', 'science', 'wonder'],
    'shakespeare': ['dramatic', 'human nature', 'time', 'fate'],
    'buddha': ['mindfulness', 'peace', 'suffering', 'path'],
  };

  // Curated AI-style quotes for demo mode (no key needed)
  const DEMO_QUOTES = [
    { author: 'Marcus Aurelius', quote: 'The quality of your attention determines the quality of your life; tend to this hour as if it were your last.' },
    { author: 'Rumi', quote: 'The universe conspires to lead you home, but only if you are still enough to hear the whisper.' },
    { author: 'Einstein', quote: 'Imagination is not just a gift — it is the engine through which we navigate the unknown.' },
    { author: 'Epictetus', quote: 'Between stimulus and response lies your freedom; choose it wisely, and you choose your character.' },
    { author: 'Lao Tzu', quote: 'The river does not fight the stones; it simply finds its way. So too must wisdom flow.' },
    { author: 'Nietzsche', quote: 'Become who you are — not what you have been told, but what your deepest fire demands.' },
    { author: 'Seneca', quote: 'Every dawn is a contract: you live this day with full presence, or you forfeit it entirely.' },
    { author: 'Sappho', quote: 'Longing is not an absence — it is the shape of love when love cannot be held.' },
  ];

  let demoIndex = 0;

  function getStoredKey() {
    return localStorage.getItem(STORAGE_KEY) || '';
  }

  function saveKey(key) {
    localStorage.setItem(STORAGE_KEY, key.trim());
  }

  function hasKey() {
    return !!getStoredKey();
  }

  async function generateQuote(author, topic, onChunk) {
    const key = getStoredKey();

    // Demo mode: cycle through pre-written stunning quotes
    if (!key) {
      await simulateStreaming(DEMO_QUOTES[demoIndex % DEMO_QUOTES.length].quote, onChunk);
      const result = DEMO_QUOTES[demoIndex % DEMO_QUOTES.length];
      demoIndex++;
      return {
        text: result.quote,
        author: author || result.author,
        isAI: true,
        isDemo: true,
      };
    }

    const prompt = `Write one original, profound quote (maximum 30 words) in the philosophical style of ${author || 'Marcus Aurelius'} about "${topic || 'the present moment'}". 
    
    Rules:
    - Return ONLY the quote text, no attribution, no quotes marks
    - Make it deeply thoughtful and beautiful
    - Use poetic, timeless language
    - Maximum 30 words`;

    try {
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 100,
            topP: 0.95,
          }
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || 'Gemini API error');
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!text) throw new Error('Empty response');

      await simulateStreaming(text, onChunk);
      return { text, author: author || 'AI Oracle', isAI: true };

    } catch (e) {
      // Graceful degradation to demo
      await simulateStreaming(DEMO_QUOTES[demoIndex % DEMO_QUOTES.length].quote, onChunk);
      const result = DEMO_QUOTES[demoIndex % DEMO_QUOTES.length];
      demoIndex++;
      return { text: result.quote, author: author || result.author, isAI: true, isDemo: true };
    }
  }

  async function explainQuote(quoteText, author) {
    const key = getStoredKey();

    if (!key) {
      return getDemoExplanation(quoteText, author);
    }

    const prompt = `Explain this quote by ${author || 'unknown'} in 3-4 sentences:

"${quoteText}"

Provide:
1. The core philosophical insight
2. Why it's relevant to modern life
3. A practical takeaway

Keep it conversational and under 100 words.`;

    try {
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 200 }
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || getDemoExplanation(quoteText, author);
    } catch (e) {
      return getDemoExplanation(quoteText, author);
    }
  }

  function getDemoExplanation(text, author) {
    const explanations = [
      `This quote cuts to the heart of what it means to live intentionally. ${author} reminds us that our perspective — not our circumstances — determines our experience. In a world of constant distraction, this is a radical invitation to choose presence over noise. The practical takeaway: pause before reacting, and choose your response consciously.`,
      `At its core, this is a meditation on impermanence and acceptance. ${author} understood that resistance to reality causes suffering, while acceptance creates space for growth. For modern life, this translates to: stop fighting what is, and start shaping what could be. Begin with one small act of intentional surrender today.`,
      `This quote challenges the ego's obsession with outcomes. ${author} points to the quality of the journey — the texture of each moment — as the real measure of a life well-lived. Practically: ask yourself not "did I win?" but "did I show up fully?" That shift transforms everything.`,
    ];
    return explanations[Math.floor(Math.random() * explanations.length)];
  }

  async function simulateStreaming(text, onChunk) {
    // Word-by-word streaming simulation for wow effect
    const words = text.split(' ');
    for (const word of words) {
      await delay(60 + Math.random() * 60);
      onChunk(word + ' ');
    }
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  return { generateQuote, explainQuote, saveKey, hasKey, getStoredKey };
})();
