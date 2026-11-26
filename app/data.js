// Hearth & Ledger — household budget data for the Chen family, November 2026.
// Every total on the site is summed from these records by the views, so the
// dashboard, budgets and report always agree with the transaction list.
'use strict';

const HOUSEHOLD = {
  name: 'The Chen Household',
  members: ['Maya Chen', 'Daniel Chen', 'Leo (9)', 'Nora (6)'],
  monthLabel: 'November 2026',
  currency: 'USD',
  paydayNote: 'Both salaries land on the 1st; the rent goes out the same day.',
};

const CATEGORIES = [
  { id: 'housing',      label: 'Housing',       color: '#0f766e', budget: 2100 },
  { id: 'groceries',    label: 'Groceries',     color: '#65a30d', budget: 650 },
  { id: 'transport',    label: 'Transport',     color: '#0284c7', budget: 260 },
  { id: 'dining',       label: 'Dining Out',    color: '#d97706', budget: 220 },
  { id: 'health',       label: 'Health',        color: '#db2777', budget: 200 },
  { id: 'kids',         label: 'Kids & School', color: '#7c3aed', budget: 180 },
  { id: 'home',         label: 'Home & Garden', color: '#0891b2', budget: 120 },
  { id: 'subscriptions',label: 'Subscriptions', color: '#475569', budget: 45 },
  { id: 'personal',     label: 'Personal Care', color: '#ea580c', budget: 110 },
  { id: 'fun',          label: 'Fun & Gifts',   color: '#c026d3', budget: 90 },
];

// type: 'income' | 'expense'; amount is always positive, the sign comes from type.
const TRANSACTIONS = [
  { date: '2026-11-01', desc: 'Salary — Maya (school district)',        cat: 'income',        type: 'income',  amount: 3940.00, account: 'Joint checking' },
  { date: '2026-11-01', desc: 'Salary — Daniel (freight logistics)',    cat: 'income',        type: 'income',  amount: 3610.00, account: 'Joint checking' },
  { date: '2026-11-01', desc: 'Rent — 14 Willow Lane, November',        cat: 'housing',       type: 'expense', amount: 1850.00, account: 'Joint checking' },
  { date: '2026-11-02', desc: 'GreenMart groceries',                    cat: 'groceries',     type: 'expense', amount: 132.45,  account: 'Joint checking' },
  { date: '2026-11-03', desc: 'Shell fuel — family car',                cat: 'transport',     type: 'expense', amount: 64.20,   account: 'Joint checking' },
  { date: '2026-11-04', desc: 'Noodle House — family dinner',           cat: 'dining',        type: 'expense', amount: 86.50,   account: 'Joint checking' },
  { date: '2026-11-05', desc: 'Pharmacy — prescriptions & vitamins',    cat: 'health',        type: 'expense', amount: 36.90,   account: 'Joint checking' },
  { date: '2026-11-06', desc: 'School lunch cards — Leo & Nora',        cat: 'kids',          type: 'expense', amount: 95.00,   account: 'Joint checking' },
  { date: '2026-11-07', desc: 'GreenMart groceries',                    cat: 'groceries',     type: 'expense', amount: 98.10,   account: 'Joint checking' },
  { date: '2026-11-08', desc: 'Cinema — Saturday matinee, 4 tickets',   cat: 'fun',           type: 'expense', amount: 32.00,   account: 'Joint checking' },
  { date: '2026-11-09', desc: 'Electricity & gas bill — October',       cat: 'housing',       type: 'expense', amount: 146.20,  account: 'Joint checking' },
  { date: '2026-11-10', desc: 'Monthly transit passes x2',              cat: 'transport',     type: 'expense', amount: 88.00,   account: 'Joint checking' },
  { date: '2026-11-11', desc: 'Music streaming — family plan',          cat: 'subscriptions', type: 'expense', amount: 11.99,   account: 'Joint checking' },
  { date: '2026-11-12', desc: 'Freelance design — Maya, logo job',      cat: 'income',        type: 'income',  amount: 420.00,  account: 'Joint checking' },
  { date: '2026-11-12', desc: 'Bookshop — school reading list',         cat: 'kids',          type: 'expense', amount: 48.60,   account: 'Joint checking' },
  { date: '2026-11-13', desc: 'Dentist — Nora check-up & clean',        cat: 'health',        type: 'expense', amount: 120.00,  account: 'Joint checking' },
  { date: '2026-11-14', desc: 'GreenMart groceries — big weekly shop',  cat: 'groceries',     type: 'expense', amount: 156.78,  account: 'Joint checking' },
  { date: '2026-11-15', desc: 'Fibre internet — November',              cat: 'housing',       type: 'expense', amount: 59.99,   account: 'Joint checking' },
  { date: '2026-11-15', desc: 'Video streaming — family',               cat: 'subscriptions', type: 'expense', amount: 15.49,   account: 'Joint checking' },
  { date: '2026-11-16', desc: 'Sushi Go — lunch with grandparents',     cat: 'dining',        type: 'expense', amount: 54.25,   account: 'Joint checking' },
  { date: '2026-11-17', desc: 'Shell fuel — family car',                cat: 'transport',     type: 'expense', amount: 58.40,   account: 'Joint checking' },
  { date: '2026-11-18', desc: 'Haircut — Daniel & Leo',                 cat: 'personal',      type: 'expense', amount: 45.00,   account: 'Joint checking' },
  { date: '2026-11-19', desc: 'Home store — cleaning & laundry stock',  cat: 'home',          type: 'expense', amount: 34.75,   account: 'Joint checking' },
  { date: '2026-11-20', desc: 'GreenMart groceries',                    cat: 'groceries',     type: 'expense', amount: 87.34,   account: 'Joint checking' },
  { date: '2026-11-21', desc: 'Gym — Maya monthly membership',          cat: 'personal',      type: 'expense', amount: 39.00,   account: 'Joint checking' },
  { date: '2026-11-22', desc: 'Burger Barn — kids treat night',         cat: 'dining',        type: 'expense', amount: 42.80,   account: 'Joint checking' },
  { date: '2026-11-23', desc: 'Garden centre — herbs & a lemon tree',   cat: 'home',          type: 'expense', amount: 22.00,   account: 'Joint checking' },
  { date: '2026-11-24', desc: 'Cloud photo storage — family archive',   cat: 'subscriptions', type: 'expense', amount: 2.99,    account: 'Joint checking' },
  { date: '2026-11-25', desc: 'GreenMart groceries — top-up shop',      cat: 'groceries',     type: 'expense', amount: 121.56,  account: 'Joint checking' },
  { date: '2026-11-25', desc: 'Board game — family game night',         cat: 'fun',           type: 'expense', amount: 27.99,   account: 'Joint checking' },
  { date: '2026-11-25', desc: 'Savings account interest',               cat: 'income',        type: 'income',  amount: 18.40,   account: 'Savings' },
];

