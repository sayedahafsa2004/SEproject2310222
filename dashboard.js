/* ============================================================
   MindCare – js/dashboard.js
   Wires the dashboard page to the API and renders all sections.
   ============================================================ */

document.addEventListener('DOMContentLoaded', async () => {

  /* ── Auth guard ─────────────────────────────────────────── */
  Auth.requireAuth();
  const user = Auth.getUser();
  Auth.populateUserUI(user || {});

  /* ── Sidebar ────────────────────────────────────────────── */
  Sidebar.render('dashboard');

  /* ── Load all data in parallel ──────────────────────────── */
  let stats = null, appointments = [], moodEntries = [], resources = [], chatHistory = [];

  try {
    [stats, appointments, moodEntries, resources, chatHistory] = await Promise.allSettled([
      API.Stats.dashboard(),
      API.Appointments.list(true),
      API.Mood.list(7),
      API.Resources.list({ limit: 4 }),
      API.Chat.history(10),
    ]).then(results => results.map(r => r.status === 'fulfilled' ? r.value : null));
  } catch (e) {
    // silently fall back to demo data
  }

  /* ── Stat Cards ─────────────────────────────────────────── */
  renderStats(stats);

  /* ── Appointments ───────────────────────────────────────── */
  renderAppointments(appointments);

  /* ── Mood Chart ─────────────────────────────────────────── */
  Charts.drawMoodChart('moodChart', moodEntries);

  /* ── Focus Donut ─────────────────────────────────────────── */
  Charts.drawDonutChart('focusChart', stats?.focus_areas);

  /* ── Resources ──────────────────────────────────────────── */
  renderResources(resources);

  /* ── Chat ────────────────────────────────────────────────── */
  renderChatHistory(chatHistory);
  initChatInput();
});

/* ================================================================
   Render functions
   ================================================================ */

function renderStats(s) {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? '—';
  };
  set('stat-upcoming',   s?.upcoming_appointments ?? 2);
  set('stat-completed',  s?.sessions_completed    ?? 7);
  set('stat-mood',       s?.mood_this_week        ?? 'Good');
  set('stat-assessment', s?.ai_assessment         ?? 'Low Risk');
}

function renderAppointments(list) {
  const container = document.getElementById('appt-list');
  if (!container) return;

  const items = list && list.length ? list.slice(0, 2) : getDemoAppointments();

  container.innerHTML = items.map(a => {
    const therapistName = a.therapist?.user?.full_name ?? a.name ?? 'Dr. —';
    const spec          = a.therapist?.specialization ?? a.spec ?? 'Therapist';
    const focus         = a.therapist?.focus_areas    ?? a.focus ?? 'General';
    const focusColor    = a.focusColor ?? '#6C63FF';
    const dateStr       = a.scheduled_at ? Utils.formatDate(a.scheduled_at) : (a.date ?? '—');
    const dayStr        = a.scheduled_at ? Utils.formatDay(a.scheduled_at)  : (a.day  ?? '—');
    const timeStr       = a.scheduled_at ? Utils.formatTime(a.scheduled_at) : (a.time ?? '—');
    const modeStr       = a.mode ?? 'Online Session';
    const status        = a.status ?? 'pending';
    const badgeCls      = Utils.statusBadge(status);
    const modeIcon      = modeStr.toLowerCase().includes('online')
      ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>'
      : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>';

    return `
      <div class="appt-row">
        <div class="appt-avatar">👨‍⚕️</div>
        <div class="appt-info">
          <div class="appt-name">${therapistName}</div>
          <div class="appt-role">${spec}</div>
          <div class="appt-tag" style="color:${focusColor}">
            <span class="appt-tag-dot" style="background:${focusColor}"></span>
            ${focus}
          </div>
        </div>
        <div class="appt-meta">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          <div>
            <div class="appt-meta-main">${dateStr}</div>
            <div class="appt-meta-sub">${dayStr}</div>
          </div>
        </div>
        <div class="appt-meta">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          <div>
            <div class="appt-meta-main">${timeStr}</div>
            <div class="appt-meta-sub" style="display:flex;align-items:center;gap:3px">${modeIcon} ${modeStr}</div>
          </div>
        </div>
        <span class="badge ${badgeCls}" style="text-transform:capitalize">${status}</span>
      </div>
    `;
  }).join('');
}

