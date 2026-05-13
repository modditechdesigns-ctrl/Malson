/* ============================================================
   MALUSON CONSTRUCTION COMPANY — script.js
   ============================================================ */

/* ── 1. SCROLL REVEAL ─────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
});

/* ── 2. NAV: Sticky scroll shadow ──────────────────────────────── */
const mainNav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  mainNav.classList.toggle('scrolled', window.scrollY > 30);
});

/* ── 3. MOBILE HAMBURGER MENU (Improved) ─────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
const navCta = document.querySelector('.nav-cta');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  hamburger.classList.toggle('active');
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    hamburger.classList.remove('active');
  });
});

/* ── 4. QUICK-REPLY CHIPS ─────────────────────────────────────── */
document.querySelectorAll('.qr-btn').forEach((btn) => {
  btn.addEventListener('click', () => sendQuick(btn.dataset.msg));
});

/* ── 5. CONTACT FORM: Submit with success state ───────────────── */
const submitBtn = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');

if (submitBtn) {
  submitBtn.addEventListener('click', () => {
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;
    setTimeout(() => {
      submitBtn.style.display = 'none';
      formSuccess.style.display = 'block';
    }, 1200);
  });
}

/* ── 6. AI CHAT WIDGET ────────────────────────────────────────── */
const SYSTEM_PROMPT = `You are a friendly, knowledgeable assistant for Maluson Construction Company —
a professional construction firm based in Central Florida. Help potential clients with information
about services, get them excited about their projects, and encourage them to request a free estimate.

Company details:
- Name:     Maluson Construction Company
- Phone:    321-987-9046
- Email:    Malusongc@gmail.com
- Location: Central Florida
- Services: New Construction · Home/Bath/Kitchen Remodeling · Roofing Installation & Repairs
            · Flooring Solutions · Concrete Work · Demolition
- Values:   Reliable · Professional · Quality Craftsmanship

Keep replies concise, warm, and helpful. For pricing questions, explain that quotes are custom
and invite them to call or fill out the contact form.`;

const conversationHistory = [];
let isBotTyping = false;

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const quickReplies = document.getElementById('quickReplies');

function scrollToBottom() {
  chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
}

function addMessage(role, html) {
  const msg = document.createElement('div');
  msg.className = `msg${role === 'user' ? ' user' : ''}`;
  msg.innerHTML = role === 'user'
    ? `<div class="bubble user">${html}</div>`
    : `<div class="msg-avatar">M</div><div class="bubble bot">${html}</div>`;
  chatMessages.appendChild(msg);
  scrollToBottom();
}

function showTyping() {
  const el = document.createElement('div');
  el.className = 'msg';
  el.id = 'typingIndicator';
  el.innerHTML = `
    <div class="msg-avatar">M</div>
    <div class="bubble bot" style="padding:12px 16px">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;
  chatMessages.appendChild(el);
  scrollToBottom();
}

function hideTyping() {
  document.getElementById('typingIndicator')?.remove();
}

function setLoading(loading) {
  isBotTyping = loading;
  sendBtn.disabled = loading;
  quickReplies.style.opacity = loading ? '0.4' : '1';
  quickReplies.style.pointerEvents = loading ? 'none' : 'auto';
}

async function sendMsg() {
  const text = chatInput.value.trim();
  if (!text || isBotTyping) return;

  chatInput.value = '';
  setLoading(true);
  addMessage('user', text);
  conversationHistory.push({ role: 'user', content: text });
  showTyping();

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: conversationHistory,
      }),
    });

    if (!response.ok) throw new Error(`API ${response.status}`);

    const data = await response.json();
    const reply = data.content?.[0]?.text
      ?? "I'm having a moment — please call us directly at 321-987-9046!";

    hideTyping();
    addMessage('bot', reply);
    conversationHistory.push({ role: 'assistant', content: reply });

  } catch (err) {
    console.error('Chat error:', err);
    hideTyping();
    addMessage('bot',
      `Sorry, I can't connect right now. Please call <strong>321-987-9046</strong>
       or email <strong>Malusongc@gmail.com</strong> — we'd love to help!`
    );
  } finally {
    setLoading(false);
  }
}

function sendQuick(text) {
  if (isBotTyping) return;
  chatInput.value = text;
  sendMsg();
}

chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMsg();
  }
});

sendBtn?.addEventListener('click', sendMsg);