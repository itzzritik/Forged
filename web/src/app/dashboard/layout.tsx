import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Shell } from "@/components/shell/shell";
import { getSession, refreshExpired } from "@/lib/auth";
import { EARLY_PULL } from "@/lib/sync/early-pull";
import { VAULT_HINT, vaultBoot } from "@/lib/vault-store";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
	const session = await getSession();
	if (!session || refreshExpired(session)) redirect("/login");
	const boot = vaultBoot((await cookies()).get(VAULT_HINT)?.value);
	return (
		<>
			{boot === "frame" && <script dangerouslySetInnerHTML={{ __html: EARLY_PULL }} />}
			<Shell boot={boot} email={session.user.email}>
				{children}
			</Shell>
		</>
	);
}
