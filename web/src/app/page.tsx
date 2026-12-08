import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AgentDemo } from "@/components/site/agent-demo";
import { Compare } from "@/components/site/compare";
import { Install } from "@/components/site/copy";
import { REPO } from "@/components/site/data";
import { DocsLabel } from "@/components/site/header";
import { HeroDemo } from "@/components/site/hero-demo";
import { Arrow, ArrowLink, Facts, RailH, Strip, Title } from "@/components/site/kit";
import { Lines, Tick } from "@/components/site/motion";
import { Site } from "@/components/site/shell";
import { SigningDemo } from "@/components/site/signing-demo";
import { Slab } from "@/components/site/slab";
import { SyncDemo } from "@/components/site/sync-demo";
import { VaultDemo } from "@/components/site/vault-demo";

export const metadata: Metadata = {
	title: "Forged: your SSH keys, encrypted, on every machine",
	description:
		"Forged keeps every SSH key in an encrypted vault, hands SSH and Git the right key for each host, signs your commits and syncs end-to-end encrypted across macOS, Linux and Windows.",
};

const INDEX = [
	["Vault", "vault", "Every key encrypted on disk. Decrypted only to sign."],
	["Agent", "agent", "The right key for each host, picked before SSH asks."],
	["Signing", "signing", "Verified commits from the keys you already have."],
	["Sync", "sync", "Your keys on every machine. We can't read them."],
];

function Hero() {
	return (
		<section className="hero">
			<div className="lp-frame">
				<div className="strip" data-anim style={{ "--d": "50ms" } as CSSProperties}>
					<span className="strip-label">One vault · Every key · Every machine</span>
				</div>
				<Title lines={["Your SSH keys, encrypted.", "On every machine you use."]} words />
				<p className="hero-sub" data-anim style={{ "--d": "550ms" } as CSSProperties}>
					<span>Forged keeps every private key in an encrypted vault instead of plain files in ~/.ssh.</span>{" "}
					<span>Its agent hands SSH and Git the right key for each host, and signs your commits.</span>{" "}
					<span>Sync is end-to-end encrypted, so the server only ever holds ciphertext.</span>
				</p>
				<div className="hero-cta" data-anim style={{ "--d": "700ms" } as CSSProperties}>
					<Link className="btn" href="/docs">
						<DocsLabel />
						<Arrow />
					</Link>
					<Install />
				</div>
				<HeroDemo />
			</div>
		</section>
	);
}

