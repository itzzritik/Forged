"use client";

import { useEffect, useRef, useState } from "react";
import { Fire, HEAT } from "@/components/shell/gate/fire";
import { Wordmark } from "./kit";
import { reducedMotion } from "./motion";
import { Key, Panel } from "./tui";

const PASSWORD_LENGTH = 12;

// The lock screen from the terminal app, with the dashboard's fire: every keystroke stokes it, unlocking flares it.
export function Gate() {
	const host = useRef<HTMLDivElement>(null);
	const flames = useRef<HTMLCanvasElement>(null);
	const embers = useRef<HTMLCanvasElement>(null);
	const [typed, setTyped] = useState(0);
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		const el = host.current;
		if (!(el && flames.current && embers.current)) return;
		let fire: Fire | null = null;
		let timer = 0;
		const still = reducedMotion();

		// One unlock, on a loop: type the password, flare, cool down, start over.
		const step = (count: number) => {
			if (count <= PASSWORD_LENGTH) {
				setTyped(count);
				fire?.kick();
				timer = window.setTimeout(step, 110 + Math.random() * 130, count + 1);
				return;
			}
			setBusy(true);
			fire?.flare();
			timer = window.setTimeout(() => {
				setBusy(false);
				setTyped(0);
				fire?.setTarget(HEAT.idle);
				timer = window.setTimeout(step, 2600, 1);
			}, 2200);
		};

		const io = new IntersectionObserver(([entry]) => {
			clearTimeout(timer);
			fire?.destroy();
			fire = null;
			if (!entry.isIntersecting) return;
			fire = new Fire(flames.current as HTMLCanvasElement, embers.current as HTMLCanvasElement, el);
			fire.start();
			if (!still) timer = window.setTimeout(step, 1400, 1);
		});
		io.observe(el);
		return () => {
			io.disconnect();
			clearTimeout(timer);
			fire?.destroy();
		};
	}, []);

	return (
		<div aria-hidden="true" className="lp-gate" ref={host}>
			<canvas className="lp-fire" ref={flames} />
			<canvas className="lp-sparks" ref={embers} />
			<Wordmark className="lp-gate-mark" />
			<div className="win">
				<Panel focus pad title="Unlock Forged">
					<div className="t-line m">Master password</div>
					<div className="t-field">
						{"•".repeat(typed)}
						{!busy && <span className="cur" />}
					</div>
					<div className="t-gap" />
					<div className="lp-gate-foot">
						{busy ? (
							<span>
								<span className="t-spin" /> Unlocking Forged
							</span>
						) : (
							<>
								<span className="t-hint">
									<Key>tab</Key>Touch ID
								</span>
								<span className="t-btn" data-kind="primary">
									Unlock
								</span>
							</>
						)}
					</div>
				</Panel>
			</div>
		</div>
	);
}
