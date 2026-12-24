// Everything about writing a story lives in this file.

const DEFAULT_SCENES = [
  'It is July 2027, and I am flying business class to America. The cabin is quiet. I hold a warm drink in both hands and look out at the clouds. Merry is making this journey with me. I am calm. I planned this, I earned this, and my body knows it. I am a woman who arrives.',
  'I open the door of my sunny new home in America, and Merry runs in first. Light falls across the floor. There is space here to breathe, to work, and to laugh. I put down my keys and feel my shoulders drop. This is my address. This is my life.',
  'My mornings belong to me. I train at the gym, and I play tennis until I am laughing and out of breath. I write in my journal. I read a few pages. I walk Merry and chat with the neighbors in easy, confident English. I am a woman who takes care of her body and her mind first.',
  'I wake up to sales notifications. My digital products have earned millions, and they keep earning while I sleep. I read one message slowly. My work helped someone start again. I smile, because the money is real and the help is real. I am a woman who is paid well for doing good.',
  'Thousands of people are waiting for my stream to start. I am one of the best-known streamers in America, and I still feel like myself. Today I am working with a creator I admire. We talk as equals, because we are equals. The chat lights up, and I feel at home.',
  'People feel lucky to be around me, and I feel lucky too. I listen well. I laugh easily. Amazing, smart, and successful people want to be around me. We talk for hours about ideas, business, and life. They respect me, and we help each other grow. I never have to chase. Love feels like coming home. It is warm, safe, and simple. I am a woman who is loved for exactly who she is.',
];

const BREATHS = [
  'Close your eyes, and let your shoulders fall. Breathe in slowly. Hold it gently. Breathe out, and let the day go. Breathe in once more. Breathe out, and arrive.',
  'Get comfortable, and soften your face. Breathe in through your nose. Hold it for a moment. Breathe out through your mouth. Breathe in calm. Breathe out everything you do not need.',
  'Put one hand on your heart. Breathe in, and feel it lift. Hold it softly. Breathe out, and feel it settle. Breathe in. Breathe out. You are safe here.',
];

const OPENINGS = [
  'I am already living the life I used to dream about.',
  'This is my life now, and it feels natural.',
  'I wake up as her today, the woman I decided to become.',
  'Nothing here surprises me. I have known this woman for a long time.',
];

const IDENTITY_LINES = [
  'I am a woman who keeps her promises to herself.',
  'I am a woman who decides, and then acts.',
  'I am a woman who stays calm when things get big.',
  'I am a woman who says no with love, and yes with her whole heart.',
  'I am a woman who shows up, even on quiet days.',
  'I am a woman who trusts herself with money, with time, and with love.',
  'I am a woman who speaks, and people lean in to listen.',
  'I am a woman who leads her team with trust.',
];

const PLAN_LINES = [
  'I still have my old plan, and I love reading it.',
  'I open the notebook where it all began.',
  'I remember the small steps that built all of this.',
];

const BRIDGES = [
  'And there is more.',
  'I let myself enjoy another moment of this life.',
  'The picture changes, and I am still completely myself.',
  'I notice how normal this feels now.',
  'I take it in slowly.',
];

const GRATITUDE = [
  'I think of the girl who started before she felt ready. I thank her. She did the work on the days when nobody was watching.',
  'I feel thankful for every early morning, every brave post, and every small promise I kept. They all brought me here.',
  'I am grateful for the people who walk with me, for my team, and for Merry asleep at my feet. I have enough, and I am enough.',
];

function sample(list, count) {
  const pool = [...list];
  const picked = [];
  while (pool.length && picked.length < count) {
    picked.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  }
  return picked;
}

// Closes a line the user typed without a full stop, so it reads as a sentence.
const sentence = text => (/[.!?…]["”’]?$/.test(text) ? text : text + '.');

function templateStory({ vision, scenes }) {
  const one = list => sample(list, 1)[0];
  const milestones = sample(vision.stages.flatMap(stage => stage.milestones), 2);
  const bridges = sample(BRIDGES, 2);

  return [
    one(BREATHS),
    [one(OPENINGS), sentence(vision.identity), ...sample(IDENTITY_LINES, 2)].join(' '),
    milestones.length && [one(PLAN_LINES), ...milestones.map(m => `“${sentence(m.text)}” Done.`)].join(' '),
    ...sample(scenes, 3).map((scene, i) => [bridges[i - 1], sentence(scene.text)].filter(Boolean).join(' ')),
    one(GRATITUDE),
    Array(3).fill('Everything always works out for me.').join(' '),
    'It is done. I already am her. Thank you, Ryy.',
  ].filter(Boolean).join('\n\n');
}

// The app only calls this function. It is async so that a Claude API call can
// replace the template later: same input, and a story with a blank line
// between paragraphs as the result.
async function writeStory(context) {
  return templateStory(context);
}
