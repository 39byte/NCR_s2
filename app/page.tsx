import { getInventory, getRentals } from "@/lib/data";
import { ACTIVE_STATUSES } from "@/lib/types";
import Calendar from "@/components/Calendar";
import RentalForm from "@/components/RentalForm";

export const dynamic = "force-dynamic"; // 항상 최신 데이터 (내부 도구, 트래픽 적음)

export default async function MemberPage() {
  const [inventory, rentals] = await Promise.all([getInventory(), getRentals()]);
  const activeRentals = rentals.filter((r) => ACTIVE_STATUSES.includes(r.상태));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">📸 누리예 카메라 대여 시스템</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7">
          <Calendar rentals={activeRentals} />
        </section>
        <section className="lg:col-span-5">
          <h2 className="text-xl font-bold mb-4">카메라/렌즈 대여 신청</h2>
          <RentalForm inventory={inventory} />
        </section>
      </div>
    </div>
  );
}
