import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Install } from "@/components/site/copy";
import { REPO } from "@/components/site/data";
import { Arrow, RailH } from "@/components/site/kit";
import { Lines } from "@/components/site/motion";
import { Callout, Term } from "@/components/site/prose";
import { Site } from "@/components/site/shell";
import { Slab } from "@/components/site/slab";
import { Toc } from "@/components/site/toc";
import "@/components/site/pages.css";

export const metadata: Metadata = {
	title: "Forged docs: install, set up and sync your SSH keys",
	description: "Install Forged, bring your SSH keys into the vault, route the right key to each host, sign commits and sync across machines.",
};

const SECTIONS: [string, string][] = [
	["installation", "Install"],
	["setup", "First run"],
	["usage", "Everyday use"],
	["key-management", "Managing keys"],
	["host-matching", "Key routing"],
	["git-signing", "Commit signing"],
	["sync", "Sync"],
	["configuration", "Configuration"],
	["commands", "Commands"],
];

export default function DocsPage() {
	return (
		<Site>
			<section className="hero" data-page>
				<div className="lp-frame">
					<div className="strip">
						<span className="strip-label">Documentation</span>
					</div>
					<Lines as="h1" className="lp-h1" delay={120} lines={["Set up once.", "SSH and Git just work."]} />
					<p className="hero-sub" data-io data-rise style={{ "--d": "420ms" } as CSSProperties}>
						Install Forged, bring your keys in and let the agent do the rest. This page takes you from the first run to signed commits and sync.
					</p>
					<div className="hero-cta" data-io data-rise style={{ "--d": "540ms" } as CSSProperties}>
						<Install />
						<a className="btn" data-kind="outline" href={REPO}>
							View on GitHub
							<Arrow />
						</a>
					</div>
				</div>
			</section>

			<div className="docs">
				<RailH />
				<div className="lp-frame docs-grid">
					<Toc items={SECTIONS} />
					<article className="doc">
						<section id="installation">
							<h2>Install</h2>
							<p>Forged is one command-line app for macOS, Linux and Windows. It installs from npm.</p>
							<Term lines={["$ npm i -g forgedssh"]} title="Install" />
							<p>
								Forged tells you when a new version is out. Update with <code>forged update</code>, or press <code>u</code> inside the app.
							</p>
						</section>

						<section id="setup">
							<h2>First run</h2>
							<Term lines={["$ forged"]} title="Open Forged" />
							<p>The first run sets up three things.</p>
							<ol>
								<li>
									<b>Your vault.</b> Create one and choose a master password, or sign in to restore the vault you already have.
								</li>
								<li>
									<b>SSH.</b> Forged adds one <code>Include</code> line at the top of <code>~/.ssh/config</code>, pointing at its own file in{" "}
									<code>~/.config/forged/ssh/</code>. Your host blocks stay as they are, and the previous config is saved as{" "}
									<code>~/.ssh/config.forged-backup</code>.
								</li>
								<li>
									<b>The background service.</b> It runs the agent, so your keys are available whenever SSH or Git asks.
								</li>
							</ol>
							<Callout label="Keep your master password safe">
								<p>It never leaves your machine, so nobody can reset it for you. That includes us.</p>
							</Callout>
						</section>

						<section id="usage">
							<h2>Everyday use</h2>
							<p>
								There is nothing new to learn. Forged speaks the standard SSH agent protocol, so <code>ssh</code>, <code>git</code>, <code>scp</code> and{" "}
								<code>rsync</code> use it without any flags.
							</p>
							<Term
								lines={["$ ssh deploy@api.acme.dev", "$ git push origin main", "# See which keys the agent holds", "$ ssh-add -l"]}
								title="Work as usual"
							/>
							<h3>Unlocking</h3>
							<p>
								Unlocking opens a session. It ends after 4 hours, when your screen locks or when the machine sleeps. On macOS and Windows you can open it
								again with Touch ID or Windows Hello, and Forged asks for the master password itself every 7, 15 or 30 days.
							</p>
							<p>
								On a Linux server with no desktop, run <code>forged --headless</code> once. Forged then keeps an unlock key in a file, so the agent can
								start without a prompt.
							</p>
						</section>

						<section id="key-management">
							<h2>Managing keys</h2>
							<p>
								Everything happens inside <code>forged</code>. The app has five tabs.
							</p>
							<div className="table-wrap">
								<table>
									<thead>
										<tr>
											<th scope="col">Tab</th>
											<th scope="col">What it is for</th>
										</tr>
									</thead>
									<tbody>
										<tr>
											<td>Overview</td>
											<td>Agent, signing and sync status at a glance, with your recent keys.</td>
										</tr>
										<tr>
											<td>Keys</td>
											<td>Generate, import, view, rename, export and delete keys.</td>
										</tr>
										<tr>
											<td>SSH &amp; Git</td>
											<td>Turn SSH integration and commit signing on or off.</td>
										</tr>
										<tr>
											<td>Account</td>
											<td>Sign in, sync, lock, and change master password settings.</td>
										</tr>
										<tr>
											<td>Health</td>
											<td>Checks for this machine, with one-step repair.</td>
										</tr>
									</tbody>
								</table>
							</div>
							<h3>Bringing keys in</h3>
							<ul>
								<li>
									<b>Generate</b> a new Ed25519 key.
								</li>
								<li>
									<b>Import</b> from your <code>~/.ssh</code> directory, a key file, 1Password, Bitwarden or a Forged export. You can also paste a key.
								</li>
							</ul>
							<p>RSA, ECDSA and Ed25519 keys can sign. Old DSA keys stay in the vault so you can recover them, but Forged never offers them to a server.</p>
							<p>If you copy a private key, Forged clears it from your clipboard after 45 seconds.</p>
						</section>

						<section id="host-matching">
							<h2>Key routing</h2>
							<p>
								An SSH server hangs up after a handful of wrong keys. With ten keys in your agent, the right one may never get its turn. Forged works out
								which key each host and repo accepts, and offers that one first.
							</p>
							<ul>
								<li>Each connection is offered at most three keys: the one that is known to work, then the likeliest fallbacks.</li>
								<li>GitHub and GitLab repos are checked against the repo itself, so two accounts on the same host each get their own key.</li>
								<li>What Forged learns is stored inside the encrypted vault and syncs with it. Only public keys are written to disk for routing.</li>
							</ul>
							<p>
								A <code>Host</code> block of your own still wins if you place it above the Forged include.
							</p>
							<Callout label="Where routing runs">
								<p>
									Routing runs on macOS and Linux with OpenSSH 8.0 or newer. On Windows, and with older OpenSSH, Forged works as a standard agent.
									Routed connections don't use SSH connection sharing (<code>ControlMaster</code>).
								</p>
							</Callout>
						</section>

						<section id="git-signing">
							<h2>Commit signing</h2>
							<p>Git can sign commits with an SSH key instead of GPG. Forged sets that up for you.</p>
							<ol>
								<li>
									In the Keys tab, select a key and press <code>g</code>. You can also choose one in the SSH &amp; Git tab.
								</li>
								<li>Commit as you always do. Git asks the agent to sign, and the private key stays in the vault.</li>
								<li>Add the same public key to GitHub or GitLab as a signing key to get the Verified badge.</li>
							</ol>
							<Term
								lines={[
									'$ git commit -m "Rotate deploy key"',
									"[main a41c9e2] Rotate deploy key",
									"$ git verify-commit HEAD",
									'Good "git" signature for ada@acme.dev with ED25519 key SHA256:Qm3vR8tYk9LdUw2x',
								]}
								title="Signed and verified"
							/>
							<p>
								Forged changes your global Git signing settings, including the allowed signers file that Git verifies against. It leaves repo-local config
								alone.
							</p>
						</section>

						<section id="sync">
							<h2>Sync</h2>
							<p>
								Sync keeps the same vault on every machine. Open the Account tab and sign in with GitHub or Google. Your browser shows a short code, like{" "}
								<code>FORGE-7F3A</code>. Check that it matches the one in your terminal, then continue.
							</p>
							<h3>On a new machine</h3>
							<ol>
								<li>Install Forged and run it.</li>
								<li>Choose to restore, and sign in.</li>
								<li>Enter your master password. Your keys are there.</li>
							</ol>
							<h3>What leaves your machine</h3>
							<p>
								The encrypted vault, and a wrapped copy of its key that only your master password can open. The server can read neither. When two machines
								change the vault at once, Forged merges the changes on your device, key by key.
							</p>
							<p>
								<Link href="/security">Read the security model</Link> for the details.
							</p>
						</section>

						<section id="configuration">
							<h2>Configuration</h2>
							<p>
								Most settings live in the app. The same values are stored in <code>~/.config/forged/config.toml</code>.
							</p>
							<Term
								file
								lines={["[agent]", "disabled = false", "", "[security]", 'master_password_interval = "7d"  # 7d, 15d or 30d', "headless_unlock = false"]}
								title="config.toml"
							/>
							<h3>Environment variables</h3>
							<div className="table-wrap">
								<table>
									<thead>
										<tr>
											<th scope="col">Variable</th>
											<th scope="col">Effect</th>
										</tr>
									</thead>
									<tbody>
										<tr>
											<td>FORGED_COLOR_SCHEME</td>
											<td>
												Set to <code>light</code> or <code>dark</code> to stop Forged following your terminal.
											</td>
										</tr>
										<tr>
											<td>FORGED_ASCII=1</td>
											<td>Draw with plain ASCII, for terminals without good Unicode support.</td>
										</tr>
										<tr>
											<td>FORGED_ANIMATIONS=0</td>
											<td>Turn animation off.</td>
										</tr>
									</tbody>
								</table>
							</div>
						</section>

						<section id="commands">
							<h2>Commands</h2>
							<div className="table-wrap">
								<table>
									<thead>
										<tr>
											<th scope="col">Command</th>
											<th scope="col">What it does</th>
										</tr>
									</thead>
									<tbody>
										<tr>
											<td>forged</td>
											<td>Open Forged. Also repairs this machine's setup if something is off.</td>
										</tr>
										<tr>
											<td>forged doctor</td>
											<td>
												Check this machine from the terminal. Add <code>--fix</code> to repair what it finds.
											</td>
										</tr>
										<tr>
											<td>forged logs</td>
											<td>
												Follow the logs. Takes <code>daemon</code>, <code>stderr</code> or <code>tui</code>.
											</td>
										</tr>
										<tr>
											<td>forged update</td>
											<td>Update to the latest version.</td>
										</tr>
										<tr>
											<td>forged version</td>
											<td>Print the version.</td>
										</tr>
										<tr>
											<td>forged daemon</td>
											<td>Run the background service in the foreground, for debugging.</td>
										</tr>
									</tbody>
								</table>
							</div>
							<h3>If something looks wrong</h3>
							<p>
								Start with <code>forged doctor</code>. It shows which SSH agent your config points at and what needs repair. To switch to another tool,
								turn off SSH integration in the SSH &amp; Git tab first. That removes only what Forged added and leaves the rest of <code>~/.ssh</code>{" "}
								alone.
							</p>
							<p>
								Still stuck? <a href={`${REPO}/issues`}>Open an issue on GitHub</a>.
							</p>
						</section>
					</article>
				</div>
			</div>
			<Slab />
		</Site>
	);
}
