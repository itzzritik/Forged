import Link from "next/link";
import { Logo } from "../logo";
import { REPO } from "./data";
import { Wordmark } from "./kit";

const COLUMNS = [
	[
		"Product",
		[
			["Vault", "/#vault"],
			["Agent", "/#agent"],
			["Signing", "/#signing"],
			["Sync", "/#sync"],
		],
	],
	[
		"Resources",
		[
			["Docs", "/docs"],
			["Security", "/security"],
			["Releases", `${REPO}/releases`],
		],
	],
	[
		"Developers",
		[
			["GitHub", REPO],
			["npm", "https://www.npmjs.com/package/forgedssh"],
			["Report an issue", `${REPO}/issues`],
		],
	],
	[
		"Account",
		[
			["Log in", "/login"],
			["Dashboard", "/dashboard"],
		],
	],
] as const;

export function Footer() {
	return (
		<footer className="lp-foot">
			<div className="lp-frame">
				<div className="foot-grid">
					<div>
						<Link className="lp-logo" data-io href="/">
							<Logo />
						</Link>
						<p>SSH keys, encrypted, on every machine you use.</p>
						<span className="lp-label">Open source under the MIT licence</span>
					</div>
					{COLUMNS.map(([title, links]) => (
						<div className="foot-col" key={title}>
							<h3 className="lp-label">{title}</h3>
							<ul>
								{links.map(([name, href]) => (
									<li key={name}>
										<Link className="lp-label" href={href}>
											{name}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
				<div className="foot-mark" data-io>
					<Wordmark gap={0.08} />
				</div>
				<div className="foot-base lp-label">
					<span>© {new Date().getFullYear()} Forged</span>
					<span>
						<Link href="/security">Security</Link> · <a href={REPO}>GitHub</a>
					</span>
				</div>
			</div>
		</footer>
	);
}