function renderResources(list) {
  const container = document.getElementById('resources-list');
  if (!container) return;

  const items = list && list.length ? list : getDemoResources();
  const BG = ['blue','orange','green','purple'];
  const EMOJI = { Video:'🧘', Article:'📖', Audio:'🎵', Exercise:'🏃' };

  container.innerHTML = items.slice(0, 4).map((r, i) => `
    <div class="resource-card ${BG[i % BG.length]} fade-in" style="animation-delay:${i * 0.05}s">
      <div class="resource-icon">${EMOJI[r.type] ?? '📄'}</div>
      <div class="resource-title">${r.title}</div>
      <div class="resource-meta">
        <span class="resource-type">${r.type}</span> • ${r.duration_label ?? '—'}
      </div>
    </div>
  `).join('');
}

function renderChatHistory(history) {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const messages = history && history.length ? history : getDemoChatMessages();

  container.innerHTML = messages.map(m => `
    <div class="chat-bubble-wrap ${m.is_bot ? 'bot' : 'user'}">
      ${m.is_bot ? '<div class="bot-avatar">🤖</div>' : ''}
      <div class="chat-bubble ${m.is_bot ? 'bot' : 'user'}">${m.content}</div>
      <div class="chat-time">${m.sent_at ? Utils.formatChatTime(m.sent_at) : ''}</div>
    </div>
  `).join('');
  container.scrollTop = container.scrollHeight;
}

function initChatInput() {
  const input  = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  if (!input || !sendBtn) return;

  const send = async () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';

    const container = document.getElementById('chat-messages');
    const now = new Date().toISOString();

    // Optimistically add user bubble
    container.insertAdjacentHTML('beforeend', `
      <div class="chat-bubble-wrap user">
        <div class="chat-bubble user">${text}</div>
        <div class="chat-time">${Utils.formatChatTime(now)}</div>
      </div>
    `);
    container.scrollTop = container.scrollHeight;

    try {
      const res = await API.Chat.send(text);
      const bot = res.bot_message;
      container.insertAdjacentHTML('beforeend', `
        <div class="chat-bubble-wrap bot">
          <div class="bot-avatar">🤖</div>
          <div class="chat-bubble bot">${bot.content}</div>
          <div class="chat-time">${Utils.formatChatTime(bot.sent_at)}</div>
        </div>
      `);
      container.scrollTop = container.scrollHeight;
    } catch {
      Utils.toast('Could not reach chatbot. Check your connection.', 'error');
    }
  };

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
}

/* ── Demo / fallback data ──────────────────────────────────── */
function getDemoAppointments() {
  return [
    {
      name:'Dr. Sarah Khan', spec:'Clinical Psychologist', focus:'Anxiety & Stress', focusColor:'#6C63FF',
      date:'24 Apr 2025', day:'Thursday', time:'10:00 AM', mode:'Online Session', status:'confirmed',
    },
    {
      name:'Dr. Ahmed Raza', spec:'Counselling Psychologist', focus:'Depression', focusColor:'#F59E0B',
      date:'29 Apr 2025', day:'Tuesday',  time:'02:00 PM', mode:'In-Person', status:'pending',
    },
  ];
}

function getDemoResources() {
  return [
    { title:'5-Minute Breathing Exercise', type:'Video',   duration_label:'5 min'      },
    { title:'Understanding Anxiety',        type:'Article', duration_label:'8 min read' },
    { title:'Mindfulness Meditation',       type:'Audio',   duration_label:'10 min'     },
    { title:'Journaling for Mental Health', type:'Article', duration_label:'6 min read' },
  ];
}

function getDemoChatMessages() {
  return [
    { is_bot:true,  content:"Hello! 👋 How are you feeling today?", sent_at: new Date().toISOString() },
    { is_bot:false, content:"I feel stressed and can't concentrate on my work.", sent_at: new Date().toISOString() },
    { is_bot:true,  content:"It sounds like you may be experiencing stress. Would you like to talk more about it or book a session with a therapist?", sent_at: new Date().toISOString() },
  ];
}