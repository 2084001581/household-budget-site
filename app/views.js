// Hearth & Ledger — the six views and their working controls. State lives
// here in memory: adding a transaction, nudging a budget, contributing to a
// goal or marking a bill paid all update the same state and re-render, so
// every page stays consistent with every other.
'use strict';

const state = {
  txns: TRANSACTIONS.slice(),
  budgets: Object.fromEntries(CATEGORIES.map(c => [c.id, c.budget])),
  goals: GOALS.map(g => ({ ...g })),
  bills: BILLS.map(b => ({ ...b })),
  filter: 'all',
  query: '',
  reportMonths: 6,
  hideAmounts: false,
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function show(n) {
  return state.hideAmounts ? '••••••' : money(n);
}

function navHead(title, sub) {
  return '<div class="page-head"><h1>' + title + '</h1><p>' + sub + '</p></div>';
}

/* ---------------- Dashboard ---------------- */

function dashboardView() {
  const income = totalIncome(state.txns);
  const spent = totalExpenses(state.txns);
  const left = income - spent;
  const rate = pct(spent, income);
  const savedRate = Math.round((1 - spent / income) * 1000) / 10;
  const byCat = spentByCategory(state.txns);
  const upcoming = state.bills.filter(b => b.status === 'due');
  const dueSoon = upcoming.reduce((s, b) => s + b.amount, 0);

  const legend = CATEGORIES.map(c => {
    const v = byCat[c.id] || 0;
    if (!v) return '';
    return '<li><span class="dot" style="background:' + c.color + '"></span>' + c.label +
      '<span class="legend-value">' + money(v) + ' · ' + pct(v, spent) + '%</span></li>';
  }).join('');

  const budgetRows = CATEGORIES.map(c => {
    const v = byCat[c.id] || 0, b = state.budgets[c.id];
    return '<div class="mini-row"><span class="mini-label">' + c.label + '</span>' +
      progressBar(v, b, c.color) +
      '<span class="mini-value">' + money(v) + ' / ' + moneyShort(b) + '</span></div>';
  }).join('');

  const billRows = upcoming.slice(0, 4).map(b =>
    '<li><span>' + b.label + '</span><span class="bill-side">' + money(b.amount) + ' · due ' + b.due.slice(5) + '</span></li>').join('');

  const goalRows = state.goals.map(g =>
    '<div class="mini-row"><span class="mini-label">' + g.label + '</span>' + progressBar(g.saved, g.target, '#0f766e') +
    '<span class="mini-value">' + pct(g.saved, g.target) + '%</span></div>').join('');

  const tips = TIPS.map(t => '<li>' + t + '</li>').join('');

  return navHead('November at a glance', HOUSEHOLD.name + ' · ' + HOUSEHOLD.members.join(', ') + '. ' + HOUSEHOLD.paydayNote) +
    '<section class="cards">' +
      '<article class="card stat"><h2>Money in</h2><p class="stat-value">' + show(income) + '</p><p class="stat-note">2 salaries, 1 freelance job, interest</p></article>' +
      '<article class="card stat"><h2>Money out</h2><p class="stat-value">' + show(spent) + '</p><p class="stat-note">' + rate + '% of income spent so far</p></article>' +
      '<article class="card stat"><h2>Left to allocate</h2><p class="stat-value">' + show(left) + '</p><p class="stat-note">Before December bills of ' + money(dueSoon) + '</p></article>' +
      '<article class="card stat"><h2>Savings rate</h2><p class="stat-value">' + savedRate + '%</p><p class="stat-note">Household target: 40% every month</p></article>' +
    '</section>' +
    '<p class="toolbar"><button id="toggle-amounts" class="btn ghost">' + (state.hideAmounts ? 'Show amounts' : 'Hide amounts') + '</button>' +
    ' <a class="btn" href="#/transactions">Add a transaction</a> <a class="btn ghost" href="#/report">See the monthly report</a></p>' +
    '<section class="grid-2">' +
      '<article class="card"><h2>Where the money went</h2><div class="donut-wrap">' + donutChart(byCat, 210) + '<ul class="legend">' + legend + '</ul></div></article>' +
      '<article class="card"><h2>Budgets snapshot</h2>' + budgetRows + '<p class="card-foot"><a href="#/budgets">Open all category budgets →</a></p></article>' +
    '</section>' +
    '<section class="grid-2">' +
      '<article class="card"><h2>Coming bills</h2><ul class="plain-list">' + billRows + '</ul><p class="card-foot"><a href="#/bills">Open bills &amp; reminders →</a></p></article>' +
      '<article class="card"><h2>Savings goals</h2>' + goalRows + '<p class="card-foot"><a href="#/goals">Open savings goals →</a></p></article>' +
    '</section>' +
    '<article class="card"><h2>Worth knowing</h2><ul class="tips">' + tips + '</ul></article>';
}

function bindDashboard() {
  const btn = document.getElementById('toggle-amounts');
  if (btn) btn.addEventListener('click', () => { state.hideAmounts = !state.hideAmounts; render(); });
}

/* ---------------- Transactions ---------------- */

function filteredTxns() {
  return state.txns.filter(t => {
    if (state.filter !== 'all' && t.cat !== state.filter) return false;
    if (state.query && !t.desc.toLowerCase().includes(state.query.toLowerCase())) return false;
    return true;
  }).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
}

function transactionsView() {
  const chips = ['all'].concat(CATEGORIES.map(c => c.id)).concat(['income']).map(id => {
    const label = id === 'all' ? 'All' : id === 'income' ? 'Income' : categoryById(id).label;
    return '<button class="chip' + (state.filter === id ? ' on' : '') + '" data-filter="' + id + '">' + label + '</button>';
  }).join('');

  const rows = filteredTxns().map(t => {
    const c = t.type === 'income' ? { label: 'Income', color: '#0f766e' } : categoryById(t.cat);
    return '<tr><td>' + t.date.slice(5) + '</td><td>' + esc(t.desc) + '</td>' +
      '<td><span class="tag" style="border-color:' + c.color + ';color:' + c.color + '">' + c.label + '</span></td>' +
      '<td>' + t.account + '</td>' +
      '<td class="num ' + (t.type === 'income' ? 'in' : 'out') + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</td></tr>';
  }).join('');

  const shown = filteredTxns();
  const inSum = sumBy(shown.filter(t => t.type === 'income'), t => t.amount);
  const outSum = sumBy(shown.filter(t => t.type === 'expense'), t => t.amount);
  const catOptions = CATEGORIES.map(c => '<option value="' + c.id + '">' + c.label + '</option>').join('');

  return navHead('Transactions', 'Every payment in and out of the joint account for November 2026. Filter, search, or add one — the dashboard and budgets update with it.') +
    '<div class="chips" id="filter-chips">' + chips + '</div>' +
    '<p class="toolbar"><input id="txn-search" type="search" placeholder="Search descriptions, e.g. GreenMart" value="' + esc(state.query) + '" aria-label="Search transactions"></p>' +
    '<article class="card"><div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th class="num">Amount</th></tr></thead><tbody>' +
    (rows || '<tr><td colspan="5">Nothing matches that search.</td></tr>') +
    '</tbody></table></div><p class="table-total">Showing ' + shown.length + ' entries · in ' + money(inSum) + ' · out ' + money(outSum) + '</p></article>' +
    '<article class="card"><h2>Add a transaction</h2>' +
    '<form id="add-txn" class="form-grid">' +
      '<label>Date <input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>Description <input type="text" name="desc" placeholder="e.g. Farmers market" required></label>' +
      '<label>Category <select name="cat">' + catOptions + '<option value="income">Income</option></select></label>' +
      '<label>Amount $ <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<button class="btn" type="submit">Add transaction</button>' +
    '</form><p class="form-note">Pick the Income category to record money in; anything else counts as spending in that category.</p></article>';
}

function bindTransactions() {
  document.getElementById('filter-chips').addEventListener('click', e => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    state.filter = b.dataset.filter;
    render();
  });
  const search = document.getElementById('txn-search');
  search.addEventListener('input', () => {
    state.query = search.value;
    const pos = search.selectionStart;
    render();
    const again = document.getElementById('txn-search');
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  document.getElementById('add-txn').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const cat = String(f.get('cat'));
    const amount = Number(f.get('amount'));
    if (!amount || amount <= 0) return;
    state.txns.push({
      date: String(f.get('date')) || '2026-11-26',
      desc: String(f.get('desc')).trim() || 'Untitled',
      cat: cat,
      type: cat === 'income' ? 'income' : 'expense',
      amount: Math.round(amount * 100) / 100,
      account: 'Joint checking',
    });
    state.filter = 'all';
    state.query = '';
    render();
  });
}

