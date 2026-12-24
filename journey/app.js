// ---------- Data ----------
// { habits: [{ id, text }],
//   days: { "YYYY-MM-DD": { done: [habitId], score: 0-100, journal: "" } },
//   vision: { identity, revenue,
//             stages: [{ title, goal, doneWhen, milestones: [{ id, text, done }] }] },
//   scenes: [{ id, text }], stories: { "YYYY-MM-DD": text }, speed: 0.85, voice?: device voice name or "eleven:<id>" }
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

const getDefaultScenes = () => DEFAULT_SCENES.map((text, i) => ({ id: 'c' + (i + 1), text }));

// Scenes and stories saved by an earlier version still contain the old line.
const OLD_LINE = 'Amazing people like Conor are drawn to me, and I never have to chase.';
const NEW_LINE = 'Amazing, smart, and successful people want to be around me. We talk for hours about ideas, business, and life. They respect me, and we help each other grow. I never have to chase.';

function load() {
  const defaults = {
    habits: DEFAULT_HABITS.map((text, i) => ({ id: 'h' + (i + 1), text })),
    days: {},
    scenes: getDefaultScenes(),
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
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)?.replaceAll(OLD_LINE, NEW_LINE) ?? null) };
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

const EMPTY_DAY = { done: [], score: 0, journal: '' };
let today; // the date key currently on screen

const getDay = () => state.days[today] ?? EMPTY_DAY;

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
    renderProgressTab();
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

// Adds back only the default scenes that were deleted. Edited and new scenes stay.
$('scenesRestore').onclick = () => {
  const rows = $('scenesEditor').querySelector('.rows');
  const current = readRows(rows);
  const missing = getDefaultScenes().filter(d => !current.some(s => s.id === d.id || s.text === d.text));
  missing.forEach(scene => {
    rows.querySelector(`[data-id="${scene.id}"]`)?.remove(); // a row that was emptied by hand
    addRow(rows, scene);
  });
  $('scenesInfo').textContent = missing.length
    ? `Added back: ${missing.length}. Tap “Save scenes” to keep them.`
    : 'All default scenes are already here.';
};
$('scenesEdit').addEventListener('click', () => { $('scenesInfo').textContent = ''; });

// ---------- Reading aloud ----------
// Two kinds of voice: the ones on the device, and ElevenLabs (see eleven.js).
// Sentences are spoken one at a time. That gives real pauses between them, and
// a pause that works on Android, where speechSynthesis.pause() does not.
const speech = window.speechSynthesis;
const SOFT_VOICES = ['Ava', 'Samantha', 'Allison', 'Serena', 'Jenny', 'Aria', 'Sonia', 'Karen', 'Moira', 'Zira', 'Female', 'Google US English'];
let position = 0; // index of the next sentence to speak
let playing = false;
let run = 0; // changes on every start and stop, so late events are ignored
let timer;
let utterance; // kept here because some browsers drop an unreferenced one

const NOVELTY_VOICES = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/;

// English voices on this device, best first: natural-sounding ones, then soft female ones.
function getDeviceVoices() {
  const rank = voice => {
    const soft = SOFT_VOICES.findIndex(name => new RegExp(`\\b${name}\\b`, 'i').test(voice.name));
    const natural = /natural|premium|enhanced|neural/i.test(voice.name);
    return (soft < 0 ? 100 : soft) - (natural ? 50 : 0);
  };
  return (speech?.getVoices() ?? [])
    .filter(v => /^en\b/i.test(v.lang) && !NOVELTY_VOICES.test(v.name))
    .sort((a, b) => rank(a) - rank(b));
}

// The id of the chosen ElevenLabs voice, or undefined when a device voice is used.
const getElevenId = () => eleven?.voices.find(v => 'eleven:' + v.id === state.voice)?.id;

function pickDeviceVoice() {
  const voices = getDeviceVoices();
  return voices.find(v => v.name === state.voice) ?? voices[0];
}

function renderVoices() {
  const group = (label, options) => {
    const el = Object.assign(document.createElement('optgroup'), { label });
    el.append(...options);
    return el;
  };
  const device = getDeviceVoices().map(v => new Option(`${v.name} (${v.lang.replace('_', '-')})`, v.name));
  const ai = (eleven?.voices ?? []).map(v => new Option(v.name, 'eleven:' + v.id));
  $('voice').replaceChildren(
    ...(ai.length ? [group('ElevenLabs', ai)] : []),
    ...(device.length ? [group('On this device', device)] : []),
  );
  $('voice').value = getElevenId() ? state.voice : pickDeviceVoice()?.name;
  $('voiceField').hidden = !ai.length && !device.length;
  $('elevenForm').hidden = !!eleven;
  $('elevenOn').hidden = !eleven;
  $('play').disabled = $('restart').disabled = !speech && !eleven;
}

