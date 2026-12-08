"use client";

import Link from "next/link";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Wordmark } from "./kit";
import { reducedMotion } from "./motion";
import "./auth.css";

type Tone = "prompt" | "cmd" | "out" | "dim";
type Line = { text: string; tone: Tone }[];
type Step = { at: number; line: Line } | { at: number; cmd: string; msPerChar: number };

const PROMPT: Line = [{ text: "~ $ ", tone: "prompt" }];
const say = (text: string, tone: Tone = "out"): Line => [{ text, tone }];

// Real commands and the output they print once Forged is the agent.
const SCRIPT = (() => {
	const steps: Step[] = [];
	const type = (start: number, cmd: string, msPerChar: number) => {
		steps.push({ at: start, cmd, msPerChar });
		return start + cmd.length * msPerChar;
	};
	let at = type(300, "ssh-add -l", 55) + 450;
	for (const key of ["Qm3vR8tYk9LdUw2x github", "x7LpA2wN2cWeHs5q prod-deploy", "9aTeN4hBWdQxJr8m gitlab-work"]) {
		steps.push({ at, line: say(`256 SHA256:${key} (ED25519)`) });
		at += 45;
	}
	at = type(at + 700, "ssh -T git@github.com", 24) + 900;
	steps.push({ at, line: say("Hi ada! You've successfully authenticated, but GitHub does not provide shell access.") });
	at = type(at + 800, 'git commit -m "Rotate deploy key"', 24) + 500;
	steps.push({ at, line: say("[main a41c9e2] Rotate deploy key") });
	steps.push({ at, line: say(" 1 file changed, 2 insertions(+), 2 deletions(-)", "dim") });
	at = type(at + 800, "git verify-commit HEAD", 24) + 400;
	steps.push({ at, line: say('Good "git" signature for ada@acme.dev with ED25519 key SHA256:Qm3vR8tYk9LdUw2x') });
	at += 350;
	steps.push({ at, line: PROMPT });
	return { duration: at + 200, steps };
})();
const HOLD = 4200;

function frame(elapsed: number) {
	const lines: Line[] = [];
	let key = 0;
	for (const step of SCRIPT.steps) {
		if (step.at > elapsed) break;
		key += 1;
		if ("line" in step) {
			lines.push(step.line);
			continue;
		}
		const typed = Math.min(step.cmd.length, Math.floor((elapsed - step.at) / step.msPerChar));
		key += typed;
		lines.push([...PROMPT, { text: step.cmd.slice(0, typed), tone: "cmd" }]);
	}
	return { key, lines };
}

// Scroll offset that keeps the last line in the box and snaps to the top of a line, as a terminal does.
function tail(body: HTMLElement) {
	const lines = [...body.querySelectorAll<HTMLElement>(".auth-term-line")];
	const last = lines.at(-1);
	if (!last) return 0;
	const style = getComputedStyle(body);
	const padTop = Number.parseFloat(style.paddingTop);
	const top = body.getBoundingClientRect().top + body.clientTop + padTop;
	const y = (line: HTMLElement) => line.getBoundingClientRect().top - top + body.scrollTop;
	const over = y(last) + last.offsetHeight - (body.clientHeight - padTop - Number.parseFloat(style.paddingBottom));
	if (over <= 0) return 0;
	return Math.round(lines.map(y).find((at) => at >= over - 0.5) ?? over);
}

