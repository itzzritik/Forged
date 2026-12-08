"use client";

import { Check, PenLine } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { KEYS } from "./data";
import { useInView, usePlayback } from "./motion";
import { Dot, Ico, Key, Panel, Tui, Win } from "./tui";

// The real app clears a copied private key from the clipboard after 45 seconds.
const CLIP_SECONDS = 45;
const PASSWORD_LENGTH = 11;

type Modal = "closed" | "password" | "decrypting";

export function VaultDemo() {
	const [ref, seen] = useInView<HTMLDivElement>(0.4);
	const [auto, setAuto] = useState(true);
	const [index, setIndex] = useState(0);
	const [modal, setModal] = useState<Modal>("closed");
	const [typed, setTyped] = useState(0);
	const [clip, setClip] = useState<{ name: string; left: number } | null>(null);
	const [toast, setToast] = useState("");
	const rows = useRef<(HTMLButtonElement | null)[]>([]);
	const key = KEYS[index];

	// The guided tour: pick a key, copy its private half, watch the clipboard clear itself.
	usePlayback(
		async (run) => {
			await run.sleep(1600);
			setIndex(1);
			await run.sleep(1500);
			setModal("password");
			await run.sleep(700);
			for (let i = 1; i <= PASSWORD_LENGTH; i++) {
				setTyped(i);
				await run.sleep(70 + Math.random() * 60);
			}
			await run.sleep(350);
			setModal("decrypting");
			await run.sleep(1100);
			setModal("closed");
			setTyped(0);
			setClip({ name: KEYS[1].name, left: CLIP_SECONDS });
		},
		seen && auto,
		0
	);

	useEffect(() => {
		if (!clip) return;
		const id = window.setTimeout(() => setClip(clip.left > 1 ? { ...clip, left: clip.left - 1 } : null), 1000);
		return () => clearTimeout(id);
	}, [clip]);

	useEffect(() => {
		if (!toast) return;
		const id = window.setTimeout(() => setToast(""), 2200);
		return () => clearTimeout(id);
	}, [toast]);

	// Any real input ends the tour and hands the screen to the visitor.
	const take = () => {
		setAuto(false);
		setTyped(0);
	};
	const select = (next: number) => {
		take();
		setModal("closed");
		setIndex(Math.max(0, Math.min(KEYS.length - 1, next)));
	};
	const copyPublic = () => {
		take();
		setModal("closed");
		setToast("Public key copied");
	};
	const copyPrivate = () => {
		take();
		setModal("decrypting");
		window.setTimeout(() => {
			setModal("closed");
			setClip({ name: key.name, left: CLIP_SECONDS });
		}, 900);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const move = { ArrowDown: 1, ArrowUp: -1, j: 1, k: -1 }[event.key];
		if (move) {
			event.preventDefault();
			const next = Math.max(0, Math.min(KEYS.length - 1, index + move));
			select(next);
			rows.current[next]?.focus();
		} else if (event.key === "c") copyPublic();
		else if (event.key === "p") copyPrivate();
	};

	const copied = clip?.name === key.name ? clip : null;

	return (
		<div className="desk" data-io data-pad="wide" data-rise ref={ref}>
			<Backdrop mood="ember" seed={2.1} />
			<Win label="Interactive preview of the Forged Keys screen. Pick a key to inspect it." title="forged · keys">
				<Tui
					dim={modal !== "closed"}
					hints={[
						{ k: "enter", label: "Details" },
						{ k: "c", label: "Copy public", onPress: copyPublic },
						{ k: "p", label: "Copy private", onPress: copyPrivate },
						{ k: "n", label: "New key" },
					]}
					tab="Keys"
				>
					<div className="keys-grid" style={{ "--panes-h": "27rem" } as CSSProperties}>
						<Panel focus pad right={KEYS.length} title="Keys">
							<div className="keys-search">
								<span className="m">/</span>
								<span className="f">Search keys</span>
							</div>
							<div className="t-rule" />
							{KEYS.map((item, i) => (
								<button
									aria-pressed={i === index}
									className="t-row"
									data-sel={i === index ? "" : undefined}
									key={item.name}
									onClick={() => select(i)}
									onKeyDown={onKeyDown}
									ref={(el) => {
										rows.current[i] = el;
									}}
									type="button"
								>
									<span>
										{item.name} {item.signs && <Ico className="m" icon={PenLine} />}
									</span>
									<span className="m">{item.type}</span>
								</button>
							))}
						</Panel>
						<Panel pad title={key.name}>
							<div className="t-kv">
								<span>Type</span>
								<span>{key.type}</span>
							</div>
							<div className="t-kv">
								<span>Fingerprint</span>
								<span>{key.fp}</span>
							</div>
							<div className="t-gap" />
							<div className="t-line m">Public key</div>
							<div className="t-code">{key.pub}</div>
							<div className="t-gap" />
							<div className="t-kv">
								<span>Git signing</span>
								<span>
									{key.signs ? (
										<>
											<Dot /> On
										</>
									) : (
										"Off"
									)}
								</span>
							</div>
							<div className="t-kv">
								<span>Last used</span>
								<span>{key.used}</span>
							</div>
							<div className="t-kv">
								<span>Created</span>
								<span>{key.created}</span>
							</div>
							<div className="t-kv">
								<span>Device</span>
								<span>{key.device}</span>
							</div>
							<div className="t-kv">
								<span>Comment</span>
								<span>{key.comment}</span>
							</div>
							<div className="t-clip" data-on={copied ? "" : undefined}>
								<div className="t-line m">
									<Ico className="g" icon={Check} /> Private key copied. Clears in {copied?.left ?? CLIP_SECONDS}s
								</div>
								<div className="t-progress" style={{ "--p": (copied?.left ?? CLIP_SECONDS) / CLIP_SECONDS } as CSSProperties} />
							</div>
						</Panel>
					</div>
					{modal !== "closed" && (
						<div className="t-modal">
							<Panel focus pad title="Copy private key">
								<div className="t-line m t-wrap">Enter your master password to copy this private key.</div>
								<div className="t-gap" />
								<div className="t-line m">Master password</div>
								<div className="t-field">
									{"•".repeat(modal === "decrypting" ? PASSWORD_LENGTH : typed)}
									{modal === "password" && <span className="cur" />}
								</div>
								<div className="t-gap" />
								<div className="lp-gate-foot">
									{modal === "decrypting" ? (
										<span>
											<span className="t-spin" /> Decrypting key
										</span>
									) : (
										<>
											<span className="t-hint">
												<Key>esc</Key>Cancel
											</span>
											<span className="t-btn" data-kind="primary">
												Copy
											</span>
										</>
									)}
								</div>
							</Panel>
						</div>
					)}
					{toast && (
						<div className="t-toast" role="status">
							<Ico className="g" icon={Check} />
							{toast}
						</div>
					)}
				</Tui>
			</Win>
		</div>
	);
}
