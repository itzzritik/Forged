import { DEVICE_ID_KEY } from "./device";

declare global {
	interface Window {
		forgedPull?: Promise<Response>;
	}
}

// Inlined into the dashboard's markup when this browser should hold a key, so the pull is already on the wire
// while the app's scripts load. A first visit has no device id yet and pulls the usual way.
export const EARLY_PULL = `try{var d=localStorage.getItem(${JSON.stringify(DEVICE_ID_KEY)});if(d)window.forgedPull=fetch("/api/vault/pull",{headers:{"X-Device-ID":d}})}catch(e){}`;

// Good for the first pull only: any later one must ask the server again.
export function takeEarlyPull(): Promise<Response> | undefined {
	const pull = window.forgedPull;
	window.forgedPull = undefined;
	return pull;
}