/* ---------------- Budgets ---------------- */

function budgetsView() {
  const byCat = spentByCategory(state.txns);
  const rows = CATEGORIES.map(c => {
    const spent = byCat[c.id] || 0, budget = state.budgets[c.id], left = budget - spent;
    const status = left < 0 ? '<span class="pill bad">Over by ' + money(-left) + '</span>'
      : pct(spent, budget) >= 85 ? '<span class="pill warn">' + money(left) + ' left — close</span>'
      : '<span class="pill ok">' + money(left) + ' left</span>';
    return '<article class="card budget-row"><div class="budget-head"><h2><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</h2>' + status + '</div>' +
      progressBar(spent, budget, c.color) +
      '<p class="budget-nums">Spent <strong>' + money(spent) + '</strong> of <strong>' + money(budget) + '</strong> (' + pct(spent, budget) + '%)</p>' +
      '<p class="budget-actions"><button class="btn small ghost" data-budget="' + c.id + '" data-delta="-25">− $25</button>' +
      ' <button class="btn small ghost" data-budget="' + c.id + '" data-delta="25">+ $25</button></p></article>';
  }).join('');
  const totalBudget = sumBy(Object.values(state.budgets), v => v);
  const totalSpent = totalExpenses(state.txns);
  return navHead('Category budgets', 'Monthly caps for November. Nudge a cap with the buttons and the bars, the dashboard and this page all follow. Total caps ' + money(totalBudget) + ' against ' + money(totalSpent) + ' spent.') +
    '<p class="toolbar"><button id="reset-budgets" class="btn ghost">Reset all caps to the November plan</button></p>' +
    '<section class="budget-list">' + rows + '</section>';
}

