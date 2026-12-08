import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthSplit } from "@/components/site/auth";
import { Site } from "@/components/site/shell";
import { LoginCard } from "./card";

export const metadata: Metadata = {
	title: "Sign in to Forged",
	description: "Sign in to sync your encrypted SSH key vault across every machine you use.",
};

export default function LoginPage() {
	return (
		<Site bare>
			<AuthSplit
				label="Sign in"
				sub="One account keeps your encrypted vault in step on every machine. The server never sees your keys or your password."
				title="Sign in to Forged."
			>
				<Suspense>
					<LoginCard />
				</Suspense>
			</AuthSplit>
		</Site>
	);
}
