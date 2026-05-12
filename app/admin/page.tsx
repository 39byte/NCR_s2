import { cookies } from "next/headers";
import { getInventory, getRentals, getAdminPassword } from "@/lib/data";
import LoginForm from "@/components/admin/LoginForm";
import AdminTabs from "@/components/admin/AdminTabs";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const isAdmin = cookies().get("admin_auth")?.value === "1";

  if (!isAdmin) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-6">🛠️ 집행부 관리 대시보드</h1>
        <LoginForm />
      </div>
    );
  }

  const [rentals, inventory, currentPassword] = await Promise.all([
    getRentals(),
    getInventory(),
    getAdminPassword(),
  ]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">🛠️ 집행부 관리 대시보드</h1>
      <AdminTabs rentals={rentals} inventory={inventory} currentPassword={currentPassword} />
    </div>
  );
}