function bindBudgets() {
  document.querySelectorAll('[data-budget]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.budget;
      state.budgets[id] = Math.max(25, state.budgets[id] + Number(btn.dataset.delta));
      render();
    });
  });
  document.getElementById('reset-budgets').addEventListener('click', () => {
    state.budgets = Object.fromEntries(CATEGORIES.map(c => [c.id, c.budget]));
    render();
  });
}

/* ---------------- Goals ---------------- */

function goalsView() {
  const cards = state.goals.map(g => {
    const left = g.target - g.saved;
    return '<article class="card goal"><h2>' + g.label + '</h2>' +
      '<p class="goal-amounts"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + money(left) + ' to go</p>' +
      progressBar(g.saved, g.target, '#0f766e') +
      '<p class="goal-meta">' + pct(g.saved, g.target) + '% there · target date ' + g.due + '</p>' +
      '<p>' + g.note + '</p>' +
      '<p><button class="btn small" data-goal="' + g.id + '">Contribute $50</button></p></article>';
  }).join('');
  const saved = sumBy(state.goals, g => g.saved);
  const target = sumBy(state.goals, g => g.target);
  return navHead('Savings goals', 'Four pots the household feeds before it spends on extras. Saved so far ' + money(saved) + ' of ' + money(target) + ' across all goals. Contribute $50 moves real money in this planner and the bars update.') +
    '<section class="grid-2">' + cards + '</section>';
}

function bindGoals() {
  document.querySelectorAll('[data-goal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = state.goals.find(x => x.id === btn.dataset.goal);
      if (g) g.saved = Math.min(g.target, g.saved + 50);
      render();
    });
  });
}

/* ---------------- Bills ---------------- */

