// ---------- Data ----------
// { habits: [{ id, text }],
//   days: { "YYYY-MM-DD": { done: [habitId], score: 0-100, journal: "" } } }
// Each day keeps its own score, so editing habits never changes past days.
const KEY = 'ryy-journey';

const DEFAULT_HABITS = [
  'CEO hour: 1–2h on the most important task (English brand or learning offers)',
  'Post English content',
  'Learn & test offers (note 1 offer idea, read DMs/comments, or do 1 mentor lesson)',
  'Check my numbers (English followers/engagement + Vietnamese stream and brand deal income)',
  'Delegate Vietnamese stream ops and brand deals to Team Ryy',
  'Say “no” to deals or tasks that pull me off my goal',
  'Invest in myself (learn, train, practice English)',
];

const PROMPTS = [
  'Future Me checks her numbers before she checks her notifications.',
  'Future Me does the most important task first, while the day is still quiet.',
  'Future Me posts it at 80% perfect and learns from what happens.',
  'Future Me asks her audience what they struggle with, then listens.',
  'Future Me says no kindly, quickly, and without a long explanation.',
  'Future Me hands over the task and trusts her team to finish it.',
  'Future Me speaks English out loud today, mistakes included.',
  'Future Me writes down the offer idea before it disappears.',
  'Future Me protects her CEO hour like a meeting with her biggest client.',
  'Future Me keeps the small promise, especially on a tired day.',
  'Future Me trains her body because her energy runs the business.',
  'Future Me replies to one follower as if they were her first customer.',
  'Future Me looks at a bad number with curiosity, not shame.',
  'Future Me finishes one thing before she starts the next.',
  'Future Me asks: does this bring me closer to $1M, or just keep me busy?',
  'Future Me talks to creators she admires as an equal.',
  'Future Me charges for the value she gives, and says the price calmly.',
  'Future Me takes a real break, walks her dog, and comes back clear.',
  'Future Me missed yesterday, so she shows up today. She never misses twice.',
  'Future Me tests a small offer before she builds a big one.',
  'Future Me ends the day by choosing tomorrow’s most important task.',
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return saved;
  } catch {}
  return {
    habits: DEFAULT_HABITS.map((text, i) => ({ id: 'h' + (i + 1), text })),
    days: {},
  };
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    $('warning').hidden = false;
  }
}

// ---------- Today ----------
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const state = load();
let today; // the date key currently on screen

const getDay = () => state.days[today] ?? { done: [], score: 0, journal: '' };

function updateDay(changes) {
  const day = { ...getDay(), ...changes };
  const done = state.habits.filter(h => day.done.includes(h.id)).length;
  day.score = state.habits.length ? Math.round((done / state.habits.length) * 100) : 0;
  state.days[today] = day;
  save();
}

function renderScore() {
  const { done, score } = getDay();
  const count = state.habits.filter(h => done.includes(h.id)).length;
  $('percent').textContent = score + '%';
  $('count').textContent = `${count} of ${state.habits.length} done`;
  $('sky').style.setProperty('--p', score / 100);
}

function renderHabits() {
  const { done } = getDay();
  $('habits').replaceChildren(...state.habits.map(h => {
    const box = Object.assign(document.createElement('input'), {
      type: 'checkbox', id: h.id, checked: done.includes(h.id),
    });
    const label = document.createElement('label');
    label.append(box, h.text);
    const li = document.createElement('li');
    li.append(label);
    return li;
  }));
}

function renderToday() {
  const now = new Date();
  today = dateKey(now);
  $('date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const dayNumber = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
  $('promptText').textContent = PROMPTS[dayNumber % PROMPTS.length];
  $('journal').value = getDay().journal;
  renderHabits();
  renderScore();
}

$('habits').addEventListener('change', e => {
  const { done } = getDay();
  const { id, checked } = e.target;
  updateDay({ done: checked ? [...done, id] : done.filter(x => x !== id) });
  renderScore();
});

$('journal').addEventListener('input', e => updateDay({ journal: e.target.value }));

// A phone keeps the app open overnight: start the new day when it comes back.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && dateKey(new Date()) !== today) renderToday();
});

// ---------- Edit habits ----------
function addRow(habit = { id: 'h' + Date.now(), text: '' }) {
  const row = document.createElement('div');
  row.className = 'row';
  row.dataset.id = habit.id;
  const text = Object.assign(document.createElement('textarea'), { rows: 2, value: habit.text, ariaLabel: 'Habit' });
  const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Delete' });
  remove.onclick = () => row.remove();
  row.append(text, remove);
  $('rows').append(row);
  return text;
}

function showEditor(open) {
  $('editor').hidden = !open;
  $('habits').hidden = $('edit').hidden = open;
}

$('edit').onclick = () => {
  $('rows').replaceChildren();
  state.habits.forEach(addRow);
  showEditor(true);
};
$('add').onclick = () => addRow().focus();
$('cancel').onclick = () => showEditor(false);
$('editor').onsubmit = e => {
  e.preventDefault();
  state.habits = [...$('rows').children]
    .map(row => ({ id: row.dataset.id, text: row.querySelector('textarea').value.trim() }))
    .filter(h => h.text);
  updateDay({}); // recalculates today's score and saves
  renderHabits();
  renderScore();
  showEditor(false);
};

renderToday();
