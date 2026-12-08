"use client";

import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import { Panel, Shell, type ShLine, shellWriter, Tui, Win } from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];

interface Route {
	key: string;
	service: string;
	target: string;
}

const ROUTES: Route[] = [
	{ target: "deploy@api.acme.dev:22", key: "prod-deploy", service: "SSH" },
	{ target: "github.com/acme/api", key: "github", service: "GitHub" },
	{ target: "gitlab.com/acme/infra", key: "gitlab-work", service: "GitLab" },
];

// Seven keys loaded in a plain ssh-agent; the server only accepts the last one, and hangs up before SSH gets to it.
const LOADED = [
	["ED25519", "id_ed25519"],
	["ED25519", "id_ed25519_work"],
	["RSA", "id_rsa"],
	["RSA", "id_rsa_old"],
	["ED25519", "gitlab"],
	["RSA", "homelab"],
	["ED25519", "deploy_key"],
];
const TRIES = 6;

type Mode = "with" | "without";

const HINT: Record<Mode, string> = {
	with: "Forged learns which key each host and repo accepts, then offers only that one.",
	without: "A plain ssh-agent offers every key it holds. The server hangs up after six wrong ones.",
};

export function AgentDemo() {
	const [ref, seen] = useInView<HTMLDivElement>(0.4);
	const [mode, setMode] = useState<Mode>("with");
	const [take, setTake] = useState(0);
	const [lines, setLines] = useState(START);
	const [routes, setRoutes] = useState<Route[]>([]);
	const [tried, setTried] = useState(0);
	const ids = useRef(1);
	const sh = useMemo(() => shellWriter(setLines, ids), []);

	const playing = usePlayback(
		async (run) => {
			sh.reset();
			setRoutes([]);
			setTried(0);
			await run.sleep(900);

			if (mode === "without") {
				await sh.cmd(run, "ssh deploy@api.acme.dev");
				for (let i = 1; i <= TRIES; i++) {
					await run.sleep(330);
					setTried(i);
				}
				await run.sleep(350);
				sh.out("Received disconnect from 203.0.113.7 port 22:2: Too many authentication failures", "bad");
				sh.out("Disconnected from 203.0.113.7 port 22", "bad");
				await run.sleep(900);
				await sh.cmd(run, "ssh -i ~/.ssh/deploy_key -o IdentitiesOnly=yes deploy@api.acme.dev");
				await run.sleep(400);
				sh.out("Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)");
				sh.out("# and again for every host, on every machine", "dim");
				sh.idle("deploy@api:~$");
				return;
			}

			await sh.cmd(run, "ssh deploy@api.acme.dev");
			await run.sleep(350);
			setRoutes([ROUTES[0]]);
			sh.out("Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)");
			await run.sleep(450);
			await sh.cmd(run, "exit", "deploy@api:~$");
			sh.out("Connection to api.acme.dev closed.", "dim");
			await run.sleep(600);

			await sh.cmd(run, "git clone git@github.com:acme/api.git");
			await run.sleep(300);
			sh.out("Cloning into 'api'...");
			await run.sleep(450);
			setRoutes([ROUTES[1], ROUTES[0]]);
			sh.out("Receiving objects: 100% (1284/1284), 2.41 MiB | 9.80 MiB/s, done.");
			await run.sleep(600);

			await sh.cmd(run, "git -C infra pull");
			await run.sleep(420);
			setRoutes([ROUTES[2], ROUTES[1], ROUTES[0]]);
			sh.out("Already up to date.");
			await run.sleep(300);
			sh.idle();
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
			<Backdrop mood="dawn" seed={4.7} />
			<div className="modebar">
				<div className="modes">
					<button aria-pressed={mode === "with"} className="mode" onClick={() => pick("with")} type="button">
						With Forged
					</button>
					<button aria-pressed={mode === "without"} className="mode" onClick={() => pick("without")} type="button">
						Without
					</button>
				</div>
				<div className="modes">
					<button className="mode" data-playing={playing ? "" : undefined} data-replay disabled={playing} onClick={() => setTake((n) => n + 1)} type="button">
						{playing ? "Playing" : "Replay"}
					</button>
				</div>
				<p className="hint">{HINT[mode]}</p>
			</div>
			<Win label="Demo: connecting over SSH with and without Forged" title="ssh · you@macbook-pro">
				<div className="panes" data-even style={{ "--panes-h": "21.5rem" } as CSSProperties}>
					<div className="pane" data-sh>
						<div className="pane-head">
							<span>Your terminal</span>
							<b>zsh</b>
						</div>
						<Shell lines={lines} />
					</div>
					<div aria-hidden="true" className="pane">
						{mode === "with" ? (
							<Tui
								hints={[
									{ k: "x", label: "Forget route" },
									{ k: "esc", label: "Close" },
								]}
								more={[]}
								tab="SSH & Git"
							>
								<Panel focus pad right={routes.length === 1 ? "1 route" : `${routes.length} routes`} title="Learned routes">
									{routes.length === 0 ? (
										<div className="t-line m t-wrap">Nothing learned yet. Routes appear after your first connection.</div>
									) : (
										<>
											<div className="routes-head">
												<span>Target</span>
												<span>Key</span>
												<span>Service</span>
												<span>Last used</span>
											</div>
											{routes.map((route, i) => (
												<div className="route" data-sel={i === 0 ? "" : undefined} key={route.target}>
													<span>{route.target}</span>
													<span className="m">{route.key}</span>
													<span className="m">{route.service}</span>
													<span className="m">just now</span>
												</div>
											))}
										</>
									)}
								</Panel>
							</Tui>
						) : (
							<>
								<div className="pane-head">
									<span>ssh-agent · 7 keys loaded</span>
									<b data-tone={tried >= TRIES ? "bad" : undefined}>
										{tried} of {TRIES} tries used
									</b>
								</div>
								<div className="ls">
									{LOADED.map(([type, name], i) => {
										const missed = i === LOADED.length - 1 && tried >= TRIES;
										return (
											<div data-state={i < tried ? "no" : missed ? "late" : undefined} key={name}>
												<span className="f">{type.padEnd(8)}</span>
												<span>{name.padEnd(17)}</span>
												<span className="ls-tag">{i < tried ? "offered · rejected" : missed ? "the right key · never offered" : ""}</span>
											</div>
										);
									})}
								</div>
							</>
						)}
					</div>
				</div>
			</Win>
		</div>
	);
}