function billsView() {
  const rows = state.bills.map(b => {
    const paid = b.status === 'paid';
    return '<article class="card bill-row"><div><h2>' + b.label + '</h2>' +
      '<p class="bill-meta">Due ' + b.due + (b.autopay ? ' · autopay on' : ' · manual payment') + (paid && b.paidOn ? ' · paid ' + b.paidOn : '') + '</p></div>' +
      '<div class="bill-right"><p class="bill-amount">' + money(b.amount) + '</p>' +
      (paid ? '<span class="pill ok">Paid</span> <button class="btn small ghost" data-bill="' + b.id + '">Undo</button>'
            : '<span class="pill warn">Due</span> <button class="btn small" data-bill="' + b.id + '">Mark paid</button>') +
      '</div></article>';
  }).join('');
  const due = state.bills.filter(b => b.status === 'due');
  const dueTotal = sumBy(due, b => b.amount);
  return navHead('Bills & reminders', due.length + ' bills still to pay, totalling ' + money(dueTotal) + ' before December 10. Marking one paid updates this total and the dashboard.') +
    '<section class="bill-list">' + rows + '</section>' +
    '<article class="card"><h2>How the household handles bills</h2><p>Rent, internet and phones are on autopay from the joint checking account. Electricity and car insurance are paid by hand on purpose — the amounts change, and Maya checks the meter reading and the renewal quote before paying. Anything not paid three days before its due date gets a paper note on the fridge.</p></article>';
}

function bindBills() {
  document.querySelectorAll('[data-bill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = state.bills.find(x => x.id === btn.dataset.bill);
      if (!b) return;
      if (b.status === 'paid') { b.status = 'due'; b.paidOn = null; }
      else { b.status = 'paid'; b.paidOn = '2026-11-26'; }
      render();
    });
  });
}

/* ---------------- Report ---------------- */

function reportView() {
  const nov = { month: 'November', income: totalIncome(state.txns), expenses: totalExpenses(state.txns) };
  const all = HISTORY.concat([nov]);
  const shown = all.slice(-state.reportMonths);
  const rows = shown.map(h =>
    '<tr><td>' + h.month + ' 2026</td><td class="num">' + money(h.income) + '</td><td class="num">' + money(h.expenses) + '</td>' +
    '<td class="num in">' + money(h.income - h.expenses) + '</td><td class="num">' + Math.round((1 - h.expenses / h.income) * 1000) / 10 + '%</td></tr>').join('');
  const byCat = spentByCategory(state.txns);
  const spent = totalExpenses(state.txns);
  const catRows = CATEGORIES.map(c => {
    const v = byCat[c.id] || 0;
    return '<tr><td><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</td><td class="num">' + money(v) + '</td><td class="num">' + pct(v, spent) + '%</td><td class="num">' + money(state.budgets[c.id]) + '</td></tr>';
  }).join('');
  return navHead('Monthly report', 'Six months of the household in one view. November is summed live from the transaction list; earlier months are closed and locked.') +
    '<p class="toolbar"><button class="btn small' + (state.reportMonths === 3 ? '' : ' ghost') + '" data-months="3">Last 3 months</button>' +
    ' <button class="btn small' + (state.reportMonths === 6 ? '' : ' ghost') + '" data-months="6">Last 6 months</button>' +
    ' <button class="btn small ghost" id="print-report">Print this report</button></p>' +
    '<article class="card"><h2>Income vs spending</h2>' + cashflowChart(shown, 640, 260) +
    '<p class="legend-line"><span class="dot" style="background:#0f766e"></span> Income <span class="dot" style="background:#d97706"></span> Expenses</p></article>' +
    '<article class="card"><div class="table-wrap"><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Expenses</th><th class="num">Kept</th><th class="num">Savings rate</th></tr></thead><tbody>' + rows + '</tbody></table></div></article>' +
    '<article class="card"><h2>November by category</h2><div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget cap</th></tr></thead><tbody>' + catRows + '</tbody></table></div>' +
    '<p>The household kept ' + money(nov.income - nov.expenses) + ' in November — the best month since June — because there were no repairs and the freelance job landed. The plan for the surplus: $600 to the emergency fund on December 1, $300 to the Kyoto trip, and the rest stays in checking as the December bills buffer.</p></article>';
}

function bindReport() {
  document.querySelectorAll('[data-months]').forEach(btn => {
    btn.addEventListener('click', () => { state.reportMonths = Number(btn.dataset.months); render(); });
  });
  document.getElementById('print-report').addEventListener('click', () => window.print());
}

const VIEWS = {
  '/': { html: dashboardView, bind: bindDashboard },
  '/transactions': { html: transactionsView, bind: bindTransactions },
  '/budgets': { html: budgetsView, bind: bindBudgets },
  '/goals': { html: goalsView, bind: bindGoals },
  '/bills': { html: billsView, bind: bindBills },
  '/report': { html: reportView, bind: bindReport },
};
