"use client";

import { CircleAlertIcon, KeyRoundIcon, LockIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { type FormEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { useVaultContext } from "@/hooks/use-vault";
import { cn } from "@/lib/utils";
import { Action } from "../kit/action";
import { FieldLabel, PasswordField } from "../kit/field";
import { Panel } from "../kit/panel";
import { EASE, reducedMotion, replay, shake, sparks } from "../motion";
import { logout } from "../session";
import { Fire, HEAT } from "./fire";

type Phase = "idle" | "busy" | "ok";

// How far into the mark's heat pass the sparks drop: its front is part way across by then.
const SPARKS_MS = 540;

interface GateProps {
	email: string;
	leaving: boolean;
	onLeft: () => void;
	onReveal: () => void;
}

export function Gate({ email, leaving, onLeft, onReveal }: GateProps) {
	const { status } = useVaultContext();
	const { resolvedTheme } = useTheme();
	const stage = useRef<HTMLDivElement>(null);
	const flames = useRef<HTMLCanvasElement>(null);
	const embers = useRef<HTMLCanvasElement>(null);
	const stack = useRef<HTMLDivElement>(null);
	const mark = useRef<HTMLSpanElement>(null);
	const fire = useRef<Fire | null>(null);
	const [phase, setPhase] = useState<Phase>("idle");

	useEffect(() => {
		if (!(stage.current && flames.current && embers.current)) return;
		const engine = new Fire(flames.current, embers.current, stage.current);
		fire.current = engine;
		engine.start();
		// The gate comes in on CSS alone, so the server's markup is already moving before this runs.
		// By now the pass may be well under way, or over, and sparks off a settled mark would be late.
		const pass = mark.current?.querySelector(".logo-glow i")?.getAnimations()[0];
		const wait = pass ? SPARKS_MS - Number(pass.currentTime) : -1;
		const timer = wait < 0 ? undefined : setTimeout(() => mark.current && sparks(mark.current, 14, { fall: true }), wait);
		return () => {
			clearTimeout(timer);
			engine.destroy();
			fire.current = null;
		};
	}, []);

	useEffect(() => {
		fire.current?.theme(resolvedTheme !== "light");
	}, [resolvedTheme]);

	useEffect(() => {
		if (status === "no-vault" || status === "error") setPhase("idle");
	}, [status]);

	useEffect(() => {
		if (!leaving) return;
		setPhase("ok");
		fire.current?.flare();
		if (reducedMotion()) {
			onReveal();
			onLeft();
			return;
		}
		const timer = setTimeout(() => {
			stack.current?.animate(
				[
					{ opacity: 1, transform: "none" },
					{ opacity: 0, transform: "translateY(-10px) scale(0.985)" },
				],
				{ duration: 280, easing: EASE, fill: "forwards" }
			);
			const fade = stage.current?.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 160, duration: 440, easing: "ease-in", fill: "forwards" });
			onReveal();
			if (fade) fade.onfinish = onLeft;
			else onLeft();
		}, 460);
		return () => clearTimeout(timer);
	}, [leaving, onLeft, onReveal]);

	const onBusy = useCallback(() => {
		setPhase("busy");
		fire.current?.setTarget(HEAT.busy);
	}, []);

	const onWrong = useCallback(() => {
		setPhase("idle");
		fire.current?.choke();
		replay(mark.current, "dim");
	}, []);

	// Until the vault's state is known there is only the mark. A gate on its way out keeps its card.
	const bare = status === "loading" && !leaving;
	let card = <Unlock email={email} fire={fire} onBusy={onBusy} onWrong={onWrong} phase={phase} />;
	if (status === "no-vault") card = <NoVault />;
	if (status === "error") card = <Failure />;

	return (
		<div className="gate" data-phase={phase} ref={stage}>
			<div aria-hidden className="gate-halo" />
			<canvas aria-hidden className="gate-fire" ref={flames} />
			<canvas aria-hidden className="gate-sparks" ref={embers} />
			<div className="gate-stack" ref={stack}>
				<span className="gate-mark" ref={mark}>
					<Logo />
				</span>
				{!bare && card}
				{!bare && <p className="gate-hint">Locks again after 4 hours of inactivity</p>}
			</div>
		</div>
	);
}

