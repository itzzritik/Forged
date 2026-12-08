import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthSplit } from "@/components/site/auth";
import { Arrow } from "@/components/site/kit";
import { Site } from "@/components/site/shell";
import { getSession, refreshExpired } from "@/lib/auth";
import { Problem } from "../../login/card";

export const metadata: Metadata = { title: "Signed in to Forged" };

export default async function AuthSuccessPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
	const { error } = await searchParams;

	if (error) {
		return (
			<Site bare>
				<AuthSplit label="Sign-in failed" sub="Nothing was changed on your account or in your terminal." title="Sign-in didn't finish.">
					<p className="auth-sub">Your terminal was not signed in. Start again from Forged to get a fresh code.</p>
					<Problem title={error} />
					<div className="auth-actions">
						<Link className="auth-btn" href="/login">
							Try again
							<Arrow />
						</Link>
					</div>
				</AuthSplit>
			</Site>
		);
	}

	const session = await getSession();
	if (!session || refreshExpired(session)) redirect("/login");

	return (
		<Site bare>
			<AuthSplit label="Signed in" sub="Forged picks up from here and starts syncing your encrypted vault." title="Your terminal is signed in.">
				<p className="auth-sub">You can close this tab and go back to your terminal.</p>
				<div className="auth-form">
					<div className="auth-field">
						<span className="auth-micro" id="auth-user-label">
							Signed in as
						</span>
						<output aria-labelledby="auth-user-label" className="auth-value">
							{session.user.name || session.user.email}
						</output>
					</div>
				</div>
				<div className="auth-actions">
					<Link className="auth-btn" href="/dashboard">
						Open dashboard
						<Arrow />
					</Link>
				</div>
			</AuthSplit>
		</Site>
	);
}
