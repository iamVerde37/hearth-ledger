// Hearth & Ledger — views: the six pages of the site, each one a function
// that turns the store's numbers into HTML. The router in main.js picks
// which one to show; every button and form on these pages is wired there.

import { CURRENT_MONTH, HOUSEHOLD } from './data.js';
import { monthBars, spendingDonut, trendColumns } from './charts.js';
import {
  billsPaidTotal,
  billsUnpaidTotal,
  categoryById,
  categoryName,
  categoryStatus,
  escapeHtml,
  goalsTotalSaved,
  monthIncome,
  monthLabel,
  monthSaved,
  monthSpent,
  money,
  moneySigned,
  plannedTotal,
  shortDate,
  spentByCategory,
  state,
} from './store.js';

function pageHead(title, intro) {
  return `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>`;
}

function closedMonthNote(monthId) {
  return `<div class="callout"><p><strong>${monthLabel(monthId)} is closed.</strong> The books are shut for that month — income ${money(monthIncome(monthId))}, spending ${money(monthSpent(monthId))}, savings ${money(monthSaved(monthId))}. The live plan below is November, the month in progress.</p></div>`;
}

function statTile(label, value, note, tone) {
  return `<div class="card stat">
    <div class="label">${label}</div>
    <div class="value${tone === 'negative' ? ' negative' : ''}">${value}</div>
    <p class="note">${note}</p>
  </div>`;
}

function txRow(tx, showDelete) {
  const category = categoryById(tx.category);
  const tagClass = category ? category.tag : 'misc';
  return `<tr>
    <td>${shortDate(tx.date)}<br><span class="small">${escapeHtml(tx.name)}</span></td>
    <td><span class="tag ${tagClass}">${escapeHtml(categoryName(tx.category))}</span></td>
    <td class="num ${tx.amount >= 0 ? 'money-in' : 'money-out'}">${moneySigned(tx.amount)}</td>
    ${showDelete ? `<td class="num"><button type="button" class="icon-btn" data-action="delete-tx" data-id="${tx.id}" aria-label="Delete ${escapeHtml(tx.name)}">Delete</button></td>` : ''}
  </tr>`;
}

// ---- Dashboard ----

