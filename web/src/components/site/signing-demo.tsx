"use client";

import { ArrowLeftRight, ChevronDown, PenLine, Waypoints } from "lucide-react";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { useInView, usePlayback } from "./motion";
import { Dot, Ico, Shell, type ShLine, shellWriter, Tui, Win } from "./tui";

const START: ShLine[] = [{ id: 0, cmd: true, text: "", live: true }];
const CHOICES = ["github", "gitlab-work", "prod-deploy", "Off"];
const OFF = CHOICES.indexOf("Off");
const PICK = CHOICES.indexOf("github");

export function SigningDemo() {
	const [ref, seen] = useInView<HTMLDivElement>(0.4);
	const [take, setTake] = useState(0);
	const [lines, setLines] = useState(START);
	const [open, setOpen] = useState(false);
	const [cursor, setCursor] = useState(OFF);
	const [busy, setBusy] = useState(false);
	const [signer, setSigner] = useState("Off");
	const ids = useRef(1);
	const sh = useMemo(() => shellWriter(setLines, ids), []);

	const playing = usePlayback(
		async (run) => {
			sh.reset();
			setOpen(false);
			setBusy(false);
			setSigner("Off");
			setCursor(OFF);
			await run.sleep(1100);

			setOpen(true);
			for (let i = OFF - 1; i >= PICK; i--) {
				await run.sleep(380);
				setCursor(i);
			}
			await run.sleep(520);
			setOpen(false);
			setBusy(true);
			await run.sleep(900);
			setBusy(false);
			setSigner(CHOICES[PICK]);
			await run.sleep(700);

			await sh.cmd(run, 'git commit -m "Ship rate limiter"');
			await run.sleep(320);
			sh.out("[main 3c1f9aa] Ship rate limiter");
			sh.out(" 2 files changed, 41 insertions(+), 3 deletions(-)");
			await run.sleep(700);

			await sh.cmd(run, "git log --show-signature -1");
			await run.sleep(300);
			sh.out("commit 3c1f9aa2e7d04b5c8a6f1e9d3b7c2a4f6e8d0b1c (HEAD -> main)", "warn");
			sh.out('Good "git" signature for you@acme.dev with ED25519 key SHA256:Qm8rT2xNv0aYJ3dWfK7hZpC1uEoB5sLi9gRtXyV4nHc', "good");
			sh.out("Author: You <you@acme.dev>");
			sh.out("Date:   Tue Dec 8 08:14:22 2026 +0530");
			sh.out("");
			sh.out("    Ship rate limiter");
			await run.sleep(300);
			sh.idle();
		},
		seen,
		take
	);

	return (
		<div className="desk" data-io data-rise ref={ref}>
			<Backdrop mood="violet" seed={7.9} />
			<div className="modebar">
				<div className="modes">
					<button className="mode" data-playing={playing ? "" : undefined} data-replay disabled={playing} onClick={() => setTake((n) => n + 1)} type="button">
						{playing ? "Playing" : "Replay"}
					</button>
				</div>
				<p className="hint">Choose a signing key once in Forged. Git signs every commit after that.</p>
			</div>
			<Win label="Demo: choosing a signing key in Forged, then a signed Git commit" title="forged · ssh & git">
				<div className="panes" data-even style={{ "--panes-h": "21.5rem" } as CSSProperties}>
					<div aria-hidden="true" className="pane">
						<Tui
							hints={[
								{ k: "enter", label: open ? "Choose" : "Change" },
								{ k: "↑↓", label: "Move" },
							]}
							tab="SSH & Git"
						>
							<div className="sg">
								<div className="sg-section">SSH agent</div>
								<div className="t-row">
									<span>
										<Ico className="m" icon={ArrowLeftRight} /> Use Forged for SSH
									</span>
									<span>
										<Dot /> On
									</span>
								</div>
								<div className="sg-gap" />
								<div className="sg-section">Git commit signing</div>
								<div className="t-row" data-sel="">
									<span>
										<Ico className="a" icon={PenLine} /> Sign commits with
									</span>
									{busy ? (
										<span className="a">
											<span className="t-spin" /> Updating signing
										</span>
									) : (
										<span>
											{signer} <Ico icon={ChevronDown} />
										</span>
									)}
								</div>
								<div className="sg-gap" />
								<div className="t-row">
									<span>
										<Ico className="m" icon={Waypoints} /> Learned routes
									</span>
									<span>3 routes ›</span>
								</div>
							</div>
							{open && (
								<div className="t-drop" style={{ top: "calc(var(--row) * 6.4)" }}>
									{CHOICES.map((choice, i) => (
										<div className="t-row" data-sel={i === cursor ? "" : undefined} key={choice}>
											<span className={choice === "Off" ? "m" : undefined}>{choice}</span>
										</div>
									))}
								</div>
							)}
						</Tui>
					</div>
					<div className="pane" data-sh>
						<div className="pane-head">
							<span>Your terminal</span>
							<b data-tone={signer === "Off" ? undefined : "good"}>{signer === "Off" ? "unsigned" : `signing with ${signer}`}</b>
						</div>
						<Shell lines={lines} />
					</div>
				</div>
			</Win>
		</div>
	);
}
