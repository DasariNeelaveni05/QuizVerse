/* ─────────────────────────────────────────────────────
   QuizVerse — AI Study Buddy Chat Widget
   ───────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn    = document.getElementById('chat-toggle-btn');
  const widget       = document.getElementById('ai-chat-widget');
  const closeBtn     = document.getElementById('chat-close-btn');
  const minimizeBtn  = document.getElementById('chat-minimize-btn');
  const input        = document.getElementById('chat-input');
  const sendBtn      = document.getElementById('chat-send-btn');
  const messagesEl   = document.getElementById('chat-messages');
  const chatBody     = document.getElementById('chat-body');

  if (!toggleBtn || !widget) return;

  const SESSION_KEY = 'quizverse_chat_history';
  let isMinimized = false;

  /* ── Restore conversation from sessionStorage ── */
  function loadHistory() {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) return;
    try {
      const msgs = JSON.parse(saved);
      messagesEl.innerHTML = '';
      msgs.forEach(m => renderMessage(m.text, m.isUser, false));
    } catch (e) {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  function saveHistory() {
    const items = [...messagesEl.querySelectorAll('.chat-msg')].map(el => ({
      text: el.querySelector('.chat-msg-text').textContent,
      isUser: el.classList.contains('user')
    }));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(items));
  }

  /* ── Render a single message bubble ── */
  function renderMessage(text, isUser = false, save = true) {
    const wrap = document.createElement('div');
    wrap.className = `chat-msg ${isUser ? 'user' : 'ai'}`;

    if (!isUser) {
      const avatar = document.createElement('div');
      avatar.className = 'chat-avatar';
      avatar.textContent = '🤖';
      wrap.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    const textEl = document.createElement('span');
    textEl.className = 'chat-msg-text';
    textEl.textContent = text;
    bubble.appendChild(textEl);
    wrap.appendChild(bubble);

    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    if (save) saveHistory();
  }

  /* ── Typing indicator ── */
  function showTypingIndicator() {
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg ai';
    wrap.id = 'chat-typing';

    const avatar = document.createElement('div');
    avatar.className = 'chat-avatar';
    avatar.textContent = '🤖';
    wrap.appendChild(avatar);

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble typing-bubble';
    bubble.innerHTML = `
      <div class="typing-dots">
        <span></span><span></span><span></span>
      </div>`;
    wrap.appendChild(bubble);

    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTypingIndicator() {
    const el = document.getElementById('chat-typing');
    if (el) el.remove();
  }

  /* ── Smarter contextual AI response engine ── */
  function generateResponse(text) {
    const t = text.toLowerCase().trim();

    if (/^(hi|hello|hey|greetings|howdy)/.test(t)) {
      return "Hello there! 👋 I'm your AI Study Buddy. Ask me anything — hints, concepts, formulas, or just general help!";
    }
    if (/\bhint\b/.test(t)) {
      return "💡 Hint: Read the question carefully and eliminate the obviously wrong options first. Think about any definitions or formulas related to the topic.";
    }
    if (/\b(stuck|confused|don'?t understand|help me)\b/.test(t)) {
      return "Don't worry! Break the problem into smaller steps. What do you already know about the topic? Start there and build up. 🧠";
    }
    if (/\b(formula|formulae|equation)\b/.test(t)) {
      return "📐 For any formula question, try writing it out from scratch. If you remember the concept, the formula follows naturally. Which formula are you looking for?";
    }
    if (/\b(dsa|data structure|algorithm|sorting|tree|graph|array|linked list)\b/.test(t)) {
      return "🖥️ For data structures & algorithms, always consider: time complexity (Big O), space complexity, and edge cases. Which topic specifically?";
    }
    if (/\b(python|java|javascript|c\+\+|programming|code|syntax)\b/.test(t)) {
      return "💻 Programming questions often test logic first, syntax second. Think about what the code *does* step by step before selecting an answer.";
    }
    if (/\b(physics|chemistry|biology|math|maths|science)\b/.test(t)) {
      return "🔬 For science questions, always recall the core law or principle behind the concept. Derivations and applications follow naturally from the fundamentals.";
    }
    if (/\b(upsc|ssc|bank|exam|competitive)\b/.test(t)) {
      return "🏛️ For competitive exams, focus on accuracy over speed. Eliminate impossible options first, then reason through the remaining ones systematically.";
    }
    if (/\b(explain|what is|define|meaning of)\b/.test(t)) {
      return "📚 I'd love to explain! Could you be more specific about the topic or concept you're asking about? The more details, the better I can help!";
    }
    if (/\b(motivat|discourage|give up|tired|stressed)\b/.test(t)) {
      return "You've got this! 💪 Every expert was once a beginner. Take a short break if needed — your brain needs rest to consolidate learning. Come back refreshed!";
    }
    if (/\b(score|pass|fail|percentage|result)\b/.test(t)) {
      return "📊 Don't focus too much on scores during practice — focus on understanding. Consistent effort leads to great results. Keep going!";
    }

    // Default intelligent fallback
    const defaults = [
      "That's a great question! I'd suggest breaking it down concept by concept. Which part specifically is tripping you up?",
      "🤔 Interesting! Let's think through this step by step. What do you already know about this topic?",
      "📖 Great approach — revisiting the fundamentals always helps. Try connecting this to what you already know.",
      "I'm here to help! Could you share more context about what you're studying? That'll let me give you a much better answer.",
    ];
    return defaults[Math.floor(Math.random() * defaults.length)];
  }

  /* ── Handle sending a message ── */
  function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    renderMessage(text, true);
    input.value = '';

    showTypingIndicator();
    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
      hideTypingIndicator();
      const response = generateResponse(text);
      renderMessage(response, false);
    }, delay);
  }

  /* ── Open / Close widget ── */
  function openChat() {
    widget.classList.remove('hidden', 'chat-minimized');
    isMinimized = false;
    toggleBtn.classList.add('chat-open');
    setTimeout(() => input && input.focus(), 300);
    loadHistory();
  }

  function closeChat() {
    widget.classList.add('hidden');
    toggleBtn.classList.remove('chat-open');
  }

  /* ── Minimize / Restore ── */
  function toggleMinimize() {
    isMinimized = !isMinimized;
    if (isMinimized) {
      widget.classList.add('chat-minimized');
      if (minimizeBtn) minimizeBtn.textContent = '⤢';
    } else {
      widget.classList.remove('chat-minimized');
      if (minimizeBtn) minimizeBtn.textContent = '—';
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  /* ── Event bindings ── */
  toggleBtn.addEventListener('click', () => {
    if (widget.classList.contains('hidden')) {
      openChat();
    } else {
      closeChat();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeChat);
  if (minimizeBtn) minimizeBtn.addEventListener('click', toggleMinimize);

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  // Load saved history on page ready
  loadHistory();
});
