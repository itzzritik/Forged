const DB_NAME = "forged-vault";
const STORE_NAME = "keys";
const KEY_ID = "sync-key";
const TIMEOUT_MS = 4 * 60 * 60 * 1000; // 4 hours
const HINT_MAX_AGE_S = 60 * 60 * 24 * 30;
export const VAULT_HINT = "forged_vault";

interface StoredEntry {
	cryptoKey: CryptoKey;
	id: string;
	lastActivity: number;
}

export type VaultBoot = "frame" | "gate" | "locked";

// What the server draws before any script runs, going by the hint alone: the frame while this browser should still
// hold a key, the unlock card once it has lost one, and a bare gate when it has never said.
export function vaultBoot(hint: string | undefined, now = Date.now()): VaultBoot {
	if (hint === undefined) return "gate";
	const lastActivity = Number(hint);
	return lastActivity > 0 && now - lastActivity < TIMEOUT_MS ? "frame" : "locked";
}

// The hint is a time and nothing else: when the cached key was last used, 0 for a vault with no key here, and
// no cookie at all when this browser cannot say.
export function writeVaultHint(lastActivity: number | null) {
	try {
		const secure = location.protocol === "https:" ? "; secure" : "";
		const maxAge = lastActivity === null ? 0 : HINT_MAX_AGE_S;
		// biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in Firefox and Safari.
		document.cookie = `${VAULT_HINT}=${lastActivity ?? ""}; path=/dashboard; max-age=${maxAge}; samesite=lax${secure}`;
	} catch {
		/* cookies unavailable */
	}
}

let memoryFallback: StoredEntry | null = null;
let idbAvailable = true;

function openDB(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 1);
		req.onupgradeneeded = () => {
			req.result.createObjectStore(STORE_NAME, { keyPath: "id" });
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export async function storeSyncKey(cryptoKey: CryptoKey): Promise<void> {
	const entry: StoredEntry = {
		id: KEY_ID,
		cryptoKey,
		lastActivity: Date.now(),
	};

	if (!idbAvailable) {
		memoryFallback = entry;
		writeVaultHint(0);
		return;
	}

	try {
		const db = await openDB();
		const tx = db.transaction(STORE_NAME, "readwrite");
		tx.objectStore(STORE_NAME).put(entry);
		await new Promise<void>((resolve, reject) => {
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		db.close();
		writeVaultHint(entry.lastActivity);
	} catch {
		idbAvailable = false;
		memoryFallback = entry;
		// A key held in memory is gone on the next load, so the server should draw the unlock card.
		writeVaultHint(0);
		console.warn("IndexedDB unavailable, using in-memory fallback");
	}
}

export async function getSyncKey(): Promise<StoredEntry | null> {
	if (!idbAvailable) {
		if (!memoryFallback) return null;
		if (Date.now() - memoryFallback.lastActivity > TIMEOUT_MS) {
			memoryFallback = null;
			return null;
		}
		return memoryFallback;
	}

	try {
		const db = await openDB();
		const tx = db.transaction(STORE_NAME, "readonly");
		const req = tx.objectStore(STORE_NAME).get(KEY_ID);

		return new Promise((resolve) => {
			req.onsuccess = () => {
				db.close();
				const entry = req.result as StoredEntry | undefined;
				if (!entry) return resolve(null);
				if (Date.now() - entry.lastActivity > TIMEOUT_MS) {
					clearSyncKey();
					return resolve(null);
				}
				resolve(entry);
			};
			req.onerror = () => {
				db.close();
				resolve(null);
			};
		});
	} catch {
		return null;
	}
}

export async function touchActivity(): Promise<void> {
	if (!idbAvailable) {
		if (memoryFallback) memoryFallback.lastActivity = Date.now();
		return;
	}

	try {
		const db = await openDB();
		const tx = db.transaction(STORE_NAME, "readwrite");
		const store = tx.objectStore(STORE_NAME);
		const req = store.get(KEY_ID);

		req.onsuccess = () => {
			const entry = req.result as StoredEntry | undefined;
			if (entry) {
				entry.lastActivity = Date.now();
				store.put(entry);
				writeVaultHint(entry.lastActivity);
			}
			db.close();
		};
		req.onerror = () => db.close();
	} catch {
		/* IndexedDB operation failed - activity not updated */
	}
}

export async function clearSyncKey(): Promise<void> {
	memoryFallback = null;
	writeVaultHint(0);

	if (!idbAvailable) return;

	try {
		const db = await openDB();
		const tx = db.transaction(STORE_NAME, "readwrite");
		tx.objectStore(STORE_NAME).delete(KEY_ID);
		db.close();
	} catch {
		/* IndexedDB operation failed - key not cleared from IDB */
	}
}