function Terminal() {
	const [view, setView] = useState(() => frame(Number.POSITIVE_INFINITY));
	const root = useRef<HTMLDivElement>(null);
	const body = useRef<HTMLPreElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-measured whenever the transcript changes.
	useEffect(() => {
		const el = body.current;
		if (!el) return;
		const fit = () => {
			el.scrollTop = tail(el);
		};
		fit();
		const observer = new ResizeObserver(fit);
		observer.observe(el);
		return () => observer.disconnect();
	}, [view]);

	useEffect(() => {
		const el = root.current;
		if (!el || reducedMotion()) return;
		let raf = 0;
		let origin = 0;
		let pausedAt: number | null = null;
		let shown = -1;
		const tick = (now: number) => {
			// The page opens on the finished transcript, holds, then replays from the first keystroke.
			if (origin === 0) origin = now - SCRIPT.duration;
			let elapsed = now - origin;
			if (elapsed >= SCRIPT.duration + HOLD) {
				origin = now;
				elapsed = 0;
				shown = -1;
			}
			const next = frame(elapsed);
			if (next.key !== shown) {
				shown = next.key;
				setView(next);
			}
			raf = requestAnimationFrame(tick);
		};
		const play = () => {
			if (raf) return;
			if (pausedAt !== null) {
				origin += performance.now() - pausedAt;
				pausedAt = null;
			}
			raf = requestAnimationFrame(tick);
		};
		const pause = () => {
			if (!raf) return;
			cancelAnimationFrame(raf);
			raf = 0;
			pausedAt = performance.now();
		};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) (entry.isIntersecting ? play : pause)();
			},
			{ threshold: 0.2 }
		);
		observer.observe(el);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(raf);
		};
	}, []);

	return (
		<div
			aria-label="Terminal demo: ssh-add lists the keys Forged holds, GitHub accepts the right one, and a commit is signed and verified with the same key."
			className="auth-term"
			ref={root}
			role="img"
		>
			<div aria-hidden="true" className="auth-term-bar">
				<span className="auth-term-dot" />
				<span className="auth-term-dot" />
				<span className="auth-term-dot" />
				<span className="auth-term-title">ada@macbook-pro: ~</span>
			</div>
			<pre aria-hidden="true" className="auth-term-body" ref={body}>
				{view.lines.map((line, i) => (
					<span className="auth-term-line" key={i}>
						{line.map((part, j) => (
							<span className={`auth-term-${part.tone}`} key={j}>
								{part.text}
							</span>
						))}
						{i === view.lines.length - 1 && <span className="auth-term-cursor" />}
					</span>
				))}
			</pre>
		</div>
	);
}

// OpenSSH draws a key's fingerprint as "randomart" with this walk. A few of them, run long, fill the panel.
const ART = (() => {
	const cols = 25;
	const rows = 34;
	const visits = new Uint8Array(cols * rows);
	let seed = 20_261_208;
	for (const [startX, startY] of [
		[6, 6],
		[18, 9],
		[12, 17],
		[5, 25],
		[19, 27],
	]) {
		let x = startX;
		let y = startY;
		for (let i = 0; i < 300; i++) {
			seed = (seed * 48_271) % 2_147_483_647;
			const move = Math.floor((seed / 2_147_483_647) * 4);
			x = Math.min(cols - 1, Math.max(0, x + (move % 2 ? 1 : -1)));
			y = Math.min(rows - 1, Math.max(0, y + (move > 1 ? 1 : -1)));
			visits[y * cols + x] += 1;
		}
	}
	const cells = [...visits].flatMap((count, i) => (count ? [{ level: Math.min(count, 4) / 4, x: i % cols, y: Math.floor(i / cols) }] : []));
	return { cells, cols, rows };
})();

function Randomart() {
	return (
		<svg aria-hidden="true" fill="currentColor" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" viewBox={`0 0 ${ART.cols} ${ART.rows}`}>
			{ART.cells.map((cell) => (
				<rect height={0.92} key={`${cell.x}-${cell.y}`} opacity={cell.level} width={0.92} x={cell.x + 0.04} y={cell.y + 0.04} />
			))}
		</svg>
	);
}

function follow(event: PointerEvent<HTMLElement>) {
	if (event.pointerType !== "mouse") return;
	const pane = event.currentTarget;
	const box = pane.getBoundingClientRect();
	pane.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
	pane.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
	pane.setAttribute("data-spot", "");
}

export function AuthSplit({ children, label, sub, title }: { children: ReactNode; label: string; sub: string; title: string }) {
	return (
		<main className="auth-split">
			<div aria-hidden="true" className="auth-frame">
				<span className="auth-frame-seam" />
				<span className="auth-frame-seam" data-edge="foot" />
			</div>
			<section
				aria-labelledby="auth-title"
				className="auth-pane"
				onPointerLeave={(event) => event.currentTarget.removeAttribute("data-spot")}
				onPointerMove={follow}
			>
				<div aria-hidden="true" className="auth-pane-spot" />
				<header className="auth-head">
					<Link className="auth-logo" href="/">
						<Wordmark className="auth-wordmark" label="Forged" />
					</Link>
				</header>
				<div className="auth-pane-center">
					<div className="auth-intro">
						<h1 className="auth-headline" id="auth-title">
							{title}
						</h1>
						<p className="auth-sub">{sub}</p>
					</div>
					<Terminal />
				</div>
				<footer className="auth-foot">
					<span>© {new Date().getFullYear()} Forged</span>
					<span className="auth-foot-links">
						<Link href="/security">Security</Link>
						<Link href="/docs">Docs</Link>
					</span>
				</footer>
			</section>
			<section aria-label={label} className="auth-brand">
				<div aria-hidden="true" className="auth-brand-art">
					<Randomart />
				</div>
				<div className="auth-card">{children}</div>
			</section>
		</main>
	);
}
