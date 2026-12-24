// ---------- Data ----------
// { habits: [{ id, text }],
//   days: { "YYYY-MM-DD": { done: [habitId], score: 0-100, journal: "" } },
//   vision: { identity, revenue,
//             stages: [{ title, goal, doneWhen, milestones: [{ id, text, done }] }] },
//   scenes: [{ id, text }], stories: { "YYYY-MM-DD": text }, speed: 0.85 }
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

const DEFAULT_STAGES = [
  {
    title: 'Stage 1: Build the English brand',
    goal: 'Post English content consistently, grow and engage an audience, and learn what they struggle with.',
    doneWhen: 'I have posted in English for 90 days, and I can name the 3 problems my audience asks about most.',
    milestones: [
      'Choose one main topic and one main English platform',
      'Post English content for 30 days without missing twice in a row',
      'Reach my first 1,000 English followers',
      'Have 20 real conversations in DMs or comments',
      'Write down the top 5 problems my audience struggles with',
    ],
  },
  {
    title: 'Stage 2: Validate the first offer',
    goal: 'Turn audience problems into a small offer, and get my first buyers and testimonials.',
    doneWhen: '10 people have paid for my offer, and 3 of them gave me a testimonial.',
    milestones: [
      'Pick one problem to solve',
      'Write a one-page offer: who it is for, the result, the price',
      'Show the offer to 10 people and note what they say',
      'Get my first buyer',
      'Collect 3 testimonials',
      'Improve the offer from buyer feedback',
    ],
  },
  {
    title: 'Stage 3: Scale to $1M',
    goal: 'Build a product ladder, email list, partnerships, systems, and team.',
    doneWhen: 'My digital products have made $1,000,000 in total.',
    milestones: [
      'Build a product ladder: starter, main, and premium offer',
      'Grow an email list of 10,000 people',
      'Launch with my first partner',
      'Write a simple system for every task that repeats',
      'Build a team that runs the business day to day',
    ],
  },
];

function load() {
  const defaults = {
    habits: DEFAULT_HABITS.map((text, i) => ({ id: 'h' + (i + 1), text })),
    days: {},
    scenes: DEFAULT_SCENES.map((text, i) => ({ id: 'c' + (i + 1), text })),
    stories: {},
    speed: 0.85,
    vision: {
      identity: 'I am an entrepreneur who built a $1M digital product business. I keep my promises to myself.',
      revenue: 0,
      stages: DEFAULT_STAGES.map((stage, s) => ({
        ...stage,
        milestones: stage.milestones.map((text, m) => ({ id: `s${s + 1}m${m + 1}`, text, done: false })),
      })),
    },
  };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return defaults;
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    $('warning').hidden = false;
  }
}

const $ = id => document.getElementById(id);
const state = load();

// ---------- Shared lists ----------
function renderChecklist(ul, items, isDone) {
  ul.replaceChildren(...items.map(item => {
    const box = Object.assign(document.createElement('input'), {
      type: 'checkbox', id: item.id, checked: isDone(item),
    });
    const label = document.createElement('label');
    label.append(box, item.text);
    const li = document.createElement('li');
    li.append(label);
    return li;
  }));
}

// One editable line with Up, Down and Delete. Nothing is stored until the form is saved.
function addRow(rows, item = { id: 'n' + Date.now(), text: '' }) {
  const row = document.createElement('div');
  row.className = 'row';
  row.dataset.id = item.id;
  const text = Object.assign(document.createElement('textarea'), { rows: 2, value: item.text, ariaLabel: 'Text' });
  const button = (name, action) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
    b.onclick = () => { action(); b.focus(); };
    return b;
  };
  row.append(
    text,
    button('Up', () => row.previousElementSibling?.before(row)),
    button('Down', () => row.nextElementSibling?.after(row)),
    button('Delete', () => row.remove()),
  );
  rows.append(row);
  return text;
}

const readRows = rows => [...rows.children]
  .map(row => ({ id: row.dataset.id, text: row.querySelector('textarea').value.trim() }))
  .filter(item => item.text);

// Swaps a list for its edit form. onSave gets the new items.
function bindListEditor({ list, editButton, form, getItems, onSave }) {
  const rows = form.querySelector('.rows');
  const show = open => {
    form.hidden = !open;
    list.hidden = editButton.hidden = open;
  };
  editButton.onclick = () => {
    rows.replaceChildren();
    getItems().forEach(item => addRow(rows, item));
    show(true);
  };
  form.querySelector('.add').onclick = () => addRow(rows).focus();
  form.querySelector('.cancel').onclick = () => show(false);
  form.onsubmit = e => {
    e.preventDefault();
    onSave(readRows(rows));
    show(false);
  };
}