const GOALS = [
  { id: 'emergency', label: 'Emergency fund',        target: 15000, saved: 11240, note: 'Six months of essentials. Auto-transfer $600 on payday.', due: 'Jun 2027' },
  { id: 'kyoto',     label: 'Family trip to Kyoto',  target: 4200,  saved: 2875,  note: 'Flights for four in cherry-blossom season, booked early.', due: 'Mar 2027' },
  { id: 'education', label: "Kids' education fund",  target: 20000, saved: 8640,  note: '$250 a month since 2023, never skipped a month.',              due: '2034' },
  { id: 'sofa',      label: 'New living-room sofa',  target: 1400,  saved: 960,   note: 'The old one has survived two kids and one cat. Almost there.', due: 'Jan 2027' },
];

const BILLS = [
  { id: 'bill-water',     label: 'Water & sewer',        amount: 48.30,   due: '2026-11-26', status: 'paid',   paidOn: '2026-11-20', autopay: false },
  { id: 'bill-electric',  label: 'Electricity & gas',    amount: 146.20,  due: '2026-11-28', status: 'due',    paidOn: null,         autopay: false },
  { id: 'bill-rent',      label: 'Rent — 14 Willow Lane',amount: 1850.00, due: '2026-12-01', status: 'due',    paidOn: null,         autopay: true },
  { id: 'bill-internet',  label: 'Fibre internet',       amount: 59.99,   due: '2026-12-03', status: 'due',    paidOn: null,         autopay: true },
  { id: 'bill-insurance', label: 'Car insurance',        amount: 212.40,  due: '2026-12-06', status: 'due',    paidOn: null,         autopay: false },
  { id: 'bill-phone',     label: 'Mobile phones x2',     amount: 74.00,   due: '2026-12-10', status: 'due',    paidOn: null,         autopay: true },
];

// Closed months, kept for the report's six-month view. November is computed
// live from TRANSACTIONS and appended by the report view.
const HISTORY = [
  { month: 'June',      income: 7650.00, expenses: 3920.00 },
  { month: 'July',      income: 7720.00, expenses: 4105.00 },
  { month: 'August',    income: 7890.00, expenses: 4380.00 },
  { month: 'September', income: 7810.00, expenses: 3965.00 },
  { month: 'October',   income: 7955.00, expenses: 4120.00 },
];

const TIPS = [
  'Groceries are $53.77 under budget with five days left — move the surplus to the Kyoto trip fund.',
  'Dining out is at 83% of its cap. Two more family dinners fit; a third would tip it over.',
  'The car insurance bill on Dec 6 is not on autopay — it is the one bill this month that needs a manual payment.',
  'Savings rate is running at 55% because November had no big repairs. October, with the car service, was 48%.',
];
