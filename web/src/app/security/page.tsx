import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { REPO } from "@/components/site/data";
import { DocsLabel } from "@/components/site/header";
import { Arrow, ArrowLink, RailH, Strip, Title } from "@/components/site/kit";
import { Lines } from "@/components/site/motion";
import { Site } from "@/components/site/shell";
import { Slab } from "@/components/site/slab";
import "@/components/site/pages.css";

export const metadata: Metadata = {
	title: "Forged security: how your SSH keys are encrypted",
	description:
		"How Forged derives your vault key from your master password, what it encrypts with, what the sync server stores, and what an attacker gets in each scenario.",
};

const CHAIN = [
	[
		"Derive",
		"Your password becomes a master key",
		"Argon2id turns your master password and a random salt into a key. It is slow and memory-hungry on purpose, so guessing is expensive.",
		"The salt and cost settings",
	],
	["Stretch", "The master key is stretched", "HKDF-SHA256 derives a second key from it. This is the only key that ever touches the wrapped vault key.", "Nothing"],
	[
		"Unwrap",
		"The vault key is unwrapped",
		"The stretched key opens the Protected Symmetric Key: your real vault key, stored wrapped. Changing your password rewraps this one key.",
		"The wrapped vault key",
	],
	[
		"Open",
		"The vault key opens your keys",
		"AES-256-GCM decrypts a private key only when it has to sign, in memory that is locked and then wiped.",
		"The encrypted vault",
	],
];

const SPECS = [
	["Cipher", "AES-256-GCM", "Authenticated encryption with a fresh 12-byte nonce for every write."],
	["Key derivation", "Argon2id", "3 passes over 64 MiB of memory on 4 lanes, with a 32-byte salt."],
	["Key stretch", "HKDF-SHA256", "Separates the key that unwraps your vault from the one your password derives."],
	["In memory", "Locked pages", "Private keys are decrypted on demand, kept out of swap and zeroed after use."],
	["On disk", "Atomic writes", "The vault file is replaced whole under a lock file, so a crash can't leave it half written."],
	["Agent socket", "Owner only", "Mode 0600 on macOS and Linux. On Windows the named pipes are limited to your account."],
];

const THREATS = [
	[
		"Someone copies your disk",
		"They get the vault file, which is AES-256-GCM ciphertext. Opening it means guessing your master password, and every guess costs a full Argon2id run over 64 MiB of memory.",
	],
	[
		"Our server is breached",
		"The attacker gets what we store: ciphertext, a wrapped key and the Argon2id settings. That is the same guessing problem as a copied disk. The server never checks your password, so there is no password database to steal.",
	],
	[
		"Someone reads your network",
		"Sync only ever sends the encrypted vault and the wrapped key. Neither is useful without your master password, which is never sent anywhere.",
	],
	[
		"Another account on your machine",
		"The agent socket is readable by your user only, and on macOS and Linux Forged also checks who is on the other end of each connection. On Windows the pipes are limited to your account.",
	],
	[
		"A program running as you",
		"This is the limit of any SSH agent. While your session is open, software running under your account can ask the agent to sign. It cannot take a private key out: the agent protocol only lists public keys and signs. Sessions end after 4 hours, on screen lock and on sleep.",
	],
	[
		"You forget your master password",
		"There is no reset. Nobody else can derive your key, which is the whole point. Pick a password you can keep, and store it somewhere safe.",
	],
];

const SERVER = ["Encrypted vault", "Wrapped vault key", "Salt and Argon2id settings", "Your name and email", "Sync version numbers"];
const LOCAL = ["Master password", "Master key and stretched key", "Unwrapped vault key", "Private keys in plaintext"];

