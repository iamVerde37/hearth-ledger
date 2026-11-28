// Hearth & Ledger — seed data for the demo household.
// All figures are a realistic example the user can edit freely. Nothing here
// is fetched from anywhere: this file is the whole dataset.

export const HOUSEHOLD = {
  name: 'The Alvarez Family',
  members: 'Maya & Jordan, with Sofia (9) and Leo (6)',
  home: 'Rented 3-bedroom house, Maplewood',
  currency: 'USD',
};

export const MONTHS = [
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
];

export const CURRENT_MONTH = '2026-11';

// Past-month summaries (September and October are closed months).
export const MONTH_SUMMARIES = {
  '2026-09': { income: 6950, spent: 5340, saved: 850 },
  '2026-10': { income: 6950, spent: 5120, saved: 850 },
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', tag: 'housing', color: '#1e4d3b', blurb: 'Rent and home insurance', planned: 1850 },
  { id: 'groceries', name: 'Groceries', tag: 'groceries', color: '#c99a2e', blurb: 'Weekly shop and pantry', planned: 720 },
  { id: 'utilities', name: 'Utilities', tag: 'transport', color: '#3f7d8c', blurb: 'Power, water, internet, phones', planned: 310 },
  { id: 'transport', name: 'Transport', tag: 'transport', color: '#3f7d8c', blurb: 'Gas, insurance, bus fare', planned: 420 },
  { id: 'dining', name: 'Dining out', tag: 'dining', color: '#c65d3b', blurb: 'Restaurants and takeout', planned: 260 },
  { id: 'entertainment', name: 'Entertainment', tag: 'fun', color: '#96405f', blurb: 'Movies, streaming, games', planned: 150 },
  { id: 'health', name: 'Health', tag: 'health', color: '#b23a48', blurb: 'Pharmacy, dentist, checkups', planned: 220 },
  { id: 'kids', name: 'Kids & school', tag: 'kids', color: '#5b4a8a', blurb: 'Lunches, lessons, activities', planned: 380 },
  { id: 'clothing', name: 'Clothing', tag: 'groceries', color: '#c99a2e', blurb: 'Clothes and shoes for four', planned: 120 },
  { id: 'subscriptions', name: 'Subscriptions', tag: 'fun', color: '#96405f', blurb: 'Streaming, apps, gym', planned: 68 },
  { id: 'car-loan', name: 'Car loan', tag: 'transport', color: '#3f7d8c', blurb: 'Monthly payment, 14 left', planned: 420 },
  { id: 'misc', name: 'Everything else', tag: 'dining', color: '#c65d3b', blurb: 'Gifts, giving, odds and ends', planned: 180 },
];

