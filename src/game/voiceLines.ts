// Voix enregistrées par l'auteur en mode admin : une prise par ligne de dialogue.
// Clé = `${npcId}::${chemin}` ex. `npc_barnabe::greetingByRace.humain`
// ou `npc_barnabe::choices.barnabe_leave.outcomes.success`.
// Stockage : IndexedDB local (blob) + fichier public/dialogue-voices.json (base64)
// chargé au démarrage pour les voix publiées avec le jeu.

import { isSoundMuted, duckMusicForVoice } from './sound';

const DB_NAME = 'valombre_voice';
const STORE = 'lines';
const FILE_URL = '/dialogue-voices.json';

let dbPromise: Promise<IDBDatabase> | null = null;
const fileVoices = new Map<string, string>(); // clé -> dataURL
let currentAudio: HTMLAudioElement | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

export function voiceKeyForGreeting(npcId: string, race: string): string {
  return `${npcId}::greetingByRace.${race}`;
}

export function voiceKeyForOutcome(npcId: string, choiceId: string, tier: string): string {
  return `${npcId}::choices.${choiceId}.outcomes.${tier}`;
}

export async function saveVoiceLine(key: string, blob: Blob): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteVoiceLine(key: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getLocalVoice(key: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function listLocalVoiceKeys(): Promise<Set<string>> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAllKeys();
      req.onsuccess = () => resolve(new Set(req.result.map(String)));
      req.onerror = () => resolve(new Set());
    });
  } catch {
    return new Set();
  }
}

let duckHeld = false;
function duckOn() {
  if (!duckHeld) {
    duckMusicForVoice(true);
    duckHeld = true;
  }
}
function duckOff() {
  if (duckHeld) {
    duckMusicForVoice(false);
    duckHeld = false;
  }
}

export function stopVoiceLine(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  duckOff();
}

// joue la voix d'une ligne si elle existe ; retourne true si une voix joue
export async function playVoiceLine(key: string): Promise<boolean> {
  stopVoiceLine();
  if (isSoundMuted()) return false;
  const fileUrl = fileVoices.get(key);
  const local = fileUrl ? null : await getLocalVoice(key);
  const src = fileUrl ?? (local ? URL.createObjectURL(local) : null);
  if (!src) return false;
  const audio = new Audio(src);
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    duckOff();
    if (local) URL.revokeObjectURL(src);
  };
  try {
    await audio.play();
    duckOn();
    return true;
  } catch {
    return false;
  }
}

// lecture directe d'un blob enregistré (pré-écoute dans le panneau admin)
export async function playVoiceBlob(blob: Blob): Promise<HTMLAudioElement | null> {
  stopVoiceLine();
  const src = URL.createObjectURL(blob);
  const audio = new Audio(src);
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    duckOff();
    URL.revokeObjectURL(src);
  };
  try {
    await audio.play();
    duckOn();
    return audio;
  } catch {
    return null;
  }
}

export async function getVoiceBlob(key: string): Promise<Blob | null> {
  const fileUrl = fileVoices.get(key);
  if (fileUrl) {
    const res = await fetch(fileUrl);
    return res.ok ? res.blob() : null;
  }
  return getLocalVoice(key);
}

// charge public/dialogue-voices.json (voix exportées de l'admin, publiées avec le jeu)
export async function initVoiceLines(): Promise<void> {
  try {
    const res = await fetch(FILE_URL, { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as Record<string, string>;
    for (const [key, dataUrl] of Object.entries(data)) {
      if (typeof dataUrl === 'string') fileVoices.set(key, dataUrl);
    }
  } catch {
    // pas de fichier : voix locales uniquement
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function dumpLocalVoices(): Promise<Record<string, string>> {
  const db = await openDb();
  const entries = await new Promise<[string, Blob][]>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();
    tx.oncomplete = () => {
      resolve(
        keysReq.result.map((k, i) => [String(k), valsReq.result[i] as Blob] as [string, Blob])
      );
    };
    tx.onerror = () => reject(tx.error);
  });
  const out: Record<string, string> = {};
  for (const [key, blob] of entries) {
    out[key] = await blobToDataUrl(blob);
  }
  return out;
}

// envoie toutes les voix locales au serveur dev → écrit public/dialogue-voices.json
// directement (pas de téléchargement manuel)
export async function syncVoicesToServer(): Promise<boolean> {
  try {
    const res = await fetch('/api/voices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await dumpLocalVoices()),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// exporte toutes les voix locales en un JSON à déposer dans public/
export async function exportVoicesJson(): Promise<void> {
  const blob = new Blob([JSON.stringify(await dumpLocalVoices())], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dialogue-voices.json';
  a.click();
  URL.revokeObjectURL(url);
}
