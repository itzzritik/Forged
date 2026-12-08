import { clearSyncKey, writeVaultHint } from "@/lib/vault-store";

export async function logout() {
	await clearSyncKey();
	// The next person to sign in here may have no vault at all.
	writeVaultHint(null);
	window.location.assign("/api/auth/logout");
}
