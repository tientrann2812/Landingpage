// AI voices from ElevenLabs.
// The API key is stored apart from the app data, so a backup file never contains it.
const ELEVEN_API = 'https://api.elevenlabs.io/v1';
const ELEVEN_MODEL = 'eleven_multilingual_v2';
const ELEVEN_STORE = 'ryy-elevenlabs';

let eleven = null; // { key, voices: [{ id, name }] } once connected
try {
  eleven = JSON.parse(localStorage.getItem(ELEVEN_STORE));
} catch {}

async function elevenFetch(path, key, body) {
  let response;
  try {
    response = await fetch(ELEVEN_API + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'xi-api-key': key, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach ElevenLabs. Check your internet connection.');
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null))?.detail;
    throw new Error('ElevenLabs says: ' + (detail?.message ?? `error ${response.status}`));
  }
  return response;
}

async function connectEleven(key) {
  const { voices } = await (await elevenFetch('/voices', key)).json();
  if (!voices.length) throw new Error('Your ElevenLabs account has no voices yet. Add one in My Voices on elevenlabs.io, then connect again.');
  const isFemale = voice => voice.labels?.gender === 'female';
  eleven = {
    key,
    voices: voices
      .sort((a, b) => isFemale(b) - isFemale(a))
      .map(voice => ({ id: voice.voice_id, name: voice.name })),
  };
  localStorage.setItem(ELEVEN_STORE, JSON.stringify(eleven));
}

function disconnectEleven() {
  eleven = null;
  localStorage.removeItem(ELEVEN_STORE);
}

// Returns the audio of one sentence. Stories reuse the same sentences, so every
// clip is kept on the device and only paid for once per voice.
const clips = new Map();

function getClip(voiceId, text, context) {
  const id = `https://clips.invalid/${ELEVEN_MODEL}/${voiceId}/${encodeURIComponent(text)}`;
  if (!clips.has(id)) {
    const clip = loadClip(id, voiceId, text, context);
    clips.set(id, clip);
    clip.catch(() => clips.delete(id)); // a failed clip can be tried again
  }
  return clips.get(id);
}

async function loadClip(id, voiceId, text, context) {
  const cache = await globalThis.caches?.open('ryy-voice').catch(() => null);
  const saved = await cache?.match(id);
  if (saved) return saved.blob();
  const response = await elevenFetch(`/text-to-speech/${voiceId}`, eleven.key, { text, model_id: ELEVEN_MODEL, ...context });
  const blob = await response.blob();
  await cache?.put(id, new Response(blob)).catch(() => {});
  return blob;
}
