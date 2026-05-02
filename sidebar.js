/* ============================================================
   MindCare – js/sidebar.js
   Renders sidebar HTML and highlights the active nav link.
   ============================================================ */

const Sidebar = (() => {

  const NAV_ITEMS = [
    { href: '/index.html',             icon: sidebarIcons.dashboard,    label: 'Dashboard'         },
    { href: '/pages/chatbot.html',     icon: sidebarIcons.bot,          label: 'AI Chatbot'        },
    { href: '/pages/book.html',        icon: sidebarIcons.calendarPlus, label: 'Book Appointment'  },
    { href: '/pages/appointments.html',icon: sidebarIcons.calendar,     label: 'My Appointments'   },
    { href: '/pages/mood.html',        icon: sidebarIcons.smile,        label: 'Mood Tracker'      },
    { href: '/pages/resources.html',   icon: sidebarIcons.book,         label: 'Resources'         },
    { href: '/pages/therapists.html',  icon: sidebarIcons.users,        label: 'Therapists'        },
    { href: '/pages/messages.html',    icon: sidebarIcons.mail,         label: 'Messages', badge: 3 },
    { href: '/pages/profile.html',     icon: sidebarIcons.user,         label: 'Profile'           },
    { href: '/pages/settings.html',    icon: sidebarIcons.settings,     label: 'Settings'          },
    { href: '/pages/help.html',        icon: sidebarIcons.help,         label: 'Help & Support'    },
  ];

  function render(activePage) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const navHTML = NAV_ITEMS.map(({ href, icon, label, badge }) => {
      const isActive = activePage && label.toLowerCase().includes(activePage.toLowerCase())
        || (activePage === 'dashboard' && href === '/index.html');
      return `
        <a href="${href}" class="nav-item${isActive ? ' active' : ''}">
          ${icon}
          <span class="nav-item-label">${label}</span>
          ${badge ? `<span class="nav-badge">${badge}</span>` : ''}
        </a>
      `;
    }).join('');

    sidebar.innerHTML = `
      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="sidebar-logo-icon">💜</div>
        <div>
          <div class="sidebar-logo-text">MindCare</div>
          <div class="sidebar-logo-sub">Mental Health Support</div>
        </div>
      </div>

      <!-- Nav -->
      <nav class="sidebar-nav">${navHTML}</nav>

      <!-- Crisis Card -->
      <div class="crisis-card">
        <div class="crisis-icon">🫶</div>
        <div class="crisis-title">Need Immediate Help?</div>
        <div class="crisis-desc">If you are in a crisis, please reach out for immediate support.</div>
        <button class="btn-help">Help Now</button>
      </div>

      <!-- Logout -->
      <button class="sidebar-logout" onclick="window.Auth.logout()">
        ${sidebarIcons.logout}
        <span>Logout</span>
      </button>
    `;
  }

  return { render };
})();

/* ── SVG Icons used by Sidebar ──────────────────────────────── */
const sidebarIcons = {
  dashboard:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  bot:          `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 15h.01M12 15h.01M16 15h.01"/></svg>`,
  calendarPlus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/></svg>`,
  calendar:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  smile:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/></svg>`,
  book:         `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>`,
  users:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
  mail:         `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  user:         `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  settings:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
  help:         `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`,
  logout:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
};

window.Sidebar = Sidebar;
window.sidebarIcons = sidebarIcons;