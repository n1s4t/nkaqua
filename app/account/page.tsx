import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Account from "./Account";

export const metadata = { robots: { index: false, follow: false } };
export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/account");
  const profile = user.user_metadata ?? {};
  const read = (key: string) => typeof profile[key] === "string" ? profile[key] : "";
  return <Account email={user.email ?? ""} name={read("display_name")} />;
}
