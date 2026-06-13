/* =====================================================
   QuoteVerse — Community Wall (localStorage simulation)
   ===================================================== */

const CommunityEngine = (function() {
  'use strict';

  const STORAGE_KEY = 'qv_community';

  // Pre-seeded community quotes for demo (simulates real community)
  const SEED_QUOTES = [
    { id: 'c1', text: 'The secret of change is to focus all of your energy not on fighting the old, but on building the new.', author: 'Socrates', mood: 'motivated', user: 'alex_w', time: Date.now() - 3600000, likes: 24 },
    { id: 'c2', text: 'Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.', author: 'Rumi', mood: 'reflective', user: 'luna_m', time: Date.now() - 7200000, likes: 31 },
    { id: 'c3', text: 'Do not spoil what you have by desiring what you have not.', author: 'Epicurus', mood: 'grateful', user: 'sam_k', time: Date.now() - 10800000, likes: 19 },
    { id: 'c4', text: 'Knowing yourself is the beginning of all wisdom.', author: 'Aristotle', mood: 'curious', user: 'priya_r', time: Date.now() - 14400000, likes: 42 },
    { id: 'c5', text: 'The present moment always will have been.', author: 'Marcus Aurelius', mood: 'calm', user: 'james_t', time: Date.now() - 18000000, likes: 28 },
    { id: 'c6', text: 'Be yourself; everyone else is already taken.', author: 'Oscar Wilde', mood: 'inspired', user: 'zoe_l', time: Date.now() - 21600000, likes: 37 },
    { id: 'c7', text: 'Act as if what you do makes a difference. It does.', author: 'William James', mood: 'motivated', user: 'chen_y', time: Date.now() - 86400000, likes: 15 },
    { id: 'c8', text: 'We suffer more in imagination than in reality.', author: 'Seneca', mood: 'anxious', user: 'mia_b', time: Date.now() - 172800000, likes: 56 },
  ];

  function load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [...SEED_QUOTES];
    } catch(e) {
      return [...SEED_QUOTES];
    }
  }

  function save(quotes) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes)); } catch(e) {}
  }

  function getQuotes() {
    return load().sort((a, b) => b.time - a.time);
  }

  function shareQuote(quote, mood) {
    const quotes = load();
    const newEntry = {
      id: 'c_' + Date.now(),
      text: quote.text,
      author: quote.author,
      mood: mood || 'inspired',
      user: 'you',
      time: Date.now(),
      likes: 0,
    };
    quotes.unshift(newEntry);
    if (quotes.length > 50) quotes.pop();
    save(quotes);
    return newEntry;
  }

  function likeQuote(id) {
    const quotes = load();
    const q = quotes.find(q => q.id === id);
    if (q) {
      q.likes = (q.likes || 0) + 1;
      save(quotes);
    }
    return q?.likes || 0;
  }

  function formatTime(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000)    return 'just now';
    if (diff < 3600000)  return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return Math.floor(diff / 86400000) + 'd ago';
  }

  function renderCard(q) {
    const div = document.createElement('div');
    div.className = 'community-card';
    div.dataset.id = q.id;
    div.innerHTML = `
      <p class="community-quote-text">"${q.text}"</p>
      <div class="community-card-footer">
        <div class="community-meta">
          <span class="community-author">— ${q.author}</span>
          <span class="community-mood-tag">${q.mood}</span>
        </div>
        <div class="community-meta">
          <button class="btn-like-community" data-id="${q.id}" aria-label="Like this quote" style="background:transparent;border:none;cursor:pointer;color:var(--text-muted);font-size:0.78rem;display:flex;align-items:center;gap:4px;">
            <span class="like-icon">❤️</span> <span class="like-count-${q.id}">${q.likes || 0}</span>
          </button>
          <span>${formatTime(q.time)}</span>
          <span style="color:var(--text-muted)">${q.user === 'you' ? '👤 You' : '👤 ' + q.user}</span>
        </div>
      </div>
    `;
    return div;
  }

  return { getQuotes, shareQuote, likeQuote, renderCard, formatTime };
})();