interface UnlockProps {
	email: string;
	fire: RefObject<Fire | null>;
	onBusy: () => void;
	onWrong: () => void;
	phase: Phase;
}

function Unlock({ email, fire, onBusy, onWrong, phase }: UnlockProps) {
	const { error, unlock } = useVaultContext();
	const [password, setPassword] = useState("");
	const [message, setMessage] = useState<string | null>(null);
	const form = useRef<HTMLFormElement>(null);
	const input = useRef<HTMLInputElement>(null);
	const tried = useRef(false);

	useEffect(() => {
		input.current?.focus();
		// The field is in the server's markup, so a password can be typed, or filled in, before this component exists.
		if (input.current?.value) setPassword(input.current.value);
	}, []);

	useEffect(() => {
		if (!(tried.current && error === "Wrong password")) return;
		setMessage("That password didn't unlock your vault. Check it and try again.");
		shake(form.current);
		onWrong();
		input.current?.focus();
	}, [error, onWrong]);

	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (phase !== "idle" || !password) return;
		tried.current = true;
		setMessage(null);
		onBusy();
		const attempt = password;
		setPassword("");
		void unlock(attempt);
	};

	let label = "Unlock";
	if (phase === "busy") label = "Unlocking";
	if (phase === "ok") label = "Unlocked";

	return (
		<form className="w-full" onSubmit={submit} ref={form}>
			<Panel aside={email} className="gate-card" icon={LockIcon} title="Unlock">
				<i aria-hidden className="sweep gate-sweep" data-on={phase === "busy" ? "" : undefined} />
				<div className="px-6 pt-1 pb-2">
					<p className="mb-[18px] text-[13.5px] text-muted-foreground">Enter your master password. It never leaves this browser.</p>
					<FieldLabel className="mb-[7px]" htmlFor="unlock-password">
						Master password
					</FieldLabel>
					<PasswordField
						// Focused by the browser, before the scripts load.
						autoFocus
						id="unlock-password"
						invalid={Boolean(message)}
						onValueChange={(value) => {
							setPassword(value);
							fire.current?.kick();
							if (message) setMessage(null);
						}}
						readOnly={phase !== "idle"}
						ref={input}
						value={password}
					/>
					<p aria-live="polite" className={cn("mt-[9px] min-h-5 text-[12.5px]", message ? "text-destructive" : "text-muted-foreground")}>
						{message ?? (phase === "busy" ? "Deriving your key on this device" : "")}
					</p>
					<div className="mt-2.5 flex items-center justify-between border-rule border-t pt-3.5">
						<Action onClick={() => void logout()} tone="quiet" type="button">
							Log out
						</Action>
						<Action combo="enter" disabled={phase !== "idle"} tone="primary" type="submit">
							{label}
						</Action>
					</div>
				</div>
			</Panel>
		</form>
	);
}

function NoVault() {
	return (
		<Panel className="gate-card" icon={KeyRoundIcon} title="No vault yet">
			<div className="px-6 pt-1 pb-2">
				<p className="text-[13.5px] text-muted-foreground">Open Forged on a linked device to create your vault, then come back here.</p>
				<div className="mt-4 flex justify-end border-rule border-t pt-3.5">
					<Action onClick={() => void logout()} tone="outline">
						Log out
					</Action>
				</div>
			</div>
		</Panel>
	);
}

function Failure() {
	const { error } = useVaultContext();
	return (
		<Panel className="gate-card" icon={CircleAlertIcon} title="Can't open your vault" tone="danger">
			<div className="px-6 pt-1 pb-2">
				<p className="text-[13.5px] text-muted-foreground">{error ?? "Couldn't reach the server."}</p>
				<div className="mt-4 flex items-center justify-between border-rule border-t pt-3.5">
					<Action onClick={() => void logout()} tone="quiet">
						Log out
					</Action>
					<Action onClick={() => window.location.reload()} tone="primary">
						Retry
					</Action>
				</div>
			</div>
		</Panel>
	);
}