const longDate = date => date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// ---------- Today ----------
const pad = n => String(n).padStart(2, '0');
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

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
  renderChecklist($('habits'), state.habits, h => done.includes(h.id));
}

function renderToday() {
  const now = new Date();
  today = dateKey(now);
  $('date').textContent = longDate(now);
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
  if (!document.hidden && dateKey(new Date()) !== today) {
    renderToday();
    openTodaysStory();
  }
});

bindListEditor({
  list: $('habits'), editButton: $('edit'), form: $('editor'),
  getItems: () => state.habits,
  onSave: items => {
    state.habits = items;
    updateDay({}); // recalculates today's score and saves
    renderHabits();
    renderScore();
  },
});

// ---------- Vision & Plan ----------
const { vision } = state;
const GOAL = 1000000;

function renderIdentity() {
  $('identity').textContent = vision.identity;
}

function showIdentityEditor(open) {
  $('identityEditor').hidden = !open;
  $('identity').hidden = $('identityEdit').hidden = open;
}

$('identityEdit').onclick = () => {
  $('identityText').value = vision.identity;
  showIdentityEditor(true);
};
$('identityCancel').onclick = () => showIdentityEditor(false);
$('identityEditor').onsubmit = e => {
  e.preventDefault();
  vision.identity = $('identityText').value.trim() || vision.identity;
  save();
  renderIdentity();
  showIdentityEditor(false);
};

function renderRevenue() {
  const percent = (vision.revenue / GOAL) * 100;
  $('earned').textContent = '$' + vision.revenue.toLocaleString('en-US');
  $('earnedPercent').textContent = percent.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '% of $1,000,000';
  $('revenueBar').value = vision.revenue;
}

$('revenue').addEventListener('input', e => {
  vision.revenue = Math.max(0, e.target.valueAsNumber || 0);
  save();
  renderRevenue();
});

function createStage(stage) {
  const el = $('stageTemplate').content.cloneNode(true).firstElementChild;
  const find = selector => el.querySelector(selector);
  const form = find('form');
  const rows = find('.rows');
  const fields = ['title', 'goal', 'doneWhen'];

  const renderProgress = () => {
    const total = stage.milestones.length;
    const done = stage.milestones.filter(m => m.done).length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    find('.percent').textContent = percent + '%';
    find('.count').textContent = `${done} of ${total} milestones`;
    find('progress').value = percent;
  };
  const render = () => {
    find('h2').textContent = stage.title;
    find('.goal').textContent = stage.goal;
    find('.doneWhen span').textContent = stage.doneWhen;
    renderChecklist(find('ul'), stage.milestones, m => m.done);
    renderProgress();
  };
  const showForm = open => {
    form.hidden = !open;
    find('.view').hidden = open;
    el.scrollIntoView({ block: 'nearest' });
  };

  find('ul').addEventListener('change', e => {
    stage.milestones.find(m => m.id === e.target.id).done = e.target.checked;
    save();
    renderProgress();
  });
  find('.edit').onclick = () => {
    fields.forEach(name => { form.elements[name].value = stage[name]; });
    rows.replaceChildren();
    stage.milestones.forEach(m => addRow(rows, m));
    showForm(true);
  };
  find('.add').onclick = () => addRow(rows).focus();
  find('.cancel').onclick = () => showForm(false);
  form.onsubmit = e => {
    e.preventDefault();
    fields.forEach(name => { stage[name] = form.elements[name].value.trim(); });
    stage.milestones = readRows(rows).map(row => ({
      ...row,
      done: stage.milestones.some(m => m.id === row.id && m.done),
    }));
    save();
    render();
    showForm(false);
  };

  render();
  return el;
}

// ---------- Manifest ----------
let storyKey; // the date key of the story on screen
let sentences = []; // its <span> elements, one per sentence

