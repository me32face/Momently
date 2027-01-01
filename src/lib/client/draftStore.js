const DRAFT_STORAGE_KEY = 'momently_editor_draft_v1';
const DB_NAME = 'momently_draft_db';
const DB_VERSION = 1;
const PHOTO_STORE = 'photos';

export const DEFAULT_DRAFT = {
  occasion: 'birthday',
  recipientType: 'partner',
  recipientRelation: '',
  templateId: 'blush_love_story',
  themeSlug: 'blush-love-story',
  language: 'en',
  recipientName: '',
  senderName: '',
  headline: '',
  message: '',
  finalRevealText: '',
  reasons: [],
  herNight: {
    nickname: '',
    lockedLine: '',
    lanternLine: '',
    heartsMessage: '',
    wishPrompt: '',
    wishDoneText: '',
    endingLeadIn: '',
    endingBridge: '',
    promises: [],
    enableHeartsTask: true,
    enableScratchTask: true,
    enablePuzzleTask: true,
  },
  showCountdown: false,
  revealAtLocal: '',
};

/**
 * Saves non-secret text draft fields in localStorage.
 * Passcodes are intentionally never persisted in localStorage.
 */
export function saveDraftFields(fields) {
  if (typeof window === 'undefined') return;
  try {
    const safeDraft = {
      occasion: fields.occasion || DEFAULT_DRAFT.occasion,
      recipientType: fields.recipientType || DEFAULT_DRAFT.recipientType,
      recipientRelation: fields.recipientRelation || '',
      templateId: fields.templateId || DEFAULT_DRAFT.templateId,
      themeSlug: fields.themeSlug || DEFAULT_DRAFT.themeSlug,
      language: fields.language || DEFAULT_DRAFT.language,
      recipientName: fields.recipientName || '',
      senderName: fields.senderName || '',
      headline: fields.headline || '',
      message: fields.message || '',
      finalRevealText: fields.finalRevealText || '',
      reasons: Array.isArray(fields.reasons) ? fields.reasons : [],
      herNight: {
        ...DEFAULT_DRAFT.herNight,
        ...(fields.herNight || {}),
        promises: Array.isArray(fields.herNight?.promises)
          ? fields.herNight.promises
          : [],
      },
      showCountdown: Boolean(fields.showCountdown),
      revealAtLocal: fields.revealAtLocal || '',
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(safeDraft));
  } catch {
    // Storage quota or private mode fallback
  }
}

export function loadDraftFields() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_DRAFT, ...parsed };
  } catch {
    return null;
  }
}

export function clearDraftFields() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function openDraftDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open draft DB'));
  });
}

export async function saveDraftPhoto(photoRecord) {
  const db = await openDraftDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, 'readwrite');
    tx.objectStore(PHOTO_STORE).put(photoRecord);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save draft photo'));
    };
  });
}

export async function loadDraftPhotos() {
  try {
    const db = await openDraftDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const request = tx.objectStore(PHOTO_STORE).getAll();
      request.onsuccess = () => {
        db.close();
        const items = Array.isArray(request.result) ? request.result : [];
        items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        resolve(items);
      };
      request.onerror = () => {
        db.close();
        reject(request.error || new Error('Failed to load draft photos'));
      };
    });
  } catch {
    return [];
  }
}

export async function deleteDraftPhoto(id) {
  try {
    const db = await openDraftDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
}

export async function clearDraftPhotos() {
  try {
    const db = await openDraftDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
}
