"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { sparks } from "../motion";

const LETTERS = ["f", "o", "r", "g", "e", "d"];

export function Wordmark() {
	const ref = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const timer = setTimeout(() => {
			if (ref.current) sparks(ref.current, 14, { fall: true });
		}, 40);
		return () => clearTimeout(timer);
	}, []);
	return (
		<span aria-label="forged" className="wordmark" ref={ref} role="img">
			{LETTERS.map((letter, index) => (
				<span aria-hidden key={letter} style={{ "--i": index } as CSSProperties}>
					{letter}
				</span>
			))}
		</span>
	);
}