function showSpeechError(message) {
  $('speechError').textContent = message;
  $('speechError').hidden = !message;
}

// iPhones only allow sound that starts inside a tap. Playing a silent clip
// during the tap lets this same player play the real clips once they arrive.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const player = new Audio();

function unlockPlayer() {
  if (!getElevenId()) return;
  player.src = SILENCE;
  player.play().catch(() => {});
}

async function sayWithEleven(voiceId, text, onEnd, onError, context) {
  const current = run;
  try {
    const blob = await getClip(voiceId, spoken(text), context);
    if (current !== run) return;
    URL.revokeObjectURL(player.src);
    player.src = URL.createObjectURL(blob);
    player.playbackRate = state.speed;
    player.onended = onEnd;
    await player.play();
  } catch (error) {
    // A pause also rejects play(), but then the run has changed.
    if (current === run) onError(error.message);
  }
}

function sayWithDevice(text, onEnd, onError, gentle) {
  const voice = pickDeviceVoice();
  utterance = new SpeechSynthesisUtterance(spoken(text));
  utterance.lang = voice?.lang ?? 'en-US';
  if (voice) utterance.voice = voice;
  utterance.rate = state.speed * (gentle ? 0.9 : 1);
  utterance.onend = onEnd;
  utterance.onerror = () => onError('This voice did not work. Choose another one.');
  speech.speak(utterance);
}

$('voice').onchange = e => {
  state.voice = e.target.value;
  save();
  if (playing) return play(); // says the current sentence again in the new voice
  stopSpeech();
  showSpeechError('');
  unlockPlayer();
  const sample = IDENTITY_LINES[0];
  const current = run;
  const onError = message => { if (current === run) showSpeechError(message); };
  if (getElevenId()) sayWithEleven(getElevenId(), sample, null, onError);
  else sayWithDevice(sample, null, onError);
};

$('elevenForm').onsubmit = async e => {
  e.preventDefault();
  $('elevenConnect').disabled = true;
  $('elevenError').hidden = true;
  try {
    await connectEleven($('elevenKey').value.trim());
    $('elevenKey').value = '';
    stopSpeech();
    state.voice = 'eleven:' + eleven.voices[0].id;
    save();
    renderVoices();
    scrollTo(0, 0);
  } catch (error) {
    $('elevenError').textContent = error.message;
    $('elevenError').hidden = false;
  }
  $('elevenConnect').disabled = false;
};
$('elevenOff').onclick = () => {
  stopSpeech();
  disconnectEleven();
  renderVoices();
};

const spoken = text => text.replace(/\bRyy\b/gi, 'Ree').replace(/\$(\d+)M\b/g, '$1 million dollar');

// The breathing intro and the last two paragraphs are read more slowly.
function isGentle(span) {
  const paragraphs = [...$('story').children];
  const i = paragraphs.indexOf(span.parentElement);
  return i === 0 || i >= paragraphs.length - 2;
}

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
  player.pause();
  player.onended = null;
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
  const onEnd = () => {
    if (current !== run) return;
    timer = setTimeout(() => {
      position++;
      speakNext();
    }, pauseAfter(span));
  };
  const onError = message => {
    if (current !== run) return;
    stopSpeech();
    showSpeechError(message);
  };
  showPlayer();
  const voiceId = getElevenId();
  if (!voiceId) return sayWithDevice(span.textContent, onEnd, onError, isGentle(span));
  // The sentences around it help the AI voice find the right tone.
  const textAt = i => (sentences[i] ? spoken(sentences[i].textContent) : '');
  const contextAt = i => ({ previous_text: textAt(i - 1), next_text: textAt(i + 1) });
  const here = position;
  sayWithEleven(voiceId, span.textContent, onEnd, onError, contextAt(here));
  // Gets the next sentence ready while this one plays.
  if (sentences[here + 1]) getClip(voiceId, textAt(here + 1), contextAt(here + 1)).catch(() => {});
}