function openStory(key) {
  stopSpeech();
  position = 0;
  storyKey = key;
  $('storyDate').textContent = longDate(new Date(key + 'T00:00'));
  $('rewrite').hidden = key !== today;
  $('story').replaceChildren(...state.stories[key].split(/\n\s*\n/).map(text => {
    const p = document.createElement('p');
    for (const part of text.match(/.+?[.!?…]+["”’)]*(?=\s|$)|.+$/gm) ?? []) {
      const span = document.createElement('span');
      span.textContent = part.trim();
      p.append(span, ' ');
    }
    return p;
  }));
  sentences = [...$('story').querySelectorAll('span')];
  $('stories').replaceChildren(...Object.keys(state.stories).sort().reverse().map(k => {
    const button = Object.assign(document.createElement('button'), {
      type: 'button', textContent: longDate(new Date(k + 'T00:00')) + (k === today ? ' (today)' : ''),
      ariaCurrent: k === key ? 'true' : null,
    });
    button.onclick = () => { openStory(k); scrollTo(0, 0); };
    const li = document.createElement('li');
    li.append(button);
    return li;
  }));
}

async function newStory() {
  const key = today;
  state.stories[key] = await writeStory({ vision, scenes: state.scenes });
  save();
  openStory(key);
}

function openTodaysStory() {
  if (state.stories[today]) openStory(today);
  else newStory();
}

$('rewrite').onclick = async () => {
  await newStory();
  scrollTo(0, 0);
};

function renderScenes() {
  $('scenes').replaceChildren(...state.scenes.map(scene =>
    Object.assign(document.createElement('li'), { textContent: scene.text })));
}

bindListEditor({
  list: $('scenes'), editButton: $('scenesEdit'), form: $('scenesEditor'),
  getItems: () => state.scenes,
  onSave: items => {
    state.scenes = items;
    save();
    renderScenes();
  },
});

// ---------- Reading aloud ----------
// Sentences are spoken one at a time. That gives real pauses between them, and
// a pause that works on Android, where speechSynthesis.pause() does not.
const speech = window.speechSynthesis;
const SOFT_VOICES = ['Ava', 'Samantha', 'Allison', 'Serena', 'Jenny', 'Aria', 'Sonia', 'Karen', 'Moira', 'Zira', 'Female', 'Google US English'];
let position = 0; // index of the next sentence to speak
let playing = false;
let run = 0; // changes on every start and stop, so late events are ignored
let timer;
let utterance; // kept here because some browsers drop an unreferenced one

function pickVoice() {
  const english = speech.getVoices().filter(v => /^en\b/i.test(v.lang));
  for (const name of SOFT_VOICES) {
    const voice = english.find(v => new RegExp(`\\b${name}\\b`, 'i').test(v.name));
    if (voice) return voice;
  }
  return english[0];
}

const spoken = text => text.replace(/\bRyy\b/gi, 'Ree').replace(/\$(\d+)M\b/g, '$1 million dollar');

function pauseAfter(span) {
  if (/^(breathe|hold)\b/i.test(span.textContent)) return 2500;
  return span.parentElement.lastElementChild === span ? 1300 : 600;
}

function showPlayer() {
  $('play').textContent = playing ? 'Pause' : position ? 'Resume' : 'Play';
  sentences.forEach((span, i) => span.classList.toggle('speaking', playing && i === position));
}

function stopSpeech() {
  run++;
  playing = false;
  clearTimeout(timer);
  speech?.cancel();
  showPlayer();
}

function speakNext() {
  if (position >= sentences.length) {
    position = 0;
    stopSpeech();
    return;
  }
  const current = run;
  const span = sentences[position];
  const voice = pickVoice();
  utterance = new SpeechSynthesisUtterance(spoken(span.textContent));
  utterance.lang = voice?.lang ?? 'en-US';
  if (voice) utterance.voice = voice;
  utterance.rate = state.speed;
  utterance.onend = () => {
    if (current !== run) return;
    timer = setTimeout(() => {
      position++;
      speakNext();
    }, pauseAfter(span));
  };
  utterance.onerror = () => {
    if (current !== run) return;
    stopSpeech();
    $('speechError').hidden = false;
  };
  showPlayer();
  speech.speak(utterance);
}

function play() {
  stopSpeech();
  $('speechError').hidden = true;
  playing = true;
  speakNext();
}

$('play').onclick = () => (playing ? stopSpeech() : play());
$('restart').onclick = () => {
  position = 0;
  play();
};

function renderSpeed() {
  $('speedValue').textContent = state.speed.toFixed(2) + '×';
}

$('speed').addEventListener('input', e => {
  state.speed = e.target.valueAsNumber; // used from the next sentence on
  save();
  renderSpeed();
});

// ---------- Tabs ----------
const TABS = ['vision', 'today', 'manifest'];

function showTab() {
  const hash = location.hash.slice(1);
  const tab = TABS.includes(hash) ? hash : 'today';
  for (const name of TABS) {
    $('page-' + name).hidden = name !== tab;
    document.querySelector(`nav a[href="#${name}"]`).ariaCurrent = name === tab ? 'page' : null;
  }
  scrollTo(0, 0);
}
addEventListener('hashchange', showTab);

renderToday();
renderIdentity();
renderRevenue();
$('revenue').value = vision.revenue || '';
$('stages').append(...vision.stages.map(createStage));
renderScenes();
$('speed').value = state.speed;
renderSpeed();
$('play').disabled = $('restart').disabled = !speech;
$('speechError').hidden = !!speech;
speech?.getVoices(); // starts loading the voice list
openTodaysStory();
showTab();
