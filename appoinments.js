/* ============================================================
   MindCare – js/appointments.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', async () => {
  Auth.requireAuth();
  Auth.populateUserUI(Auth.getUser() || {});
  Sidebar.render('appointments');

  let allAppts = [];

  try {
    allAppts = await API.Appointments.list();
  } catch {
    allAppts = getDemoAppts();
  }

  renderTable(allAppts);
  initFilters(allAppts);

  /* Cancel button delegation */
  document.getElementById('appt-table-body')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cancel]');
    if (!btn) return;
    const id = btn.dataset.cancel;
    if (!confirm('Cancel this appointment?')) return;
    try {
      await API.Appointments.cancel(id);
      Utils.toast('Appointment cancelled.', 'info');
      allAppts = allAppts.filter(a => String(a.id) !== String(id));
      renderTable(allAppts);
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  });
});

function renderTable(list) {
  const tbody = document.getElementById('appt-table-body');
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:#9CA3AF">No appointments found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(a => {
    const name   = a.therapist?.user?.full_name ?? a.name   ?? '—';
    const spec   = a.therapist?.specialization  ?? a.spec   ?? '—';
    const date   = a.scheduled_at ? Utils.formatDate(a.scheduled_at) : (a.date ?? '—');
    const time   = a.scheduled_at ? Utils.formatTime(a.scheduled_at) : (a.time ?? '—');
    const mode   = a.mode   ?? 'Online Session';
    const status = a.status ?? 'pending';
    const cls    = Utils.statusBadge(status);

    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="avatar avatar-sm">👨‍⚕️</div>
            <div>
              <div style="font-weight:600;font-size:13px">${name}</div>
              <div style="font-size:11.5px;color:var(--gray-400)">${spec}</div>
            </div>
          </div>
        </td>
        <td>${date}</td>
        <td>${time}</td>
        <td>${mode}</td>
        <td><span class="badge ${cls}" style="text-transform:capitalize">${status}</span></td>
        <td>
          ${status !== 'cancelled' && status !== 'completed'
            ? `<button class="btn btn-sm btn-danger" data-cancel="${a.id}">Cancel</button>`
            : '—'
          }
        </td>
      </tr>
    `;
  }).join('');
}

function initFilters(all) {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      const filtered = filter === 'all' ? all : all.filter(a => a.status === filter);
      renderTable(filtered);
    });
  });
}

function getDemoAppts() {
  return [
    { id:1, name:'Dr. Sarah Khan', spec:'Clinical Psychologist', date:'24 Apr 2025', time:'10:00 AM', mode:'Online Session', status:'confirmed' },
    { id:2, name:'Dr. Ahmed Raza', spec:'Counselling Psychologist', date:'29 Apr 2025', time:'02:00 PM', mode:'In-Person', status:'pending' },
    { id:3, name:'Dr. Sarah Khan', spec:'Clinical Psychologist', date:'15 Mar 2025', time:'11:00 AM', mode:'Online Session', status:'completed' },
  ];
}