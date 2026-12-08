"use client";

import { type CSSProperties, useState } from "react";
import { REPO } from "./data";

// level: 3 = yes, 2 = with conditions, 1 = barely, 0 = no.
type Row = [tool: string, detail: string, answer: string, level: number];

interface Question {
	note: string;
	rows: Row[];
	sub: string;
	tab: string;
	title: string;
}

const QUESTIONS: Question[] = [
	{
		tab: "Standalone",
		sub: "No bundle",
		title: "Works without a password manager",
		note: "A key manager you can adopt without moving your passwords anywhere.",
		rows: [
			["Forged", "One binary", "Yes", 3],
			["1Password", "SSH agent inside the app", "Needs 1Password", 0],
			["Bitwarden", "SSH agent inside the app", "Needs Bitwarden", 0],
			["Secretive", "macOS app", "Yes", 3],
			["ssh-agent", "Ships with OpenSSH", "Yes", 3],
		],
	},
	{
		tab: "Platforms",
		sub: "Where it runs",
		title: "Runs on the machines you actually use",
		note: "Laptops, servers and the Windows box under the desk.",
		rows: [
			["Forged", "amd64 and arm64", "macOS, Linux, Windows", 3],
			["1Password", "Desktop app", "macOS, Linux, Windows", 3],
			["Bitwarden", "Desktop app", "macOS, Linux, Windows", 3],
			["Secretive", "Secure Enclave", "macOS only", 1],
			["ssh-agent", "With OpenSSH", "macOS, Linux, Windows", 3],
		],
	},
	{
		tab: "Key sync",
		sub: "New machine",
		title: "Your keys follow you to a new machine",
		note: "Log in, type your master password, and the vault is there.",
		rows: [
			["Forged", "End-to-end encrypted", "Yes", 3],
			["1Password", "Through your 1Password vault", "With an account", 2],
			["Bitwarden", "Through your Bitwarden vault", "With an account", 2],
			["Secretive", "Keys cannot leave the Secure Enclave", "No", 0],
			["ssh-agent", "Copy the files yourself", "No", 0],
		],
	},
	{
		tab: "Key routing",
		sub: "Right key per host",
		title: "Picks the right key for each host",
		note: "Without routing, SSH offers keys in order until the server gives up.",
		rows: [
			["Forged", "macOS and Linux", "Learned automatically", 3],
			["1Password", "IdentityFile per host", "By hand", 1],
			["Bitwarden", "IdentityFile per host", "By hand", 1],
			["Secretive", "IdentityFile per host", "By hand", 1],
			["ssh-agent", "IdentityFile per host", "By hand", 1],
		],
	},
	{
		tab: "At rest",
		sub: "On disk",
		title: "Private keys are encrypted on disk",
		note: "A stolen laptop or a curious process should find ciphertext, not key files.",
		rows: [
			["Forged", "Argon2id and AES-256-GCM", "Always", 3],
			["1Password", "Inside the 1Password vault", "Always", 3],
			["Bitwarden", "Inside the Bitwarden vault", "Always", 3],
			["Secretive", "Inside the Secure Enclave", "Always", 3],
			["ssh-agent", "Only keys you gave a passphrase", "Up to you", 1],
		],
	},
	{
		tab: "Open source",
		sub: "Auditable",
		title: "You can read the code that holds your keys",
		note: "The Forged client, agent and sync server are all in one public repository.",
		rows: [
			["Forged", "MIT licence", "Yes", 3],
			["1Password", "Proprietary", "No", 0],
			["Bitwarden", "Source available on GitHub", "Yes", 3],
			["Secretive", "MIT licence", "Yes", 3],
			["ssh-agent", "Part of OpenSSH", "Yes", 3],
		],
	},
];

const WIDTH = [0.03, 0.3, 0.6, 1];

export function Compare() {
	const [active, setActive] = useState(0);
	const [paused, setPaused] = useState(false);
	const question = QUESTIONS[active];
	const next = () => setActive((i) => (i + 1) % QUESTIONS.length);

	return (
		<div className="cmp" data-io data-paused={paused ? "" : undefined} data-rise>
			<div aria-label="Comparison questions" className="cmp-tabs" role="tablist">
				{QUESTIONS.map((item, i) => (
					<button
						aria-controls="cmp-panel"
						aria-selected={i === active}
						className="cmp-tab"
						id={`cmp-tab-${i}`}
						key={item.tab}
						onClick={() => setActive(i)}
						role="tab"
						type="button"
					>
						<b>{item.tab}</b>
						<span>{item.sub}</span>
						{/* The progress line is the auto-advance timer: when its animation ends, the next tab opens. */}
						<i onAnimationEnd={next} />
					</button>
				))}
			</div>
			<div aria-labelledby={`cmp-tab-${active}`} id="cmp-panel" role="tabpanel">
				<div className="cmp-head">
					<div>
						<h4>{question.title}</h4>
						<p>{question.note}</p>
					</div>
					<div className="cmp-ctl">
						<span className="lp-label">
							{String(active + 1).padStart(2, "0")} / {String(QUESTIONS.length).padStart(2, "0")}
						</span>
						<button className="btn" data-kind="outline" onClick={() => setPaused((value) => !value)} type="button">
							{paused ? "Play" : "Pause"}
						</button>
					</div>
				</div>
				<table>
					<thead>
						<tr className="lp-label">
							<th scope="col" style={{ width: "30%" }}>
								Tool
							</th>
							<th scope="col">
								<span className="sr">Coverage</span>
							</th>
							<th scope="col" style={{ width: "30%" }}>
								Answer
							</th>
						</tr>
					</thead>
					<tbody>
						{question.rows.map(([tool, detail, answer, level], i) => (
							<tr data-us={i === 0 ? "" : undefined} key={tool}>
								<td>
									<b>{tool}</b>
									<span>{detail}</span>
								</td>
								<td>
									<div className="cmp-bar" style={{ "--v": WIDTH[level] } as CSSProperties} />
								</td>
								<td>
									<span className="cmp-ans lp-label" data-level={level}>
										{answer}
									</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<p className="cmp-note">
					Summarised from each tool's public documentation. If a row is out of date, <a href={`${REPO}/issues`}>open an issue</a> and it gets fixed.
				</p>
			</div>
		</div>
	);
}
