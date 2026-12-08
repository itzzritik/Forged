"use client";

import { Asterisk, ChevronDown, Clock3, LogOut, RefreshCw } from "lucide-react";
import { type CSSProperties, type ReactNode, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import { Ico, Shell, type ShLine, shellWriter, type Tone, Tui, Win } from "./tui";

type Mode = "sealed" | "plain";
type Wire = [ReactNode, Tone?];

const HINT: Record<Mode, string> = {
	sealed: "Sealed on your device. The server stores a blob it has no key for.",
	plain: "What a sync server would hold without client-side encryption. Forged never sends this.",
};

// Field names match the real push request (server/internal/api/sync_handlers.go); the values are made up.
const SEALED: Wire[] = [
	["POST /api/vault/push   from macbook-pro", "accent"],
	["{"],
	['  "blob": "u3Jq0mXv8Zc1TnE5yKa9LhQ2sWd7RpF4oBgI6eVtNxM0CjYzAlHkUiOwPb'],
	["    SrDfGq9XcVbNmLkJhGfDsApOiUyTrEwQz1x2c3v4b5n6m7QwErTyUiOpAsD"],
	['    fGhJkLzXcVbNmQwErTy8uIoP0aSdFgHjKlZ…  [2,184 bytes]",', "dim"],
	['  "kdf_params": { "salt": "q1YxT0d6cE5uUjh3…", "time": 3,'],
	['                  "memory": 65536, "parallelism": 4 },'],
	['  "protected_symmetric_key": "Zk9tQ2hLcE1uVjR3WGFzRGZHaEpr…",'],
	['  "expected_version": 41,'],
	['  "device_id": "7f3a9d0e-52c1-4b8e-9a6f-0d3e1c7b2a45"'],
	["}"],
	['200 OK   { "version": 42 }', "good"],
	[""],
	["GET /api/vault/pull   from ubuntu-server", "accent"],
	["200 OK   2,184 bytes of ciphertext", "good"],
	[""],
	["# keys this server can read: 0", "dim"],
];

const PLAIN: Wire[] = [
	["POST /sync   from macbook-pro", "accent"],
	["{"],
	['  "name": "prod-deploy",'],
	[
		<>
			{'  "private_key": "'}
			<mark>-----BEGIN OPENSSH PRIVATE KEY-----</mark>
		</>,
	],
	[
		<>
			{"    "}
			<mark>b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2g</mark>
		</>,
	],
	[
		<>
			{"    "}
			<mark>tZWQyNTUxOQAAACD…</mark>
		</>,
	],
	[
		<>
			{"    "}
			<mark>-----END OPENSSH PRIVATE KEY-----</mark>
			{'"'}
		</>,
	],
	["}"],
	["200 OK"],
	[""],
	["# keys this server can read: 6", "bad"],
];

export function SyncDemo() {
	const [ref, seen] = useInView<HTMLDivElement>(0.4);
	const [mode, setMode] = useState<Mode>("sealed");
	const [take, setTake] = useState(0);
	const [lines, setLines] = useState<ShLine[]>([]);
	const [syncing, setSyncing] = useState(false);
	const [synced, setSynced] = useState("2 min ago");
	const ids = useRef(1);
	const sh = useMemo(() => shellWriter(setLines, ids), []);

	const playing = usePlayback(
		async (run) => {
			setLines(() => []);
			setSyncing(false);
			setSynced("2 min ago");
			await run.sleep(1000);
			setSyncing(true);
			await run.sleep(500);
			for (const [text, tone] of mode === "sealed" ? SEALED : PLAIN) {
				sh.out(text, tone);
				await run.sleep(text === "" ? 420 : 95);
				if (typeof text === "string" && text.startsWith("200 OK")) {
					setSyncing(false);
					setSynced("just now");
				}
			}
		},
		seen,
		take
	);

	const pick = (next: Mode) => {
		setMode(next);
		setTake((n) => n + 1);
	};

	return (
		<div className="desk" data-io data-rise ref={ref}>
			<Backdrop mood="steel" seed={11.3} />
			<div className="modebar">
				<div className="modes">
					<button aria-pressed={mode === "sealed"} className="mode" onClick={() => pick("sealed")} type="button">
						Encrypted
					</button>
					<button aria-pressed={mode === "plain"} className="mode" onClick={() => pick("plain")} type="button">
						Not encrypted
					</button>
				</div>
				<div className="modes">
					<button className="mode" data-playing={playing ? "" : undefined} data-replay disabled={playing} onClick={() => setTake((n) => n + 1)} type="button">
						{playing ? "Playing" : "Replay"}
					</button>
				</div>
				<p className="hint">{HINT[mode]}</p>
			</div>
			<Win label="Demo: what your device sees during a sync, next to what the server receives" title="forged · account   |   forged-server logs">
				<div className="panes" data-even style={{ "--panes-h": "27rem" } as CSSProperties}>
					<div aria-hidden="true" className="pane">
						<div className="pane-head">
							<span>This device · decrypted</span>
						</div>
						<Tui
							chip={syncing ? { label: "Syncing", tone: "busy" } : undefined}
							hints={[
								{ k: "enter", label: "Select" },
								{ k: "↑↓", label: "Move" },
							]}
							tab="Account"
						>
							<div className="sg">
								<div className="acct">
									<span className="acct-tile">Y</span>
									<span className="b">You</span>
									<span className="m">you@acme.dev</span>
									<span className={syncing ? "a" : "m"}>
										{syncing ? (
											<>
												<span className="t-spin" /> Sending changes
											</>
										) : (
											`Synced ${synced}`
										)}
									</span>
								</div>
								<div className="sg-gap" />
								<div className="sg-section">Sync</div>
								<div className="t-row" data-sel="">
									<span>
										<Ico className="a" icon={RefreshCw} /> Sync now
									</span>
								</div>
								<div className="sg-gap" />
								<div className="sg-section">Security</div>
								<div className="t-row">
									<span>
										<Ico className="m" icon={Clock3} /> Ask for master password every
									</span>
									<span>
										7 days <Ico icon={ChevronDown} />
									</span>
								</div>
								<div className="t-row">
									<span>
										<Ico className="m" icon={Asterisk} /> Change master password
									</span>
									<span>›</span>
								</div>
								<div className="t-row">
									<span>
										<Ico className="m" icon={LogOut} /> Log out
									</span>
									<span>›</span>
								</div>
							</div>
						</Tui>
					</div>
					<div className="pane" data-sh>
						<div className="pane-head">
							<span>Server · {mode === "sealed" ? "encrypted" : "plaintext"}</span>
							<b data-tone={mode === "sealed" ? "good" : "bad"}>{mode === "sealed" ? "ciphertext only" : "hypothetical"}</b>
						</div>
						<Shell lines={lines} />
					</div>
				</div>
			</Win>
		</div>
	);
}
