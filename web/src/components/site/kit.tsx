import type { CSSProperties, ReactNode } from "react";

// The TUI wordmark (cli/internal/tui/ui/wordmark.go), kept as its half-block rows so the site and the terminal draw the same letters.
const WORDMARK = ["█▀▀ █▀█ █▀█ █▀▀▀ █▀▀ █▀▄", "█▀  █ █ █▀▄ █ ▀█ █▀▀ █ █", "▀   ▀▀▀ ▀ ▀ ▀▀▀▀ ▀▀▀ ▀▀ "];
const MARK_COLS = WORDMARK[0].length;

const MARK_CELLS = WORDMARK.flatMap((row, r) =>
	[...row].flatMap((ch, x) => {
		const cells: { x: number; y: number }[] = [];
		if (ch === "█" || ch === "▀") cells.push({ x, y: r * 2 });
		if (ch === "█" || ch === "▄") cells.push({ x, y: r * 2 + 1 });
		return cells;
	})
);

export function Wordmark({ className, gap = 0, label }: { className?: string; gap?: number; label?: string }) {
	return (
		<svg
			aria-hidden={label ? undefined : true}
			aria-label={label}
			className={className}
			fill="currentColor"
			role={label ? "img" : undefined}
			shapeRendering="crispEdges"
			viewBox={`0 0 ${MARK_COLS} 6`}
		>
			{MARK_CELLS.map((cell, i) => (
				<rect height={1 - gap} key={`${cell.x}-${cell.y}`} style={{ "--i": i } as CSSProperties} width={1 - gap} x={cell.x + gap / 2} y={cell.y + gap / 2} />
			))}
		</svg>
	);
}

export function Arrow() {
	return (
		// Four separate steps, so the hover can walk them one at a time.
		<svg aria-hidden="true" className="px" fill="currentColor" shapeRendering="crispEdges" viewBox="0 0 16 16">
			<path d="M3 0H16V12H12V4H3V0Z" />
			<path d="M8 8V4H12V8H8Z" />
			<path d="M4 12V8H8V12H4Z" />
			<path d="M0 16V12H4V16H0Z" />
		</svg>
	);
}

const AT = ["l0", "l1", "r1", "r0"] as const;

export function RailH({ edge = "top" }: { edge?: "top" | "bottom" }) {
	return (
		<>
			<span aria-hidden="true" className="rail-h" data-edge={edge} />
			{AT.map((at) => (
				<span aria-hidden="true" className="rail-cross" data-at={at} data-edge={edge} key={at} />
			))}
		</>
	);
}

export function RailsV() {
	return (
		<>
			<span className="rail-hatch" data-side="left" />
			<span className="rail-hatch" data-side="right" />
			{AT.map((at) => (
				<span className="rail-v" data-at={at} key={at} />
			))}
		</>
	);
}

export function Strip({ accent = true, facts, label }: { accent?: boolean; facts?: [string, string][]; label: string }) {
	return (
		<div className="strip" data-accent={accent ? "" : undefined} data-io>
			<span className="strip-label">{label}</span>
			{facts && (
				<dl>
					{facts.map(([term, value]) => (
						<div key={term}>
							<dt>{term}:</dt>
							<dd>{value}</dd>
						</div>
					))}
				</dl>
			)}
		</div>
	);
}

export function Facts({ items }: { items: [string, string][] }) {
	return (
		<ol className="facts" data-io data-rise>
			{items.map(([label, text], i) => (
				<li key={label}>
					<span className="lp-label">
						<i>{String(i + 1).padStart(2, "0")}</i>
						{label}
					</span>
					<p>{text}</p>
				</li>
			))}
		</ol>
	);
}

export function ArrowLink({ children, href }: { children: ReactNode; href: string }) {
	return (
		<a className="arrow-link" href={href}>
			<span className="arrow-link-text">{children}</span>
			<Arrow />
		</a>
	);
}
