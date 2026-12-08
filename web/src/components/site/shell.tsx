import type { ReactNode } from "react";
import { Anchors } from "./anchors";
import { fonts } from "./fonts";
import { Footer } from "./footer";
import { Glitch } from "./glitch";
import { Header } from "./header";
import { RailsV } from "./kit";
import { MotionRoot } from "./motion";
import "./site.css";

// The frame every public page shares. `bare` drops the header, rails and footer for full-bleed pages like login.
export function Site({ bare, children }: { bare?: boolean; children: ReactNode }) {
	return (
		<div className={`lp ${fonts}`}>
			<MotionRoot />
			<Anchors />
			<Glitch />
			{bare ? (
				children
			) : (
				<>
					<div aria-hidden="true" className="lp-rails">
						<RailsV />
					</div>
					<Header />
					<main>{children}</main>
					<Footer />
				</>
			)}
		</div>
	);
}
