/* =====================================================
   QuoteVerse — Quote Engine (Quotable API + Fallback)
   ===================================================== */

const QuoteEngine = (function() {
  'use strict';

  const API_BASE = 'https://api.quotable.io';

  // Mood → quote tags mapping
  const MOOD_TAGS = {
    inspired:   ['inspirational', 'success', 'wisdom'],
    reflective: ['philosophy', 'wisdom', 'life'],
    motivated:  ['motivational', 'success', 'business'],
    calm:       ['peace', 'mindfulness', 'happiness'],
    anxious:    ['courage', 'strength', 'change'],
    grateful:   ['gratitude', 'happiness', 'love'],
    curious:    ['knowledge', 'science', 'education'],
    lost:       ['wisdom', 'life', 'change'],
    random:     ['wisdom', 'inspirational', 'life'],
  };

  // Mood → emoji + label
  const MOOD_META = {
    inspired:   { emoji: '✨', label: 'Inspired' },
    reflective: { emoji: '🌙', label: 'Reflective' },
    motivated:  { emoji: '🔥', label: 'Motivated' },
    calm:       { emoji: '🌊', label: 'Calm' },
    anxious:    { emoji: '⚡', label: 'Anxious' },
    grateful:   { emoji: '🙏', label: 'Grateful' },
    curious:    { emoji: '🔍', label: 'Curious' },
    lost:       { emoji: '🌫️', label: 'Lost' },
    random:     { emoji: '🎲', label: 'Random' },
  };

  // Fallback quotes (offline / API failure)
  const FALLBACK_QUOTES = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", tags: ["success"] },
    { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein", tags: ["wisdom"] },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", tags: ["motivational"] },
    { text: "Life is what happens to you while you're busy making other plans.", author: "John Lennon", tags: ["life"] },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", tags: ["inspirational"] },
    { text: "You have power over your mind, not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius", tags: ["philosophy"] },
    { text: "The wound is the place where the light enters you.", author: "Rumi", tags: ["wisdom"] },
    { text: "Not what we have but what we enjoy constitutes our abundance.", author: "Epicurus", tags: ["happiness"] },
    { text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.", author: "Ralph Waldo Emerson", tags: ["wisdom"] },
    { text: "What you seek is seeking you.", author: "Rumi", tags: ["philosophy"] },
    { text: "Do not go where the path may lead, go instead where there is no path and leave a trail.", author: "Ralph Waldo Emerson", tags: ["inspirational"] },
    { text: "Two roads diverged in a wood, and I took the one less traveled by, and that has made all the difference.", author: "Robert Frost", tags: ["life"] },
    { text: "Float like a butterfly, sting like a bee.", author: "Muhammad Ali", tags: ["motivational"] },
    { text: "In three words I can sum up everything I've learned about life: it goes on.", author: "Robert Frost", tags: ["life"] },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain", tags: ["motivational"] },
    { text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein", tags: ["wisdom"] },
    { text: "An unexamined life is not worth living.", author: "Socrates", tags: ["philosophy"] },
    { text: "We are what we repeatedly do. Excellence, then, is not an act but a habit.", author: "Aristotle", tags: ["philosophy"] },
    { text: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt", tags: ["inspirational"] },
    { text: "Happiness is not something ready-made. It comes from your own actions.", author: "Dalai Lama", tags: ["happiness"] },
  ];

  let usedFallbackIndices = [];
  let cachedQuotes = {};

  function detectMoodFromText(text) {
    if (!text || text.trim().length < 2) return 'random';
    const t = text.toLowerCase();
    if (/inspir|excit|wow|amaz|great|awesome|joy/.test(t))   return 'inspired';
    if (/reflect|think|wonder|ponder|deep|meditat/.test(t))  return 'reflective';
    if (/motivat|goal|grind|hustle|push|drive|focus/.test(t)) return 'motivated';
    if (/calm|peace|relax|serene|still|quiet/.test(t))        return 'calm';
    if (/anxious|stress|worry|fear|nervous|scared/.test(t))   return 'anxious';
    if (/grateful|thank|bless|appreciat/.test(t))             return 'grateful';
    if (/curious|question|wonder|learn|discover/.test(t))     return 'curious';
    if (/lost|confus|unsure|stuck|directionless|hopeless/.test(t)) return 'lost';
    return 'random';
  }

  async function fetchFromAPI(mood) {
    const tags = MOOD_TAGS[mood] || MOOD_TAGS.random;
    const tagStr = tags[Math.floor(Math.random() * tags.length)];

    try {
      const url = `${API_BASE}/random?tags=${tagStr}&maxLength=200`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      return {
        text:   data.content,
        author: data.author,
        tags:   data.tags || [tagStr],
        source: 'api',
      };
    } catch (e) {
      return null;
    }
  }

  function getFallbackQuote(mood) {
    const tags = MOOD_TAGS[mood] || [];
    let pool = FALLBACK_QUOTES.filter(q =>
      tags.some(t => q.tags.includes(t)) && !usedFallbackIndices.includes(FALLBACK_QUOTES.indexOf(q))
    );
    if (pool.length === 0) {
      usedFallbackIndices = [];
      pool = FALLBACK_QUOTES;
    }
    const q = pool[Math.floor(Math.random() * pool.length)];
    usedFallbackIndices.push(FALLBACK_QUOTES.indexOf(q));
    return { ...q, source: 'fallback' };
  }

  async function getQuote(mood = 'random') {
    // Try cache first
    if (cachedQuotes[mood] && cachedQuotes[mood].length > 0) {
      const q = cachedQuotes[mood].pop();
      prefetchQuotes(mood); // refill in background
      return q;
    }

    const apiResult = await fetchFromAPI(mood);
    if (apiResult) return apiResult;
    return getFallbackQuote(mood);
  }

  async function prefetchQuotes(mood) {
    if (!cachedQuotes[mood]) cachedQuotes[mood] = [];
    if (cachedQuotes[mood].length >= 3) return;

    try {
      const fetches = [fetchFromAPI(mood), fetchFromAPI(mood)];
      const results = await Promise.all(fetches);
      results.forEach(r => { if (r) cachedQuotes[mood].push(r); });
    } catch(e) {}
  }

  function getMoodMeta(mood) {
    return MOOD_META[mood] || MOOD_META.random;
  }

  return {
    getQuote,
    detectMoodFromText,
    getMoodMeta,
    prefetchQuotes,
    MOOD_TAGS,
  };
})();
