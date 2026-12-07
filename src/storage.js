/** Artifacts window.storage 또는 브라우저 localStorage + 자동 백업 */
export const STORAGE_KEY = "roadmap-v2";
export const BACKUP_KEY = "roadmap-v2-backup";

async function rawGet(key) {
  if (typeof window !== "undefined" && window.storage?.get) {
    return window.storage.get(key);
  }
  const value = localStorage.getItem(key);
  return value != null ? { value } : null;
}

async function rawSet(key, value) {
  if (typeof window !== "undefined" && window.storage?.set) {
    await window.storage.set(key, value);
    return;
  }
  localStorage.setItem(key, value);
}

export async function storageGet(key) {
  return rawGet(key);
}

/** 저장 시 백업 키에도 동일 내용 자동 복제 */
export async function storageSet(key, value) {
  await rawSet(key, value);
  if (key === STORAGE_KEY) await rawSet(BACKUP_KEY, value);
}

/** primary → backup 순으로 로드 */
export async function loadUserData() {
  for (const key of [STORAGE_KEY, BACKUP_KEY]) {
    try {
      const r = await rawGet(key);
      if (r?.value) return { data: JSON.parse(r.value), fromBackup: key === BACKUP_KEY };
    } catch (e) {}
  }
  return { data: null, fromBackup: false };
}
