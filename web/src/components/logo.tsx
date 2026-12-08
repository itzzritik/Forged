import type { CSSProperties } from "react";
import "./logo.css";

// The TUI wordmark (cli/internal/tui/ui/wordmark.go), kept as its half-block rows so the site and the terminal draw the same letters.
const ROWS = ["█▀▀ █▀█ █▀█ █▀▀▀ █▀▀ █▀▄", "█▀  █ █ █▀▄ █ ▀█ █▀▀ █ █", "▀   ▀▀▀ ▀ ▀ ▀▀▀▀ ▀▀▀ ▀▀ "];
export const MARK_COLS = ROWS[0].length;

// Every filled half-block, as a unit square on a grid six rows tall.
export const MARK_CELLS = ROWS.flatMap((row, r) =>
	[...row].flatMap((ch, x) => {
		const cells: { x: number; y: number }[] = [];
		if (ch === "█" || ch === "▀") cells.push({ x, y: r * 2 });
		if (ch === "█" || ch === "▄") cells.push({ x, y: r * 2 + 1 });
		return cells;
	})
);

const SHAPE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_COLS} 6" shape-rendering="crispEdges"><path d="${MARK_CELLS.map((cell) => `M${cell.x} ${cell.y}h1v1h-1z`).join("")}"/></svg>`;
const STYLE = { "--logo-mask": `url("data:image/svg+xml,${encodeURIComponent(SHAPE)}")`, aspectRatio: `${MARK_COLS} / 6` } as CSSProperties;

// The wordmark, the same on the site and the dashboard: the terminal's letters, lit by a pass of heat from the left,
// then covered by a strip in the surrounding text colour, so the mark ends in that colour with a glow dying behind it.
// The letters are a mask, and the colour is a strip sliding behind them (see logo.css for why).
export function Logo() {
	return (
		<span aria-label="Forged" className="logo" role="img" style={STYLE}>
			<span className="logo-halo">
				<span className="logo-shape">
					<i />
				</span>
			</span>
			<span className="logo-glow">
				<span className="logo-shape">
					<i />
				</span>
			</span>
			<span className="logo-shape">
				<i />
				<i className="logo-ink" />
			</span>
		</span>
	);
}