export function renderDashboard() {
  const month = state.month;
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const saved = monthSaved(month);
  const left = income - spent - saved;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const byCategory = spentByCategory(month);
  const slices = state.categories
    .map((c) => ({ label: c.name, value: byCategory[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const unpaid = state.bills.filter((b) => !b.paid);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const isCurrent = month === CURRENT_MONTH;

  const head = isCurrent
    ? pageHead(
        `November at a glance`,
        `${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Here is where the month stands: what came in, what went out, what is left, and what still needs paying.`,
      )
    : pageHead(
        `${monthLabel(month)} — closed month`,
        `${HOUSEHOLD.name}. This month's books are shut. The live November plan is one click away in the month picker above.`,
      );

  const stats = `<section class="grid cols-4" aria-label="Month summary">
    ${statTile('Income', money(income), isCurrent ? 'Paydays in so far' : 'Closed month', '')}
    ${statTile('Spent', money(spent), isCurrent ? `${money(plannedTotal() - spent)} of the plan still unspent` : 'Closed month', '')}
    ${statTile('Saved', money(saved), `${rate}% of income set aside`, '')}
    ${statTile('Left to assign', money(left), left >= 0 ? 'Every dollar has a job — this is the cushion' : 'Over budget — move money between categories', left < 0 ? 'negative' : '')}
  </section>`;

  const donut = isCurrent
    ? `<section class="card">
        <div class="card-head"><h2>Where the money went</h2><a href="#/reports">Full report →</a></div>
        <p class="sub">Spending by category so far in November.</p>
        <div class="chart-wrap">
          ${spendingDonut(slices, spent)}
          <ul class="legend">
            ${slices
              .slice(0, 7)
              .map(
                (s) => `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)}<span class="amt">${money(s.value)}</span></li>`,
              )
              .join('')}
          </ul>
        </div>
      </section>`
    : `<section class="card">
        <div class="card-head"><h2>Income vs spending</h2><a href="#/reports">Full report →</a></div>
        <p class="sub">Three months side by side.</p>
        ${monthBars([
          { label: 'Sep', value: monthSpent('2026-09'), tone: 'alt' },
          { label: 'Oct', value: monthSpent('2026-10'), tone: 'alt' },
          { label: 'Nov', value: monthSpent('2026-11'), tone: '' },
        ])}
        <p class="form-note">November is the live month; September and October are closed. Spending is trending down — $5,340, then $5,120, now $4,595.40 so far.</p>
      </section>`;

  const bills = `<section class="card">
    <div class="card-head"><h2>Bills still to pay</h2><a href="#/bills">All bills →</a></div>
    <p class="sub">${money(billsPaidTotal())} already paid this month · ${money(billsUnpaidTotal())} still due.</p>
    ${unpaid.length === 0
      ? `<p class="empty">Nothing left to pay — every November bill is settled. Nice work.</p>`
      : `<ul class="clean-list">
          ${unpaid
            .map(
              (b) => `<li><span class="who">${escapeHtml(b.name)}<small>Due day ${b.dueDay} · ${escapeHtml(b.note)}</small></span>
              <span class="bill-due soon">${money(b.amount)}</span></li>`,
            )
            .join('')}
        </ul>`}
  </section>`;

  const recentTx = `<section class="card">
    <div class="card-head"><h2>Recent spending</h2><a href="#/transactions">Full ledger →</a></div>
    <table>
      <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t) => txRow(t, false)).join('')}</tbody>
    </table>
  </section>`;

  const goals = `<section class="card">
    <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
    <p class="sub">${money(goalsTotalSaved())} saved across ${state.goals.length} goals.</p>
    <div class="goal">
      <div class="row-top"><strong>${escapeHtml(topGoal.name)}</strong><span>${money(topGoal.saved)} of ${money(topGoal.target)}</span></div>
      <div class="meter" role="img" aria-label="${escapeHtml(topGoal.name)} ${Math.round((topGoal.saved / topGoal.target) * 100)} percent funded">
        <span style="width:${Math.min(100, Math.round((topGoal.saved / topGoal.target) * 100))}%"></span>
      </div>
      <p>${escapeHtml(topGoal.note)}</p>
    </div>
    <p class="form-note">Closest to its target this month. Every payday moves $500 to the emergency fund automatically.</p>
  </section>`;

  const tip = `<section class="callout green"><p><strong>Household tip:</strong> transport is $152.10 under plan with two days left — that slack covers the water bill due November 30 without touching savings.</p></section>`;

  return `${head}${isCurrent ? '' : closedMonthNote(month)}
  <div class="grid" style="gap:18px">
    ${stats}
    <div class="grid main-side">
      <div class="grid" style="gap:18px">${donut}${recentTx}</div>
      <div class="grid" style="gap:18px">${bills}${goals}</div>
    </div>
    ${tip}
  </div>`;
}

// ---- Budget ----

export function renderBudget() {
  const isCurrent = state.month === CURRENT_MONTH;
  const spent = spentByCategory(state.month);
  const planned = plannedTotal();
  const spentTotal = monthSpent(state.month);
  const rows = state.categories
    .map((c) => {
      const actual = spent[c.id] || 0;
      const status = categoryStatus(c, actual);
      const pct = Math.min(100, Math.round(status.pct * 100));
      const barClass = status.over ? 'over' : pct >= 85 ? 'warm' : '';
      const leftText = status.over
        ? `${money(-status.left)} over plan`
        : `${money(status.left)} left`;
      return `<div class="budget-row">
        <div class="row-top">
          <span class="cat">${escapeHtml(c.name)}<small>${escapeHtml(c.blurb)}</small></span>
          <span class="amounts"><strong>${money(actual)}</strong> of
            <span class="plan-form">
              $<input class="plan-input" type="number" min="0" step="1" value="${c.planned}" data-plan-input="${c.id}" aria-label="Planned amount for ${escapeHtml(c.name)}">
              <button type="button" class="btn ghost small" data-action="save-plan" data-id="${c.id}" ${isCurrent ? '' : 'disabled'}>Update</button>
            </span>
          </span>
        </div>
        <div class="meter-row"><span>${pct}% of plan used</span><span class="${status.over ? 'left over' : 'left under'}">${leftText}</span></div>
        <div class="meter"><span class="${barClass}" style="width:${pct}%"></span></div>
      </div>`;
    })
    .join('');

  return `${pageHead(
    'The November budget',
    'One plan for the whole month. Change any planned amount and the totals below update at once — the plan always adds up to what the household earns.',
  )}
  ${isCurrent ? '' : closedMonthNote(state.month)}
  <div class="grid main-side">
    <section class="card">
      <div class="card-head"><h2>Planned vs spent</h2><span class="pill ${spentTotal <= planned ? 'good' : 'bad'}">${spentTotal <= planned ? 'On track' : 'Over plan'}</span></div>
      <p class="sub">Tap Update after changing a planned amount. Spending updates itself as you add transactions.</p>
      ${rows}
      <form id="add-category-form" style="margin-top:16px">
        <h3>Add a category</h3>
        <div class="form-row">
          <div class="field"><label for="new-cat-name">Category name</label><input id="new-cat-name" name="name" required maxlength="40" placeholder="e.g. Pet care"></div>
          <div class="field"><label for="new-cat-planned">Planned per month ($)</label><input id="new-cat-planned" name="planned" type="number" min="0" step="1" required placeholder="100"></div>
        </div>
        <button class="btn secondary" type="submit">Add category</button>
      </form>
    </section>
    <div class="grid" style="gap:18px">
      <section class="card stat">
        <div class="label">Planned spending</div>
        <div class="value">${money(planned)}</div>
        <p class="note">Across ${state.categories.length} categories, plus <strong>${money(monthSaved(state.month))}</strong> to savings.</p>
        <div class="label" style="margin-top:14px">Spent so far</div>
        <div class="value">${money(spentTotal)}</div>
        <p class="note">${money(planned - spentTotal)} of the plan still unspent.</p>
        <div class="label" style="margin-top:14px">Income</div>
        <div class="value">${money(monthIncome(state.month))}</div>
        <p class="note">Left to assign after plan + savings: <strong>${money(monthIncome(state.month) - planned - monthSaved(state.month))}</strong>.</p>
      </section>
      <section class="card">
        <h2>How the plan works</h2>
        <ul class="tips">
          <li><strong>Pay yourself first:</strong> $850 moves to savings on payday, before any spending.</li>
          <li><strong>One pot per job:</strong> groceries, bills and fun money never share a pot.</li>
          <li><strong>Over in one place?</strong> Lower another planned amount — the total stays honest.</li>
          <li><strong>Left over at month end?</strong> It rolls into the emergency fund, not next month's fun.</li>
        </ul>
      </section>
    </div>
  </div>`;
}

// ---- Transactions ----

export function renderTransactions() {
  const isCurrent = state.month === CURRENT_MONTH;
  const list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  const income = monthIncome(state.month);
  const spent = monthSpent(state.month);
  const options = state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');

  return `${pageHead(
    'The ledger',
    'Every dollar in and out, newest first. Add what you spend as you spend it — the dashboard, budget and reports all read from this same list.',
  )}
  ${isCurrent ? '' : closedMonthNote(state.month)}
  <div class="grid main-side">
    <section class="card">
      <div class="card-head"><h2>${list.length} entries · November</h2><span class="pill">Balance this month: ${money(income - spent)}</span></div>
      <table>
        <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th><th class="num hide-phone"> </th></tr></thead>
        <tbody>${list.map((t) => txRow(t, true)).join('')}</tbody>
      </table>
    </section>
    <div class="grid" style="gap:18px">
      <section class="card">
        <h2>Add an entry</h2>
        <p class="sub">It lands in the ledger and every total updates.</p>
        <form id="add-tx-form">
          <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-28" required></div>
          <div class="field"><label for="tx-name">What was it?</label><input id="tx-name" name="name" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></div>
          <div class="form-row">
            <div class="field"><label for="tx-type">Type</label><select id="tx-type" name="type"><option value="expense">Spending</option><option value="income">Money in</option></select></div>
            <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
          </div>
          <div class="field"><label for="tx-category">Category</label><select id="tx-category" name="category">${options}<option value="income">Income</option></select></div>
          <button class="btn" type="submit">Add to the ledger</button>
          <p class="form-note">Spending is stored as a negative amount; money in as positive. Delete any entry with its Delete button.</p>
        </form>
      </section>
      <section class="card">
        <h2>Filter the ledger</h2>
        <p class="sub">Narrow the list without leaving the page.</p>
        <form id="filter-form">
          <div class="field"><label for="filter-text">Search</label><input id="filter-text" name="q" placeholder="e.g. GreenMart, gas, piano"></div>
          <div class="field"><label for="filter-cat">Category</label><select id="filter-cat" name="category"><option value="">All categories</option>${options}</select></div>
          <button class="btn ghost" type="submit">Filter</button>
          <button class="btn ghost" type="button" data-action="clear-filter">Show all</button>
        </form>
        <p class="form-note" id="filter-status">${list.length} entries shown.</p>
      </section>
    </div>
  </div>`;
}

// ---- Bills ----

export function renderBills() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const options = state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  const billItem = (b) => `<li>
    <span class="who"><strong>${escapeHtml(b.name)}</strong><small>Due day ${b.dueDay} · ${escapeHtml(b.note)}${b.autopay ? ' · autopay' : ''}</small></span>
    <span style="text-align:right">
      <span class="bill-due ${b.paid ? 'paid' : 'soon'}">${money(b.amount)}</span><br>
      <button type="button" class="btn ${b.paid ? 'ghost' : 'secondary'} small" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button>
      <button type="button" class="icon-btn" data-action="delete-bill" data-id="${b.id}" aria-label="Delete ${escapeHtml(b.name)}">Delete</button>
    </span>
  </li>`;

  return `${pageHead(
    'Bills & subscriptions',
    'Everything the household owes this month, in due-date order. Tick each one off as it is paid — nothing slips through the cracks.',
  )}
  <div class="grid main-side">
    <div class="grid" style="gap:18px">
      <section class="card">
        <div class="card-head"><h2>Still to pay · ${unpaid.length}</h2><span class="pill ${unpaid.length ? 'warn' : 'good'}">${money(billsUnpaidTotal())} due</span></div>
        ${unpaid.length === 0
          ? `<p class="empty">All caught up — every bill this month is paid.</p>`
          : `<ul class="clean-list">${unpaid.map(billItem).join('')}</ul>`}
      </section>
      <section class="card">
        <div class="card-head"><h2>Paid · ${paid.length}</h2><span class="pill good">${money(billsPaidTotal())} paid</span></div>
        <ul class="clean-list">${paid.map(billItem).join('')}</ul>
      </section>
    </div>
    <div class="grid" style="gap:18px">
      <section class="card stat">
        <div class="label">Recurring every month</div>
        <div class="value">${money(billsPaidTotal() + billsUnpaidTotal())}</div>
        <p class="note">Across ${state.bills.length} bills and subscriptions. Rent is the big one — ${money(1850)} on the 1st, on autopay.</p>
        <div class="label" style="margin-top:14px">Next up</div>
        <p class="note">${unpaid.length ? `<strong>${escapeHtml(unpaid[0].name)}</strong> — ${money(unpaid[0].amount)} due day ${unpaid[0].dueDay}.` : 'Nothing due. Enjoy the quiet.'}</p>
      </section>
      <section class="card">
        <h2>Add a bill</h2>
        <form id="add-bill-form">
          <div class="field"><label for="bill-name">Bill name</label><input id="bill-name" name="name" required maxlength="80" placeholder="e.g. City water bill"></div>
          <div class="form-row">
            <div class="field"><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
            <div class="field"><label for="bill-day">Due day of month</label><input id="bill-day" name="dueDay" type="number" min="1" max="31" required placeholder="15"></div>
          </div>
          <div class="field"><label for="bill-category">Category</label><select id="bill-category" name="category">${options}</select></div>
          <div class="field"><label for="bill-note">Note</label><input id="bill-note" name="note" maxlength="100" placeholder="e.g. Pay online"></div>
          <button class="btn secondary" type="submit">Add bill</button>
        </form>
      </section>
      <section class="callout"><p><strong>Autopay rule:</strong> rent, the car loan and insurance pay themselves. Everything else gets a calendar reminder three days before it is due.</p></section>
    </div>
  </div>`;
}

// ---- Goals ----

export function renderGoals() {
  const totalSaved = goalsTotalSaved();
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);
  const goalCards = state.goals
    .map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return `<section class="card goal">
        <div class="row-top"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)} · ${pct}%</span></div>
        <div class="meter"><span style="width:${pct}%"></span></div>
        <p>${escapeHtml(g.note)}</p>
        <form class="add-form" data-goal-form="${g.id}">
          <label class="hide-phone" for="contrib-${g.id}" style="align-self:center;font-size:14px">Add $</label>
          <input id="contrib-${g.id}" name="amount" type="number" min="1" step="1" placeholder="50" required aria-label="Amount to add to ${escapeHtml(g.name)}">
          <button class="btn secondary small" type="submit">Add to goal</button>
        </form>
      </section>`;
    })
    .join('');

  return `${pageHead(
    'Savings goals',
    'The fun part: watching the jars fill. Every goal has a target and a monthly habit behind it — add money whenever there is spare.',
  )}
  <div class="grid main-side">
    <div class="grid" style="gap:18px">${goalCards}</div>
    <div class="grid" style="gap:18px">
      <section class="card stat">
        <div class="label">Saved across all goals</div>
        <div class="value">${money(totalSaved)}</div>
        <p class="note">Of ${money(totalTarget)} in targets — ${Math.round((totalSaved / totalTarget) * 100)}% of the way there.</p>
        <div class="label" style="margin-top:14px">This month</div>
        <div class="value">${money(monthSaved(state.month))}</div>
        <p class="note">Moved to savings in November: $500 emergency fund, $200 trip, $150 car fund.</p>
      </section>
      <section class="card">
        <h2>Start a new goal</h2>
        <form id="add-goal-form">
          <div class="field"><label for="goal-name">Goal name</label><input id="goal-name" name="name" required maxlength="60" placeholder="e.g. New washing machine"></div>
          <div class="field"><label for="goal-target">Target amount ($)</label><input id="goal-target" name="target" type="number" min="1" step="1" required placeholder="600"></div>
          <div class="field"><label for="goal-note">Why it matters</label><input id="goal-note" name="note" maxlength="120" placeholder="e.g. Ours is on its last legs"></div>
          <button class="btn" type="submit">Create goal</button>
        </form>
      </section>
      <section class="callout green"><p><strong>Household rule:</strong> birthday money and tax refunds go straight to a goal — never to the fun pot.</p></section>
    </div>
  </div>`;
}