export default function SecurityPage() {
	return (
		<Site>
			<section className="hero" data-page>
				<div className="lp-frame">
					<div className="strip" data-anim style={{ "--d": "50ms" } as CSSProperties}>
						<span className="strip-label">Security</span>
					</div>
					<Title lines={["Your keys are locked", "before they leave", "your machine."]} />
					<p className="hero-sub" data-anim style={{ "--d": "320ms" } as CSSProperties}>
						Forged encrypts your vault on your own device, with a key only your master password can derive. The server stores ciphertext it has no way to
						open. This page shows how that works, and where the limits are.
					</p>
					<div className="hero-cta" data-anim style={{ "--d": "440ms" } as CSSProperties}>
						<Link className="btn" href="/docs">
							<DocsLabel />
							<Arrow />
						</Link>
						<a className="btn" data-kind="outline" href={REPO}>
							Read the source
							<Arrow />
						</a>
					</div>
				</div>
			</section>

			<section className="lp-sec" data-tone="alt" id="key-hierarchy">
				<RailH />
				<div className="lp-frame">
					<Strip
						facts={[
							["Runs on", "Your device"],
							["Password", "Never sent"],
							["Password change", "Rewraps one key"],
						]}
						label="01 // Key hierarchy"
					/>
					<div className="sec-head">
						<div>
							<Lines className="lp-h2" lines={["One password. Four steps to your keys."]} />
							<p className="lp-prose" data-io data-rise>
								Your master password never encrypts the vault directly. It unlocks a chain of keys, and every step of that chain runs on your machine.
								Below each step is the most the server ever holds for it.
							</p>
						</div>
					</div>
					<ol className="chain" data-io data-rise>
						{CHAIN.map(([label, title, text, server], i) => (
							<li key={label}>
								<span className="lp-label">
									<i>{String(i + 1).padStart(2, "0")}</i>
									{label}
								</span>
								<h3>{title}</h3>
								<p>{text}</p>
								<dl>
									<dt>Server holds</dt>
									<dd>{server}</dd>
								</dl>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section className="lp-sec" id="primitives">
				<RailH />
				<div className="lp-frame">
					<Strip
						facts={[
							["Symmetric", "AES-256-GCM"],
							["Password hashing", "Argon2id"],
							["Signing keys", "RSA, ECDSA, Ed25519"],
						]}
						label="02 // Primitives"
					/>
					<div className="sec-head">
						<div>
							<Lines className="lp-h2" lines={["Standard cryptography, used the boring way."]} />
							<p className="lp-prose" data-io data-rise>
								Nothing here is home-made. These are the exact primitives and settings in the code that ships.
							</p>
						</div>
					</div>
					<ul className="specs" data-io data-rise>
						{SPECS.map(([label, value, text]) => (
							<li key={label}>
								<span className="lp-label">{label}</span>
								<b>{value}</b>
								<p>{text}</p>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section className="lp-sec" data-tone="alt" id="threat-model">
				<RailH />
				<div className="lp-frame">
					<Strip
						accent={false}
						facts={[
							["Server holds", "Ciphertext"],
							["Private keys readable by us", "0"],
						]}
						label="03 // Threat model"
					/>
					<div className="sec-head">
						<div>
							<Lines className="lp-h2" lines={["What an attacker actually gets."]} />
							<p className="lp-prose" data-io data-rise>
								Six situations, answered plainly. That includes the ones where Forged can't help you.
							</p>
						</div>
					</div>
					<div className="threats">
						<div className="acc">
							{THREATS.map(([title, text], i) => (
								<details key={title} name="threat" open={i === 0}>
									<summary>
										{title}
										<i aria-hidden="true" />
									</summary>
									<p>{text}</p>
								</details>
							))}
						</div>
						<div className="ledger">
							<div aria-hidden="true" className="ledger-bar">
								<i />
								<i />
								<i />
								<span>who holds what</span>
							</div>
							<section>
								<h3>Stored on the server</h3>
								<ul>
									{SERVER.map((item) => (
										<li key={item}>
											<span>{item}</span>
											<span>stored</span>
										</li>
									))}
								</ul>
							</section>
							<section data-local>
								<h3>Never leaves your machine</h3>
								<ul>
									{LOCAL.map((item) => (
										<li key={item}>
											<span>{item}</span>
											<span>local only</span>
										</li>
									))}
								</ul>
							</section>
						</div>
					</div>
					<div className="sec-foot">
						<span className="lp-label">Open source</span>
						<h3 className="lp-h3">Don't take our word for it. The vault code is public.</h3>
						<ArrowLink href={`${REPO}/tree/main/cli/internal/vault`}>Read the vault code</ArrowLink>
					</div>
				</div>
			</section>
			<Slab />
		</Site>
	);
}