function Index() {
	return (
		<section aria-label="What Forged does" className="index">
			<RailH />
			<div className="lp-frame">
				<ol>
					{INDEX.map(([name, id, line], i) => (
						<li key={id}>
							<a href={`#${id}`}>
								<span className="lp-label">
									{String(i + 1).padStart(2, "0")} / {name}
								</span>
								<p>{line}</p>
							</a>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

function Vault() {
	return (
		<section className="lp-sec" data-tone="alt" id="vault">
			<RailH />
			<div className="lp-frame">
				<Strip
					facts={[
						["Cipher", "AES-256-GCM"],
						["Key derivation", "Argon2id"],
						["In memory", "Locked pages"],
					]}
					label="01 // Vault"
				/>
				<div className="sec-head">
					<div>
						<Lines className="lp-h2" lines={["Every key encrypted before it touches the disk."]} />
						<p className="lp-prose" data-io data-rise>
							A private key in ~/.ssh is a plain file that any program you run can read. Forged keeps your keys in one vault sealed with your master
							password, and decrypts a key only for the moment it signs.
						</p>
					</div>
				</div>
				<VaultDemo />
				<div className="sec-foot">
					<span className="lp-label">Moving in</span>
					<h3 className="lp-h3">Bring your keys from ~/.ssh, 1Password or Bitwarden in one step.</h3>
					<ArrowLink href="/security">How the vault works</ArrowLink>
				</div>
			</div>
		</section>
	);
}

function Agent() {
	return (
		<section className="lp-sec" id="agent">
			<RailH />
			<div className="lp-frame">
				<Strip
					facts={[
						["Protocol", "Standard ssh-agent"],
						["Your config", "One include line"],
						["Routing", "Per connection"],
					]}
					label="02 // Agent"
				/>
				<div className="sec-head" data-split>
					<div>
						<Lines className="lp-h2" lines={["The right key for every host, every time."]} />
						<p className="lp-prose" data-io data-rise>
							Forged speaks the standard agent protocol, so ssh, git, scp and rsync already know how to use it. It learns which key each host and repo
							accepts and offers only that one.
						</p>
					</div>
					<Facts
						items={[
							["SSH", "One Include line in ~/.ssh/config. Your own host blocks stay untouched."],
							["Git", "Clone, pull and push over SSH with no per-repo setup."],
							["Routes", "Learned per host and per repo, and kept inside the vault."],
						]}
					/>
				</div>
				<AgentDemo />
				<div className="numerals">
					<div aria-label="From 6 keys offered down to 1" className="stripe" data-io data-rise role="img">
						<span className="tick">6</span>
						<svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 40 20">
							<path d="M0 10h38M30 3l8 7-8 7" />
						</svg>
						<Tick from={6} to={1} />
					</div>
					<div>
						<p className="lp-prose">
							An OpenSSH server hangs up after six failed keys. Forged narrows each connection to the one key that works, so the seventh key in your agent
							is never the problem.
						</p>
						<ArrowLink href="/docs#host-matching">How routing works</ArrowLink>
						<p className="note" style={{ marginTop: "1.25rem" }}>
							Per-connection routing runs on macOS and Linux. Windows uses the standard agent.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}

function Signing() {
	return (
		<section className="lp-sec" data-tone="alt" id="signing">
			<RailH />
			<div className="lp-frame">
				<Strip
					facts={[
						["Format", "SSH signatures"],
						["Setup", "One keypress"],
						["GPG", "Not needed"],
					]}
					label="03 // Signing"
				/>
				<div className="sec-head" data-split>
					<div>
						<Lines className="lp-h2" lines={["Pick a key. Every commit is signed."]} />
						<p className="lp-prose" data-io data-rise>
							Commit signing usually means a GPG setup nobody finishes. In Forged you choose a key once, and Git signs every commit with it through the
							agent. The private key stays in the vault.
						</p>
					</div>
					<Facts
						items={[
							["Choose", "Press g on any key, or pick one in the SSH & Git tab."],
							["Commit", "git commit works exactly as before. Forged does the signing."],
							["Verify", "Add the public key to GitHub or GitLab for the Verified badge."],
						]}
					/>
				</div>
				<SigningDemo />
				<div className="sec-foot">
					<span className="lp-label">No keyring to babysit</span>
					<h3 className="lp-h3">Signed history, without the afternoon of setup.</h3>
					<ArrowLink href="/docs#git-signing">Set up signing</ArrowLink>
				</div>
			</div>
		</section>
	);
}

function Sync() {
	return (
		<section className="lp-sec" id="sync">
			<RailH />
			<div className="lp-frame">
				<h2 className="sr">Sync</h2>
				<Strip
					accent={false}
					facts={[
						["Server holds", "Ciphertext"],
						["Password", "Never sent"],
						["Keys derived", "On your device"],
						["At rest", "AES-256"],
					]}
					label="04 // Sync"
				/>
				<SyncDemo />
				<div className="split">
					<div>
						<p className="lp-label lp-kicker">Zero knowledge</p>
						<h3 className="lp-h3">One password opens your vault on every machine. It never leaves them.</h3>
						<p className="lp-prose" style={{ marginBottom: "1.75rem" }}>
							Your master password derives the vault key on your own device. The server receives an encrypted vault and a wrapped key it cannot open, so a
							breach on our side leaks nothing usable.
						</p>
						<ArrowLink href="/docs#sync">How sync works</ArrowLink>
					</div>
					<div className="lp-stat" data-io data-rise>
						<div aria-label="0" className="stripe" data-io role="img">
							0
						</div>
						<span className="lp-label">Private keys the server can read</span>
					</div>
				</div>
				<div className="lp-block">
					<p className="lp-label lp-kicker">The comparison</p>
					<h3 className="lp-h3">A key manager. Not a password manager with a key feature.</h3>
					<p className="lp-prose">
						1Password and Bitwarden can hold SSH keys, bundled with everything else they do. Forged does this one job, in the open, on every platform you work
						on.
					</p>
					<Compare />
				</div>
			</div>
		</section>
	);
}

function OpenSource() {
	return (
		<section className="lp-sec" data-tone="alt" style={{ paddingBlock: "clamp(3rem, 5vw, 4rem)" }}>
			<RailH />
			<div className="lp-frame">
				<h2 className="sr">Open source</h2>
				<div style={{ marginBottom: "1.75rem" }}>
					<Strip label="Open source" />
				</div>
				<div className="chips">
					<ul>
						{[
							["Licence", "MIT"],
							["Written in", "Go"],
							["Install with", "npm"],
						].map(([term, value]) => (
							<li className="chip lp-label" key={term}>
								<span>{term}</span>
								<b>{value}</b>
							</li>
						))}
					</ul>
					<ArrowLink href={REPO}>Read the source</ArrowLink>
				</div>
			</div>
		</section>
	);
}

export default function Home() {
	return (
		<Site>
			<Hero />
			<Index />
			<Vault />
			<Agent />
			<Signing />
			<Sync />
			<OpenSource />
			<Slab />
		</Site>
	);
}