// November 2026 transactions. Positive amounts are money in.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', name: 'Rent — Maplewood house', category: 'housing', amount: -1850 },
  { id: 't02', date: '2026-11-01', name: 'GreenMart weekly shop', category: 'groceries', amount: -148.2 },
  { id: 't03', date: '2026-11-02', name: 'Gym membership', category: 'subscriptions', amount: -45 },
  { id: 't04', date: '2026-11-03', name: 'Shell — gas', category: 'transport', amount: -52.4 },
  { id: 't05', date: '2026-11-04', name: 'GreenMart weekly shop', category: 'groceries', amount: -132.75 },
  { id: 't06', date: '2026-11-05', name: 'NorthStar Internet', category: 'utilities', amount: -85 },
  { id: 't07', date: '2026-11-06', name: 'Sunrise Diner — family breakfast', category: 'dining', amount: -46.8 },
  { id: 't08', date: '2026-11-07', name: 'Payday — Maya (school district)', category: 'income', amount: 3150 },
  { id: 't09', date: '2026-11-07', name: 'Kids’ piano lessons', category: 'kids', amount: -160 },
  { id: 't10', date: '2026-11-08', name: 'GreenMart weekly shop', category: 'groceries', amount: -141.9 },
  { id: 't11', date: '2026-11-09', name: 'Streaming bundle', category: 'subscriptions', amount: -23 },
  { id: 't12', date: '2026-11-10', name: 'Car loan payment', category: 'car-loan', amount: -420 },
  { id: 't13', date: '2026-11-11', name: 'City Power & Light', category: 'utilities', amount: -138.6 },
  { id: 't14', date: '2026-11-12', name: 'Pharmacy — Leo’s inhaler', category: 'health', amount: -38.5 },
  { id: 't15', date: '2026-11-13', name: 'Shell — gas', category: 'transport', amount: -48.9 },
  { id: 't16', date: '2026-11-14', name: 'Payday — Jordan (hospital)', category: 'income', amount: 3620 },
  { id: 't17', date: '2026-11-14', name: 'School lunch account — Sofia & Leo', category: 'kids', amount: -120 },
  { id: 't18', date: '2026-11-15', name: 'GreenMart weekly shop', category: 'groceries', amount: -126.4 },
  { id: 't19', date: '2026-11-16', name: 'Mobile phones — family plan', category: 'utilities', amount: -118 },
  { id: 't20', date: '2026-11-17', name: 'Taco truck Tuesday', category: 'dining', amount: -32.5 },
  { id: 't21', date: '2026-11-18', name: 'Movie night — cinema tickets', category: 'entertainment', amount: -54 },
  { id: 't22', date: '2026-11-19', name: 'Dentist — Sofia checkup', category: 'health', amount: -145 },
  { id: 't23', date: '2026-11-20', name: 'Target — winter coats', category: 'clothing', amount: -86.2 },
  { id: 't24', date: '2026-11-21', name: 'Payday — Maya tutoring (side)', category: 'income', amount: 180 },
  { id: 't25', date: '2026-11-21', name: 'GreenMart weekly shop', category: 'groceries', amount: -118.95 },
  { id: 't26', date: '2026-11-22', name: 'Car insurance — monthly', category: 'transport', amount: -122 },
  { id: 't27', date: '2026-11-23', name: 'Pizza night — delivery', category: 'dining', amount: -38.4 },
  { id: 't28', date: '2026-11-24', name: 'Soccer fees — Leo', category: 'kids', amount: -62 },
  { id: 't29', date: '2026-11-25', name: 'Book fair — Sofia', category: 'entertainment', amount: -42 },
  { id: 't30', date: '2026-11-26', name: 'Thanksgiving groceries — GreenMart', category: 'groceries', amount: -96.3 },
  { id: 't31', date: '2026-11-27', name: 'Shell — gas', category: 'transport', amount: -44.6 },
  { id: 't32', date: '2026-11-27', name: 'Birthday gift — Grandma', category: 'misc', amount: -58 },
];

// Recurring bills for the current month. `paid` is the November state;
// the Bills page lets the household tick each one off as it is paid.
export const BILLS = [
  { id: 'b01', name: 'Rent — Maplewood house', category: 'housing', amount: 1850, dueDay: 1, autopay: true, paid: true, note: 'Autopay from checking' },
  { id: 'b02', name: 'Gym membership', category: 'subscriptions', amount: 45, dueDay: 2, autopay: true, paid: true, note: 'Family plan' },
  { id: 'b03', name: 'NorthStar Internet', category: 'utilities', amount: 85, dueDay: 5, autopay: true, paid: true, note: '200 Mbps plan' },
  { id: 'b04', name: 'Streaming bundle', category: 'subscriptions', amount: 23, dueDay: 9, autopay: true, paid: true, note: 'Two services, one bill' },
  { id: 'b05', name: 'Car loan payment', category: 'car-loan', amount: 420, dueDay: 10, autopay: true, paid: true, note: '14 payments left' },
  { id: 'b06', name: 'City Power & Light', category: 'utilities', amount: 138.6, dueDay: 12, autopay: false, paid: true, note: 'Pay online or by check' },
  { id: 'b07', name: 'Mobile phones — family plan', category: 'utilities', amount: 118, dueDay: 16, autopay: true, paid: true, note: 'Three lines' },
  { id: 'b08', name: 'Car insurance — monthly', category: 'transport', amount: 122, dueDay: 22, autopay: true, paid: true, note: 'Full coverage' },
  { id: 'b09', name: 'City water bill', category: 'utilities', amount: 54, dueDay: 30, autopay: false, paid: false, note: 'Due Nov 30 — pay online' },
  { id: 'b10', name: 'Home insurance — quarterly', category: 'housing', amount: 96, dueDay: 30, autopay: false, paid: false, note: 'Due Nov 30 — quarterly premium' },
];

export const GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 12000, saved: 7450, note: 'Six months of essentials. $500 a month, automatic on payday.' },
  { id: 'g02', name: 'Lake Tahoe family trip', target: 2400, saved: 1180, note: 'Summer cabin week. $200 a month — halfway there!' },
  { id: 'g03', name: 'Next car fund', target: 8000, saved: 2350, note: 'Replace the sedan in two years. $150 a month.' },
  { id: 'g04', name: 'Kids’ college jar', target: 15000, saved: 3120, note: 'A little every month, plus birthday money from Grandma.' },
];

// Monthly savings transfers (what the household actually moved to savings).
export const SAVED_THIS_MONTH = 850;
