/* =====================================================
   QuoteVerse — Main Application Controller
   ===================================================== */
(async function() {
  'use strict';

  // ── State ────────────────────────────────────────────
  const State = {
    currentQuote: null,
    currentMood: 'random',
    savedQuotes: [],
    aiGenCount: 0,
    streak: 1,
    isLoading: false,
    galaxyInitialized: false,
    view: 'splash',
  };

  // ── Persistence ──────────────────────────────────────
  const Storage = {
    KEY_SAVED: 'qv_saved',
    KEY_STREAK: 'qv_streak',
    KEY_LAST: 'qv_last_visit',
    KEY_AI_COUNT: 'qv_ai_count',

    loadSaved() {
      try { return JSON.parse(localStorage.getItem(this.KEY_SAVED) || '[]'); } catch(e) { return []; }
    },
    saveSaved(arr) {
      try { localStorage.setItem(this.KEY_SAVED, JSON.stringify(arr)); } catch(e) {}
    },
    loadStreak() {
      const last = localStorage.getItem(this.KEY_LAST);
      const streak = parseInt(localStorage.getItem(this.KEY_STREAK) || '0', 10);
      if (!last) return 1;
      const daysDiff = Math.floor((Date.now() - parseInt(last)) / 86400000);
      if (daysDiff === 0) return streak;
      if (daysDiff === 1) return streak + 1;
      return 1;
    },
    saveStreak(n) {
      localStorage.setItem(this.KEY_STREAK, n);
      localStorage.setItem(this.KEY_LAST, Date.now());
    },
    loadAICount() {
      return parseInt(localStorage.getItem(this.KEY_AI_COUNT) || '0', 10);
    },
    saveAICount(n) {
      localStorage.setItem(this.KEY_AI_COUNT, n);
    },
  };

  // ── DOM References ───────────────────────────────────
  const $ = id => document.getElementById(id);
  const DOM = {
    // Views
    splash:    $('view-splash'),
    main:      $('view-main'),
    galaxy:    $('view-galaxy'),
    community: $('view-community'),

    // Splash
    moodTextInput:   $('mood-text-input'),
    moodSubmitBtn:   $('mood-submit-btn'),
    skipMoodBtn:     $('skip-mood-btn'),
    moodChips:       document.querySelectorAll('.mood-chip'),

    // Nav
    navBackBtn:      $('nav-back-btn'),
    navGalaxyBtn:    $('nav-galaxy-btn'),
    navStreakBtn:    $('nav-streak-btn'),
    galaxyBadge:     $('galaxy-count-badge'),
    streakCount:     $('streak-count'),

    // Quote display
    quoteCard:       $('quote-card'),
    quoteText:       $('quote-text'),
    quoteAuthor:     $('quote-author'),
    quoteTags:       $('quote-tags'),
    quoteAIBadge:    $('quote-ai-badge'),
    moodEmoji:       $('mood-emoji'),
    moodLabel:       $('mood-label'),

    // Actions
    btnLike:         $('btn-like'),
    btnNewQuote:     $('btn-new-quote'),
    btnShare:        $('btn-share'),
    btnAIGenerate:   $('btn-ai-generate'),
    btnExplain:      $('btn-explain'),
    btnCommunity:    $('btn-community'),

    // Stats
    statSaved:       $('stat-saved'),
    statStreak:      $('stat-streak'),
    statGenerated:   $('stat-generated'),

    // AI Modal
    modalAI:         $('modal-ai'),
    closeAIModal:    $('close-ai-modal'),
    aiAuthorInput:   $('ai-author-input'),
    aiTopicInput:    $('ai-topic-input'),
    aiPreviewBox:    $('ai-preview-box'),
    btnGenerateAI:   $('btn-generate-ai'),
    geminiKeyInput:  $('gemini-key-input'),
    saveKeyBtn:      $('save-key-btn'),
    btnToggleKeyVisibility: $('btn-toggle-key-visibility'),
    keyStatusBadge:  $('key-status-badge'),

    // Explain Modal
    modalExplain:    $('modal-explain'),
    closeExplainModal: $('close-explain-modal'),
    explainQuoteRef: $('explain-quote-ref'),
    explainContent:  $('explain-content'),

    // Galaxy
    galaxyCanvas:     $('galaxy-canvas'),
    galaxyQuotesList: $('galaxy-quotes-list'),
    galaxyEmpty:      $('galaxy-empty'),
    galaxyTotalLabel: $('galaxy-total-label'),
    galaxyBackBtn:    $('galaxy-back-btn'),

    // Community
    communityFeed:       $('community-feed'),
    communityBackBtn:    $('community-back-btn'),
    btnShareToCommunity: $('btn-share-to-community'),

    // Share Modal
    modalShare:      $('modal-share'),
    closeShareModal: $('close-share-modal'),
    btnCopyQuote:    $('btn-copy-quote'),
    btnDownloadCard: $('btn-download-card'),

    // Toast & FX
    toast:           $('toast'),
    likeBurst:       $('like-burst'),
  };

  // ── Initialization ───────────────────────────────────
  async function init() {
    // Load persisted state
    State.savedQuotes = Storage.loadSaved();
    State.streak      = Storage.loadStreak();
    State.aiGenCount  = Storage.loadAICount();

    // Update streak
    Storage.saveStreak(State.streak);

    // Populate API key if saved
    const savedKey = AIEngine.getStoredKey();
    if (savedKey) DOM.geminiKeyInput.value = savedKey;
    updateKeyUI();

    // Set mood topic default based on mood
    DOM.aiTopicInput.placeholder = 'anxiety, courage, change...';

    // Bind all events
    bindEvents();

    // Initialize lucide icons
    lucide.createIcons();

    // Update UI badges
    updateBadges();

    // Pre-warm quote cache
    QuoteEngine.prefetchQuotes('random');
  }

  // ── Event Binding ─────────────────────────────────────
  function bindEvents() {
    // Splash
    DOM.moodSubmitBtn.addEventListener('click', handleMoodSubmit);
    DOM.moodTextInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleMoodSubmit(); });
    DOM.skipMoodBtn.addEventListener('click', () => goToMain('random'));

    DOM.moodChips.forEach(chip => {
      chip.addEventListener('click', () => {
        DOM.moodChips.forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        const mood = chip.dataset.mood;
        setTimeout(() => goToMain(mood), 200);
      });
    });

    // Nav
    DOM.navBackBtn.addEventListener('click',   () => showView('splash'));
    DOM.navGalaxyBtn.addEventListener('click', () => showView('galaxy'));

    // Quote actions
    DOM.btnNewQuote.addEventListener('click',  handleNewQuote);
    DOM.btnLike.addEventListener('click',      handleLike);
    DOM.btnShare.addEventListener('click',     handleShare);
    DOM.btnAIGenerate.addEventListener('click', openAIModal);
    DOM.btnExplain.addEventListener('click',   handleExplain);
    DOM.btnCommunity.addEventListener('click', () => showView('community'));

    // AI Modal
    DOM.closeAIModal.addEventListener('click',  closeAIModal);
    DOM.btnGenerateAI.addEventListener('click', handleGenerateAI);
    
    // Save or Clear API Key
    DOM.saveKeyBtn.addEventListener('click', () => {
      if (AIEngine.hasKey()) {
        AIEngine.saveKey('');
        DOM.geminiKeyInput.value = '';
        showToast('🗑️ API key cleared. Switched to Demo mode.');
      } else {
        const val = DOM.geminiKeyInput.value.trim();
        if (!val) {
          showToast('⚠️ Please enter a key first!');
          return;
        }
        AIEngine.saveKey(val);
        showToast('🔑 API key saved successfully!');
      }
      updateKeyUI();
    });

    // Toggle Key Visibility
    if (DOM.btnToggleKeyVisibility) {
      DOM.btnToggleKeyVisibility.addEventListener('click', () => {
        const isPassword = DOM.geminiKeyInput.type === 'password';
        DOM.geminiKeyInput.type = isPassword ? 'text' : 'password';
        const icon = DOM.btnToggleKeyVisibility.querySelector('i');
        if (icon) {
          icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
          lucide.createIcons({ nodes: [DOM.btnToggleKeyVisibility] });
        }
      });
    }
    DOM.modalAI.addEventListener('click', e => { if (e.target === DOM.modalAI) closeAIModal(); });

    // Explain Modal
    DOM.closeExplainModal.addEventListener('click', () => { DOM.modalExplain.style.display = 'none'; });
    DOM.modalExplain.addEventListener('click', e => { if (e.target === DOM.modalExplain) DOM.modalExplain.style.display = 'none'; });

    // Galaxy
    DOM.galaxyBackBtn.addEventListener('click', () => showView('main'));

    // Community
    DOM.communityBackBtn.addEventListener('click', () => showView('main'));
    DOM.btnShareToCommunity.addEventListener('click', handleShareToCommunity);

    // Share Modal
    DOM.closeShareModal.addEventListener('click',  ShareEngine.closeShareModal);
    DOM.btnCopyQuote.addEventListener('click',     handleCopyQuote);
    DOM.btnDownloadCard.addEventListener('click',  handleDownloadCard);
    DOM.modalShare.addEventListener('click', e => { if (e.target === DOM.modalShare) ShareEngine.closeShareModal(); });

    // Like button ripple
    addRipple(DOM.btnLike);
    addRipple(DOM.btnNewQuote);
    addRipple(DOM.btnShare);

    // Community feed likes (delegated)
    DOM.communityFeed.addEventListener('click', e => {
      const btn = e.target.closest('.btn-like-community');
      if (!btn) return;
      const id = btn.dataset.id;
      const newLikes = CommunityEngine.likeQuote(id);
      btn.querySelector('.like-count-' + id).textContent = newLikes;
      btn.style.color = 'var(--accent-rose)';
    });

    // Keyboard navigation
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' && State.view === 'main') handleNewQuote();
      if (e.key === 'Escape') {
        closeAIModal();
        DOM.modalExplain.style.display = 'none';
        DOM.modalShare.style.display = 'none';
        ShareEngine.closeShareModal();
      }
    });
  }

  // ── View Navigation ───────────────────────────────────
  function showView(viewName) {
    // Hide all
    DOM.splash.style.display    = 'none';
    DOM.main.style.display      = 'none';
    DOM.galaxy.style.display    = 'none';
    DOM.community.style.display = 'none';

    DOM.splash.classList.remove('active');

    State.view = viewName;

    switch (viewName) {
      case 'splash':
        DOM.splash.style.display = 'flex';
        DOM.splash.classList.add('active');
        DOM.splash.style.animation = 'none';
        DOM.splash.offsetHeight; // reflow
        DOM.splash.style.animation = '';
        break;

      case 'main':
        DOM.main.style.display = 'flex';
        DOM.main.classList.add('view-enter');
        setTimeout(() => DOM.main.classList.remove('view-enter'), 600);
        break;

      case 'galaxy':
        DOM.galaxy.style.display = 'flex';
        DOM.galaxy.classList.add('view-enter');
        setTimeout(() => DOM.galaxy.classList.remove('view-enter'), 600);
        initGalaxy();
        renderGalaxyList();
        break;

      case 'community':
        DOM.community.style.display = 'flex';
        DOM.community.classList.add('view-enter');
        setTimeout(() => DOM.community.classList.remove('view-enter'), 600);
        renderCommunityFeed();
        break;
    }

    lucide.createIcons();
  }

  // ── Mood → Main ───────────────────────────────────────
  async function goToMain(moodInput) {
    const mood = typeof moodInput === 'string' && moodInput in QuoteEngine.MOOD_TAGS
      ? moodInput
      : QuoteEngine.detectMoodFromText(moodInput);

    State.currentMood = mood;

    // Update mood indicator
    const meta = QuoteEngine.getMoodMeta(mood);
    DOM.moodEmoji.textContent = meta.emoji;
    DOM.moodLabel.textContent = meta.label;

    showView('main');
    await loadNewQuote();
  }

  // ── Load Quote ────────────────────────────────────────
  async function loadNewQuote(skipAnim = false) {
    if (State.isLoading) return;
    State.isLoading = true;

    // Animate out
    if (!skipAnim) {
      DOM.quoteCard.classList.add('card-slide-out');
      await delay(300);
      DOM.quoteCard.classList.remove('card-slide-out');
    }

    // Set loading state
    DOM.quoteCard.classList.add('loading');
    DOM.quoteText.textContent = 'Finding your quote...';
    DOM.quoteAuthor.textContent = '';
    DOM.quoteTags.innerHTML = '';
    DOM.quoteAIBadge.style.display = 'none';
    DOM.btnLike.classList.remove('liked');

    // Spin the refresh icon
    DOM.btnNewQuote.classList.add('spinning');

    try {
      const quote = await QuoteEngine.getQuote(State.currentMood);
      State.currentQuote = quote;

      DOM.quoteCard.classList.remove('loading');

      // Animate in
      DOM.quoteCard.classList.add('card-slide-in');

      // Typewriter effect for quote text
      await typewriteText(DOM.quoteText, quote.text);

      DOM.quoteAuthor.textContent = '— ' + quote.author;

      // Tags
      DOM.quoteTags.innerHTML = '';
      if (quote.tags) {
        quote.tags.slice(0, 2).forEach(tag => {
          const span = document.createElement('span');
          span.className = 'quote-tag';
          span.textContent = tag;
          DOM.quoteTags.appendChild(span);
        });
      }

      setTimeout(() => DOM.quoteCard.classList.remove('card-slide-in'), 500);

      // Update liked state
      const isLiked = State.savedQuotes.some(q => q.text === quote.text);
      DOM.btnLike.classList.toggle('liked', isLiked);

    } catch(e) {
      DOM.quoteCard.classList.remove('loading');
      DOM.quoteText.textContent = 'Could not load a quote. Please try again.';
    }

    DOM.btnNewQuote.classList.remove('spinning');
    State.isLoading = false;

    // Reinit icons on updated content
    lucide.createIcons({ nodes: DOM.quoteCard.querySelectorAll('[data-lucide]') });
  }

  async function typewriteText(el, text) {
    el.textContent = '';
    const chars = text.split('');
    for (let i = 0; i < chars.length; i++) {
      el.textContent += chars[i];
      if (i % 3 === 0) await delay(12); // batch for performance
    }
  }

  // ── Handlers ──────────────────────────────────────────
  function handleMoodSubmit() {
    const text = DOM.moodTextInput.value.trim();
    if (!text) { showToast('✏️ Type how you\'re feeling!'); return; }
    goToMain(text);
  }

  async function handleNewQuote() {
    if (State.isLoading) return;
    await loadNewQuote();
  }

  function handleLike() {
    if (!State.currentQuote) return;
    const q = State.currentQuote;
    const idx = State.savedQuotes.findIndex(s => s.text === q.text);

    if (idx === -1) {
      // Save
      State.savedQuotes.push({
        ...q,
        savedAt: Date.now(),
        color: ['#7C3AED','#06B6D4','#F59E0B','#F43F5E','#10B981'][State.savedQuotes.length % 5],
      });
      DOM.btnLike.classList.add('liked');
      spawnHeartBurst(DOM.btnLike);
      showToast('❤️ Saved to your Galaxy!');
    } else {
      // Unsave
      State.savedQuotes.splice(idx, 1);
      DOM.btnLike.classList.remove('liked');
      showToast('💔 Removed from Galaxy');
    }

    Storage.saveSaved(State.savedQuotes);
    updateBadges();
  }

  function handleShare() {
    if (!State.currentQuote) return;
    ShareEngine.showShareModal(State.currentQuote);
    lucide.createIcons({ nodes: DOM.modalShare.querySelectorAll('[data-lucide]') });
  }

  function handleCopyQuote() {
    if (!State.currentQuote) return;
    ShareEngine.copyToClipboard(State.currentQuote.text, State.currentQuote.author);
    showToast('📋 Quote copied to clipboard!');
  }

  function handleDownloadCard() {
    if (!State.currentQuote) return;
    ShareEngine.downloadCard(State.currentQuote);
    showToast('📥 Share card downloaded!');
  }

  function handleShareToCommunity() {
    if (!State.currentQuote) return;
    CommunityEngine.shareQuote(State.currentQuote, State.currentMood);
    renderCommunityFeed();
    showToast('🌍 Shared to the Community Wall!');
  }

  // ── AI Modal ──────────────────────────────────────────
  function openAIModal() {
    // Pre-fill topic from mood
    const moodTopics = {
      inspired: 'creativity', reflective: 'introspection', motivated: 'perseverance',
      calm: 'serenity', anxious: 'courage', grateful: 'abundance', curious: 'discovery', lost: 'direction',
    };
    if (!DOM.aiTopicInput.value) {
      DOM.aiTopicInput.value = moodTopics[State.currentMood] || '';
    }
    DOM.aiPreviewBox.innerHTML = '<p class="ai-preview-placeholder">Your AI-generated quote will appear here...</p>';
    DOM.modalAI.style.display = 'flex';
    lucide.createIcons({ nodes: DOM.modalAI.querySelectorAll('[data-lucide]') });
    setTimeout(() => DOM.aiAuthorInput.focus(), 300);
  }

  function closeAIModal() {
    DOM.modalAI.style.display = 'none';
  }

  async function handleGenerateAI() {
    const author = DOM.aiAuthorInput.value.trim() || 'Marcus Aurelius';
    const topic  = DOM.aiTopicInput.value.trim()  || State.currentMood;

    DOM.btnGenerateAI.disabled = true;
    DOM.btnGenerateAI.innerHTML = '<i data-lucide="loader-2" style="animation:spin 1s linear infinite"></i> <span>Generating...</span>';
    lucide.createIcons({ nodes: DOM.btnGenerateAI.querySelectorAll('[data-lucide]') });

    // Clear preview
    DOM.aiPreviewBox.innerHTML = '<p class="ai-preview-text" id="ai-stream-text"></p><span class="ai-preview-cursor"></span>';
    const streamEl = document.getElementById('ai-stream-text');

    let fullText = '';
    try {
      const result = await AIEngine.generateQuote(author, topic, chunk => {
        fullText += chunk;
        if (streamEl) streamEl.textContent = fullText;
      });

      // Remove cursor, show final
      DOM.aiPreviewBox.innerHTML = `
        <div>
          <p class="ai-preview-text">${result.text}</p>
          ${result.isDemo ? '<p style="font-size:0.72rem;color:var(--text-muted);margin-top:8px;text-align:center;">✨ Demo mode — add Gemini API key for live generation</p>' : ''}
        </div>
        <button id="use-ai-quote-btn" class="btn-primary" style="margin-top:16px;width:100%;justify-content:center" aria-label="Use this quote">
          <i data-lucide="check"></i> Use This Quote
        </button>
      `;

      lucide.createIcons({ nodes: DOM.aiPreviewBox.querySelectorAll('[data-lucide]') });

      document.getElementById('use-ai-quote-btn').addEventListener('click', () => {
        // Set as current quote
        State.currentQuote = { text: result.text, author: result.author, tags: ['AI'], isAI: true };
        DOM.quoteText.textContent = result.text;
        DOM.quoteAuthor.textContent = '— ' + result.author;
        DOM.quoteTags.innerHTML = '';
        DOM.quoteAIBadge.style.display = 'inline-flex';
        lucide.createIcons({ nodes: DOM.quoteAIBadge.querySelectorAll('[data-lucide]') });

        State.aiGenCount++;
        Storage.saveAICount(State.aiGenCount);
        updateStats();
        closeAIModal();
        showToast('✨ AI quote applied!');
      });

    } catch(e) {
      DOM.aiPreviewBox.innerHTML = '<p class="ai-preview-placeholder" style="color:var(--accent-rose)">Generation failed. Try again.</p>';
    }

    DOM.btnGenerateAI.disabled = false;
    DOM.btnGenerateAI.innerHTML = '<i data-lucide="wand-2"></i><span>Generate Quote</span>';
    lucide.createIcons({ nodes: DOM.btnGenerateAI.querySelectorAll('[data-lucide]') });
  }

  // ── Explain Quote ─────────────────────────────────────
  async function handleExplain() {
    if (!State.currentQuote) return;

    DOM.explainQuoteRef.textContent = `"${State.currentQuote.text}"`;
    DOM.explainContent.innerHTML = '<p class="ai-preview-placeholder">Generating insight...</p>';
    DOM.modalExplain.style.display = 'flex';
    lucide.createIcons({ nodes: DOM.modalExplain.querySelectorAll('[data-lucide]') });

    try {
      const explanation = await AIEngine.explainQuote(State.currentQuote.text, State.currentQuote.author);
      DOM.explainContent.innerHTML = explanation
        .split('\n')
        .filter(l => l.trim())
        .map(l => `<p style="margin-bottom:10px">${l}</p>`)
        .join('');
    } catch(e) {
      DOM.explainContent.textContent = 'Could not generate explanation. Please try again.';
    }
  }

  // ── Galaxy ────────────────────────────────────────────
  function initGalaxy() {
    if (!State.galaxyInitialized) {
      GalaxyRenderer.init(DOM.galaxyCanvas);
      State.galaxyInitialized = true;
    }
    GalaxyRenderer.setSavedQuotes(State.savedQuotes);
  }

  function renderGalaxyList() {
    const count = State.savedQuotes.length;
    DOM.galaxyTotalLabel.textContent = count + (count === 1 ? ' star' : ' stars');

    if (count === 0) {
      DOM.galaxyEmpty.style.display  = 'flex';
      DOM.galaxyQuotesList.style.display = 'none';
      return;
    }

    DOM.galaxyEmpty.style.display  = 'none';
    DOM.galaxyQuotesList.style.display = 'flex';
    DOM.galaxyQuotesList.innerHTML = '';

    [...State.savedQuotes].reverse().forEach((q, i) => {
      const item = document.createElement('div');
      item.className = 'galaxy-quote-item';
      item.innerHTML = `
        <div class="galaxy-star-dot" style="background:${q.color || '#7C3AED'};color:${q.color || '#7C3AED'}"></div>
        <div style="flex:1">
          <p class="galaxy-quote-text">"${q.text}"</p>
          <p class="galaxy-quote-author">— ${q.author}</p>
        </div>
        <button class="galaxy-quote-remove" data-index="${State.savedQuotes.length - 1 - i}" aria-label="Remove from galaxy">
          <i data-lucide="x"></i>
        </button>
      `;
      item.querySelector('.galaxy-quote-remove').addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.index);
        State.savedQuotes.splice(idx, 1);
        Storage.saveSaved(State.savedQuotes);
        updateBadges();
        renderGalaxyList();
        GalaxyRenderer.setSavedQuotes(State.savedQuotes);
        showToast('💫 Removed from galaxy');
      });
      DOM.galaxyQuotesList.appendChild(item);
    });

    lucide.createIcons({ nodes: DOM.galaxyQuotesList.querySelectorAll('[data-lucide]') });
  }

  // ── Community ─────────────────────────────────────────
  function renderCommunityFeed() {
    DOM.communityFeed.innerHTML = '';
    const quotes = CommunityEngine.getQuotes();
    quotes.forEach(q => {
      DOM.communityFeed.appendChild(CommunityEngine.renderCard(q));
    });
  }

  // ── UI Helpers ────────────────────────────────────────
  function updateBadges() {
    const count = State.savedQuotes.length;
    DOM.galaxyBadge.textContent = count;
    DOM.galaxyBadge.style.display = count > 0 ? 'flex' : 'none';
    DOM.streakCount.textContent = State.streak;
    updateStats();
  }

  function updateStats() {
    DOM.statSaved.textContent     = State.savedQuotes.length;
    DOM.statStreak.textContent    = State.streak;
    DOM.statGenerated.textContent = State.aiGenCount;
  }

  function updateKeyUI() {
    const hasKey = AIEngine.hasKey();
    if (DOM.keyStatusBadge && DOM.saveKeyBtn) {
      if (hasKey) {
        DOM.keyStatusBadge.textContent = '● Active';
        DOM.keyStatusBadge.className = 'key-status-badge badge-active';
        DOM.saveKeyBtn.textContent = 'Clear Key';
        DOM.saveKeyBtn.className = 'btn-save-key btn-clear-key';
        DOM.geminiKeyInput.placeholder = '••••••••••••••••••••••••••••••••••••';
      } else {
        DOM.keyStatusBadge.textContent = '● Demo Mode';
        DOM.keyStatusBadge.className = 'key-status-badge badge-demo';
        DOM.saveKeyBtn.textContent = 'Save Key';
        DOM.saveKeyBtn.className = 'btn-save-key';
        DOM.geminiKeyInput.placeholder = 'Enter API Key (AIza...)';
      }
    }
  }

  let toastTimer;
  function showToast(msg) {
    DOM.toast.textContent = msg;
    DOM.toast.style.display = 'block';
    DOM.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      DOM.toast.classList.remove('show');
      setTimeout(() => { DOM.toast.style.display = 'none'; }, 300);
    }, 2800);
  }

  function spawnHeartBurst(btn) {
    const rect = btn.getBoundingClientRect();
    const cx   = rect.left + rect.width / 2;
    const cy   = rect.top  + rect.height / 2;

    for (let i = 0; i < 10; i++) {
      const heart = document.createElement('div');
      heart.className = 'heart-particle';
      heart.textContent = ['❤️','💜','💙','✨'][Math.floor(Math.random() * 4)];
      const angle = (Math.PI * 2 * i) / 10;
      const dist  = 60 + Math.random() * 60;
      heart.style.cssText = `
        left: ${cx}px;
        top:  ${cy}px;
        --tx: ${Math.cos(angle) * dist}px;
        --ty: ${Math.sin(angle) * dist}px;
        animation-delay: ${i * 30}ms;
      `;
      DOM.likeBurst.appendChild(heart);
      setTimeout(() => heart.remove(), 1000);
    }
  }

  function addRipple(btn) {
    btn.classList.add('ripple-btn');
    btn.addEventListener('click', e => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.cssText = `
        width: ${Math.max(rect.width, rect.height) * 2}px;
        height: ${Math.max(rect.width, rect.height) * 2}px;
        left: ${e.clientX - rect.left - Math.max(rect.width, rect.height)}px;
        top: ${e.clientY - rect.top - Math.max(rect.width, rect.height)}px;
      `;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ── Boot ─────────────────────────────────────────────
  init();

})();