function play() {
  stopSpeech();
  showSpeechError('');
  unlockPlayer();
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

// ---------- Progress ----------
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const scoreOn = date => (state.days[dateKey(date)] ?? EMPTY_DAY).score;
let monthOffset = 0; // 0 is this month, -1 is last month

// Counts the days with at least one habit done, going back from today until
// two missed days in a row. Today is not a miss: it is not over yet.
function getStreak() {
  const now = new Date();
  let days = scoreOn(now) ? 1 : 0;
  let missed = 0;
  for (let back = 1; missed < 2; back++) {
    if (scoreOn(addDays(now, -back))) {
      days++;
      missed = 0;
    } else {
      missed++;
    }
  }
  return days;
}

function renderStreak() {
  const now = new Date();
  const days = getStreak();
  $('streak').textContent = days + (days === 1 ? ' day' : ' days');
  $('streakNote').textContent =
    !days ? 'Tick one habit today to start a new streak.'
    : scoreOn(now) ? 'You showed up today. One missed day is OK. Never miss twice.'
    : scoreOn(addDays(now, -1)) ? 'Tick one habit today to add another day.'
    : 'You missed yesterday, and that is OK. Tick one habit today to keep your streak.';
}

function renderCalendar() {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  $('month').textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  $('nextMonth').disabled = monthOffset === 0;

  const cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(name =>
    Object.assign(document.createElement('li'), { className: 'weekday', textContent: name }));
  for (let i = 0; i < length; i++) {
    const date = addDays(first, i);
    const key = dateKey(date);
    const saved = state.days[key];
    const li = document.createElement('li');
    li.className = 'day l' + Math.ceil((saved?.score ?? 0) / 100 * 3 + (saved?.score === 100 ? 1 : 0));
    li.classList.toggle('future', key > today);
    li.classList.toggle('today', key === today);
    li.append(i + 1);
    if (saved) li.append(Object.assign(document.createElement('b'), { textContent: saved.score }));
    cells.push(li);
  }
  cells[7].style.gridColumnStart = (first.getDay() + 6) % 7 + 1; // weeks start on Monday
  $('calendar').replaceChildren(...cells);
}

function renderEntries() {
  const keys = Object.keys(state.days).filter(key => state.days[key].journal.trim()).sort().reverse();
  $('noEntries').hidden = keys.length > 0;
  $('entries').replaceChildren(...keys.map(key => {
    const article = document.createElement('article');
    const title = document.createElement('h3');
    const text = document.createElement('p');
    title.textContent = `${longDate(new Date(key + 'T00:00'))}, ${key.slice(0, 4)}`;
    text.textContent = state.days[key].journal.trim();
    article.append(title, text);
    return article;
  }));
}

function renderProgressTab() {
  renderStreak();
  renderCalendar();
  renderEntries();
}

$('prevMonth').onclick = () => { monthOffset--; renderCalendar(); };
$('nextMonth').onclick = () => { monthOffset++; renderCalendar(); };

// ---------- Backup ----------
$('export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  link.download = `ryy-journey-${dateKey(new Date())}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
};

const isItemList = list => Array.isArray(list) && list.every(item => item && item.id && typeof item.text === 'string');

function isBackup(data) {
  try {
    return isItemList(data.habits) && isItemList(data.scenes)
      && Number.isFinite(data.speed) && Number.isFinite(data.vision.revenue)
      && typeof data.vision.identity === 'string'
      && data.vision.stages.every(stage => isItemList(stage.milestones))
      && Object.values(data.stories).every(text => typeof text === 'string')
      && Object.values(data.days).every(day =>
        Array.isArray(day.done) && Number.isFinite(day.score) && typeof day.journal === 'string');
  } catch {
    return false;
  }
}

let backup; // the checked file, waiting for a yes

function askImport(data) {
  backup = data;
  $('importConfirm').hidden = !data;
}

$('import').onclick = () => $('importFile').click();
$('importFile').onchange = async e => {
  const [file] = e.target.files;
  e.target.value = ''; // lets the same file be chosen again
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {}
  const valid = isBackup(data);
  $('importError').hidden = valid;
  askImport(valid ? data : undefined);
  if (valid) {
    $('importInfo').textContent = `This backup has ${Object.keys(data.days).length} days. It will replace everything in the app now.`;
    $('importConfirm').scrollIntoView({ block: 'center' });
  }
};
$('importCancel').onclick = () => askImport();
$('importReplace').onclick = () => {
  Object.assign(state, backup);
  save();
  if ($('warning').hidden) location.reload();
};

// ---------- Tabs ----------
const TABS = ['vision', 'today', 'manifest', 'progress'];

function showTab() {
  const hash = location.hash.slice(1);
  const tab = TABS.includes(hash) ? hash : 'today';
  for (const name of TABS) {
    $('page-' + name).hidden = name !== tab;
    document.querySelector(`nav a[href="#${name}"]`).ariaCurrent = name === tab ? 'page' : null;
  }
  if (tab === 'progress') renderProgressTab();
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
renderVoices();
if (speech) speech.onvoiceschanged = renderVoices; // many browsers load the list late
openTodaysStory();
showTab();

// ---------- Installed app ----------
// Works offline once it has been opened from a web address (not from a file).
try {
  if (location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage.persist().catch(() => {}); // asks the browser not to clear our data
} catch {}
