// Hearth & Ledger — store: state, persistence and the household's arithmetic.
// One job: hold the budget's numbers, keep them on this device, and answer
// every "how much?" question the pages ask. No network, ever.

import { BILLS, CATEGORIES, CURRENT_MONTH, GOALS, MONTHS, MONTH_SUMMARIES, SAVED_THIS_MONTH, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function freshState() {
  return {
    month: CURRENT_MONTH,
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    savedThisMonth: SAVED_THIS_MONTH,
    nextTx: 100,
    nextBill: 100,
    nextGoal: 100,
    nextCategory: 100,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full disk: the site still works for this visit.
  }
}

export function resetState() {
  const fresh = freshState();
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
  saveState();
}

// ---- lookups ----

export function monthLabel(monthId) {
  const found = MONTHS.find((m) => m.id === monthId);
  return found ? found.label : monthId;
}

export function monthOptions() {
  return MONTHS;
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function categoryName(id) {
  if (id === 'income') return 'Income';
  const found = categoryById(id);
  return found ? found.name : id;
}

// ---- the month's numbers ----

function monthTransactions(monthId) {
  return state.transactions.filter((t) => t.date.startsWith(monthId));
}

export function monthIncome(monthId) {
  if (monthId !== CURRENT_MONTH) return (MONTH_SUMMARIES[monthId] || {}).income || 0;
  return monthTransactions(monthId).filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(monthId) {
  if (monthId !== CURRENT_MONTH) return (MONTH_SUMMARIES[monthId] || {}).spent || 0;
  return monthTransactions(monthId)
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + -t.amount, 0);
}

export function monthSaved(monthId) {
  if (monthId !== CURRENT_MONTH) return (MONTH_SUMMARIES[monthId] || {}).saved || 0;
  return state.savedThisMonth;
}

export function plannedTotal() {
  return state.categories.reduce((sum, c) => sum + c.planned, 0);
}

export function spentByCategory(monthId) {
  const spent = {};
  state.categories.forEach((c) => { spent[c.id] = 0; });
  if (monthId !== CURRENT_MONTH) {
    // Closed months keep only their totals; the breakdown lives in the
    // current month, where every dollar is itemised.
    return spent;
  }
  monthTransactions(monthId).forEach((t) => {
    if (t.amount < 0 && spent[t.category] !== undefined) spent[t.category] += -t.amount;
  });
  return spent;
}

export function categoryStatus(category, spent) {
  const left = category.planned - spent;
  const pct = category.planned > 0 ? spent / category.planned : 0;
  return { left, pct, over: left < 0 };
}

export function billsDue(monthId) {
  return state.bills;
}

export function billsUnpaidTotal() {
  return state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
}

export function billsPaidTotal() {
  return state.bills.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0);
}

export function goalsTotalSaved() {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

// ---- mutations (every control on the site funnels through here) ----

export function addTransaction({ date, name, category, amount }) {
  const id = `u${state.nextTx}`;
  state.nextTx += 1;
  state.transactions.push({ id, date, name, category, amount });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveState();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function setPlanned(categoryId, planned) {
  const category = categoryById(categoryId);
  if (!category) return;
  category.planned = Math.max(0, Math.round(planned * 100) / 100);
  saveState();
}

export function addCategory(name, planned) {
  const id = `c${state.nextCategory}`;
  state.nextCategory += 1;
  const palette = ['#1e4d3b', '#c65d3b', '#3f7d8c', '#c99a2e', '#5b4a8a', '#b23a48'];
  state.categories.push({
    id,
    name,
    tag: 'misc',
    color: palette[state.categories.length % palette.length],
    blurb: 'Custom category',
    planned: Math.max(0, Math.round(planned * 100) / 100),
  });
  saveState();
  return id;
}

export function setBillPaid(billId, paid) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paid = paid;
  saveState();
}

export function addBill({ name, category, amount, dueDay, note }) {
  const id = `b${state.nextBill}`;
  state.nextBill += 1;
  state.bills.push({ id, name, category, amount, dueDay, autopay: false, paid: false, note: note || '' });
  state.bills.sort((a, b) => a.dueDay - b.dueDay);
  saveState();
  return id;
}

export function deleteBill(billId) {
  state.bills = state.bills.filter((b) => b.id !== billId);
  saveState();
}

export function contributeToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || amount <= 0) return false;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  state.savedThisMonth = Math.round((state.savedThisMonth + amount) * 100) / 100;
  saveState();
  return true;
}

export function addGoal({ name, target, note }) {
  const id = `g${state.nextGoal}`;
  state.nextGoal += 1;
  state.goals.push({ id, name, target, saved: 0, note: note || '' });
  saveState();
  return id;
}

export function setMonth(monthId) {
  if (MONTHS.some((m) => m.id === monthId)) {
    state.month = monthId;
    saveState();
  }
}

// ---- formatting ----

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function money(amount) {
  return moneyFormat.format(amount);
}

export function moneySigned(amount) {
  return (amount < 0 ? '−' : '+') + moneyFormat.format(Math.abs(amount));
}

export function shortDate(isoDate) {
  const [, month, day] = isoDate.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[month - 1]} ${day}`;
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
