import { redirect } from 'next/navigation';
import { getAdminAccess } from '@/lib/admin';
import AdminTeam from './AdminTeam';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Administration | NK Aqua', robots: { index: false, follow: false } };

export default async function AdminPage() {
  const { supabase, user, isAdmin } = await getAdminAccess();
  if (!user) redirect('/auth/login?next=/admin');
  if (!isAdmin) return <section className="max-w-xl mx-auto px-6 py-20"><h1 className="text-2xl font-bold">Administrator access required</h1><p className="mt-4">This account does not have permission to manage the store. Contact the store owner.</p></section>;
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("Could not load inventory");
  const { data: team, error: teamError } = await supabase.rpc("admin_team", { command: "list" });
  return <AdminDashboard initialProducts={data || []}>
    {!teamError && Array.isArray(team) && <AdminTeam initialMembers={team} />}
  </AdminDashboard>;
}
