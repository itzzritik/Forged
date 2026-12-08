"use client";

import { motion } from "framer-motion";
import { ArrowDownToLine, ArrowLeftRight, CirclePlus, PenLine, RefreshCw, SquareDot } from "lucide-react";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { KEYS } from "./data";
import { usePlayback } from "./motion";
import { Dot, Ico, Key, Panel, Shell, type ShLine, shellWriter, Tui, Win } from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];
const FLOW = { layout: { type: "spring" as const, stiffness: 420, damping: 38 } };

const QUICK = [
	{ icon: CirclePlus, label: "New key", k: "n" },
	{ icon: ArrowDownToLine, label: "Import keys", k: "i" },
	{ icon: RefreshCw, label: "Sync now", k: "s" },
	{ icon: SquareDot, label: "Lock", k: "l" },
];
const DEVICE = [
	["Name", "macbook-pro"],
	["Version", "0.1.49"],
	["Unlock", "Touch ID"],
	["Password", "every 7 days"],
];
const HINTS = [
	{ k: "enter", label: "Open" },
	{ k: "c", label: "Copy public" },
	{ k: "n", label: "New key" },
	{ k: "i", label: "Import" },
];

export function HeroDemo() {
	const [take, setTake] = useState(0);
	const [lines, setLines] = useState(START);
	const [recent, setRecent] = useState(KEYS);
	const [hit, setHit] = useState("");
	const ids = useRef(1);
	const sh = useMemo(() => shellWriter(setLines, ids), []);

	// The real Overview sorts keys by last use, so a key jumps to the top the moment SSH or Git touches it.
	const touch = (name: string) => {
		setHit(name);
		setRecent((all) => {
			const used = all.find((key) => key.name === name);
			return used ? [{ ...used, used: "just now" }, ...all.filter((key) => key !== used)] : all;
		});
	};

	const playing = usePlayback(
		async (run) => {
			sh.reset();
			setRecent(KEYS);
			setHit("");
			await run.sleep(1500);

			await sh.cmd(run, "ssh deploy@api.acme.dev");
			await run.sleep(300);
			touch("prod-deploy");
			sh.out("Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)");
			await run.sleep(500);
			await sh.cmd(run, "exit", "deploy@api:~$");
			sh.out("Connection to api.acme.dev closed.", "dim");
			await run.sleep(700);

			await sh.cmd(run, 'git commit -m "Rotate deploy hook"');
			await run.sleep(260);
			touch("github");
			sh.out("[main 9be07d3] Rotate deploy hook");
			sh.out(" 1 file changed, 4 insertions(+), 2 deletions(-)");
			await run.sleep(700);

			await sh.cmd(run, "git log --show-signature -1 --format=%h");
			await run.sleep(240);
			sh.out('Good "git" signature for you@acme.dev with ED25519 key SHA256:Qm8rT2xNv0aYJ3dWfK7hZpC1uE…', "good");
			sh.out("9be07d3");
			await run.sleep(700);

			await sh.cmd(run, "git push origin main");
			await run.sleep(420);
			sh.out("To github.com:acme/api.git");
			sh.out("   4f2a91c..9be07d3  main -> main");
			await run.sleep(300);
			sh.idle();
		},
		true,
		take
	);

	return (
		<div className="desk" data-anim style={{ "--d": "500ms", "--t": "0.8s" } as CSSProperties}>
			<Backdrop mood="dusk" seed={0.3} />
			<div className="modebar">
				<div className="modes">
					<button className="mode" data-playing={playing ? "" : undefined} data-replay disabled={playing} onClick={() => setTake((n) => n + 1)} type="button">
						{playing ? "Playing" : "Replay"}
					</button>
				</div>
				<p className="hint">One terminal, two panes. You work on the left. Forged hands over the right key on the right.</p>
			</div>
			<Win label="Demo: SSH and Git commands on the left, the Forged terminal app on the right" title="forged · macbook-pro · 132×34">
				<div className="panes" style={{ "--panes-h": "34.5rem" } as CSSProperties}>
					<div className="pane" data-sh>
						<div className="pane-head">
							<span>Your terminal</span>
							<b>zsh</b>
						</div>
						<Shell lines={lines} />
					</div>
					<div aria-hidden="true" className="pane">
						<Tui hints={HINTS} tab="Overview">
							<div className="ov-cards">
								<Panel icon={ArrowLeftRight} pad title="SSH agent">
									<div className="t-line">
										<Dot />
										<span className="b">Active</span>
									</div>
									<div className="t-line m">6 keys available to SSH</div>
								</Panel>
								<Panel icon={PenLine} pad title="Commit signing">
									<div className="t-line">
										<Dot />
										<span className="b">On</span>
									</div>
									<div className="t-line m">Signing with github</div>
								</Panel>
								<Panel icon={RefreshCw} pad title="Sync">
									<div className="t-line">
										<Dot />
										<span className="b">Up to date</span>
									</div>
									<div className="t-line m">Last synced 2 min ago</div>
								</Panel>
							</div>
							<div className="ov-status">
								<Panel title="Status">
									<div className="t-line">
										<span>SSH agent</span>
										<span className="m">
											<Dot /> Active
										</span>
									</div>
									<div className="t-line">
										<span>Signing</span>
										<span className="m">
											<Dot /> github
										</span>
									</div>
									<div className="t-line">
										<span>Synced</span>
										<span className="m">
											<Dot /> 2 min ago
										</span>
									</div>
								</Panel>
							</div>
							<div className="ov-main">
								<Panel focus pad right="6 keys" title="Recent keys">
									{recent.map((key, i) => (
										<motion.div
											className="ov-key"
											data-hit={key.name === hit ? "" : undefined}
											data-sel={i === 0 ? "" : undefined}
											key={key.name}
											layout="position"
											transition={FLOW}
										>
											<span>
												{key.name} {key.signs && <Ico className="m" icon={PenLine} />}
											</span>
											<span className="m">{key.type}</span>
											<span className="m">{key.used}</span>
										</motion.div>
									))}
								</Panel>
								<div className="ov-side">
									<Panel pad title="Quick actions">
										{QUICK.map((action) => (
											<div className="t-row" key={action.k}>
												<span>
													<Ico className="m" icon={action.icon} /> {action.label}
												</span>
												<Key>{action.k}</Key>
											</div>
										))}
									</Panel>
									<Panel pad title="This device">
										{DEVICE.map(([label, value]) => (
											<div className="t-kv" key={label}>
												<span>{label}</span>
												<span>{value}</span>
											</div>
										))}
									</Panel>
								</div>
							</div>
						</Tui>
					</div>
				</div>
			</Win>
		</div>
	);
}