// ---- Reports ----

export function renderReports() {
  const months = [
    { id: '2026-09', label: 'September 2026', short: 'Sep', income: monthIncome('2026-09'), spent: monthSpent('2026-09') },
    { id: '2026-10', label: 'October 2026', short: 'Oct', income: monthIncome('2026-10'), spent: monthSpent('2026-10') },
    { id: '2026-11', label: 'November 2026', short: 'Nov', income: monthIncome('2026-11'), spent: monthSpent('2026-11') },
  ];
  const spent = spentByCategory(CURRENT_MONTH);
  const top = [...state.categories]
    .map((c) => ({ name: c.name, spent: spent[c.id] || 0, planned: c.planned, color: c.color }))
    .sort((a, b) => b.spent - a.spent);
  const topSpent = top[0];
  const overPlan = top.filter((c) => c.spent > c.planned);
  const underPlan = top.filter((c) => c.spent < c.planned * 0.8 && c.planned > 0);
  const income = monthIncome(CURRENT_MONTH);
  const spentTotal = monthSpent(CURRENT_MONTH);
  const saved = monthSaved(CURRENT_MONTH);

  return `${pageHead(
    'Monthly report',
    'Three months of the household in numbers: where the money went, what beat the plan, and what to fix next month.',
  )}
  <div class="grid" style="gap:18px">
    <section class="card">
      <div class="card-head"><h2>Income vs spending — last three months</h2><button type="button" class="btn ghost small" data-action="export-csv">Download ledger (CSV)</button></div>
      <p class="sub">Spending is falling while income holds steady — the plan is working.</p>
      ${trendColumns(months)}
    </section>
    <div class="grid main-side">
      <section class="card">
        <div class="card-head"><h2>November by category</h2><span class="pill">${money(spentTotal)} spent</span></div>
        <table>
          <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th></tr></thead>
          <tbody>
            ${top.map((c) => `<tr>
              <td><span class="swatch" style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c.color}"></span> ${escapeHtml(c.name)}</td>
              <td class="num">${money(c.planned)}</td>
              <td class="num">${money(c.spent)}</td>
              <td class="num ${c.planned - c.spent < 0 ? 'money-out' : ''}">${money(c.planned - c.spent)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </section>
      <div class="grid" style="gap:18px">
        <section class="card">
          <h2>What the numbers say</h2>
          <ul class="tips">
            <li><strong>Biggest pot:</strong> ${escapeHtml(topSpent.name)} at ${money(topSpent.spent)} — rent is fixed, so the lever is elsewhere.</li>
            <li><strong>Over plan:</strong> ${overPlan.length ? overPlan.map((c) => `${escapeHtml(c.name)} (+${money(c.spent - c.planned)})`).join(', ') : 'nothing — every category is inside its plan.'}</li>
            <li><strong>Well under plan:</strong> ${underPlan.length ? underPlan.map((c) => escapeHtml(c.name)).join(', ') : 'no category is far under plan.'} — spare money there can cover the water bill.</li>
            <li><strong>Savings rate:</strong> ${money(saved)} of ${money(income)} income — ${Math.round((saved / income) * 100)}%. The household target is 12%.</li>
            <li><strong>Three-month trend:</strong> spending $5,340 → $5,120 → $4,595.40. The November figure still has two days to run.</li>
          </ul>
        </section>
        <section class="callout"><p><strong>Next month's fix:</strong> groceries ran $44.50 over plan and utilities $31.60 over — the Thanksgiving shop and a cold snap. Cover both from transport's $152.10 slack and the plan balances.</p></section>
      </div>
    </div>
  </div>`;
}
