// Hearth & Ledger — main: the router and the wiring.
// One job: show the right page for the address bar, and make every control
// on the page do what it says. All state lives in store.js.

import { renderBills, renderBudget, renderDashboard, renderGoals, renderReports, renderTransactions } from './views.js';
import {
  addBill,
  addCategory,
  addGoal,
  addTransaction,
  contributeToGoal,
  deleteBill,
  deleteTransaction,
  escapeHtml,
  money,
  monthOptions,
  resetState,
  setBillPaid,
  setMonth,
  setPlanned,
  state,
} from './store.js';

const app = document.getElementById('app');
const monthSelect = document.getElementById('month-select');

const ROUTES = {
  dashboard: { render: renderDashboard, nav: 'dashboard' },
  budget: { render: renderBudget, nav: 'budget' },
  transactions: { render: renderTransactions, nav: 'transactions' },
  bills: { render: renderBills, nav: 'bills' },
  goals: { render: renderGoals, nav: 'goals' },
  reports: { render: renderReports, nav: 'reports' },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  const page = ROUTES[route];
  app.innerHTML = page.render();
  document.querySelectorAll('.mainnav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === page.nav);
  });
  monthSelect.value = state.month;
  window.scrollTo(0, 0);
}

function fillMonthPicker() {
  monthSelect.innerHTML = monthOptions()
    .map((m) => `<option value="${m.id}">${escapeHtml(m.label)}</option>`)
    .join('');
  monthSelect.value = state.month;
}

function downloadCsv() {
  const header = 'date,name,category,amount_usd\n';
  const lines = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((t) => `${t.date},"${t.name.replaceAll('"', '""')}",${t.category},${t.amount.toFixed(2)}`)
    .join('\n');
  const blob = new Blob([header + lines + '\n'], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'hearth-ledger-november-2026.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function applyTxFilter(form) {
  const data = new FormData(form);
  const query = String(data.get('q') || '').trim().toLowerCase();
  const category = String(data.get('category') || '');
  const rows = app.querySelectorAll('tbody tr');
  let shown = 0;
  rows.forEach((row) => {
    const text = row.textContent.toLowerCase();
    const matchesQuery = !query || text.includes(query);
    const matchesCategory = !category || text.includes(category);
    const visible = matchesQuery && matchesCategory;
    row.style.display = visible ? '' : 'none';
    if (visible) shown += 1;
  });
  const status = document.getElementById('filter-status');
  if (status) status.textContent = `${shown} of ${rows.length} entries shown.`;
}

// ---- wiring ----

monthSelect.addEventListener('change', () => {
  setMonth(monthSelect.value);
  render();
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset everything back to the demo household? Your edits will be lost.')) {
    resetState();
    render();
  }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'save-plan') {
    const input = app.querySelector(`[data-plan-input="${id}"]`);
    const value = Number(input.value);
    if (Number.isFinite(value) && value >= 0) {
      setPlanned(id, value);
      render();
    } else {
      input.focus();
    }
  }

  if (action === 'delete-tx') {
    deleteTransaction(id);
    render();
  }

  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) setBillPaid(id, !bill.paid);
    render();
  }

  if (action === 'delete-bill') {
    if (window.confirm('Delete this bill?')) {
      deleteBill(id);
      render();
    }
  }

  if (action === 'clear-filter') {
    const form = document.getElementById('filter-form');
    if (form) form.reset();
    applyTxFilter(form);
  }

  if (action === 'export-csv') {
    downloadCsv();
  }
});

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === 'add-tx-form') {
    const type = String(data.get('type'));
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const category = String(data.get('category'));
    addTransaction({
      date: String(data.get('date')),
      name: String(data.get('name')).trim(),
      category: category === 'income' ? 'income' : category,
      amount: type === 'income' ? amount : -amount,
    });
    render();
    return;
  }

  if (form.id === 'filter-form') {
    applyTxFilter(form);
    return;
  }

  if (form.id === 'add-category-form') {
    const name = String(data.get('name')).trim();
    const planned = Number(data.get('planned'));
    if (name && Number.isFinite(planned) && planned >= 0) {
      addCategory(name, planned);
      render();
    }
    return;
  }

  if (form.id === 'add-bill-form') {
    const amount = Number(data.get('amount'));
    const dueDay = Number(data.get('dueDay'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) return;
    addBill({
      name: String(data.get('name')).trim(),
      category: String(data.get('category')),
      amount,
      dueDay,
      note: String(data.get('note') || '').trim(),
    });
    render();
    return;
  }

  if (form.id === 'add-goal-form') {
    const target = Number(data.get('target'));
    if (!Number.isFinite(target) || target <= 0) return;
    addGoal({
      name: String(data.get('name')).trim(),
      target,
      note: String(data.get('note') || '').trim(),
    });
    render();
    return;
  }

  const goalId = form.dataset.goalForm;
  if (goalId) {
    const amount = Number(data.get('amount'));
    if (Number.isFinite(amount) && amount > 0 && contributeToGoal(goalId, amount)) {
      render();
    }
  }
});

window.addEventListener('hashchange', render);

fillMonthPicker();
render();

// Signal for screenshot tooling: the page is fully rendered.
window.__shotReady = true;
