import { AdminGate } from "@/components/admin/shell";
import { AdminOverview } from "@/components/admin/modules";

export default function AdminPage() {
  return (
    <AdminGate>
      <AdminOverview />
    </AdminGate>
  );
}
