import { Overview } from "@/components/dashboard/modules";
import { AuthGate } from "@/components/dashboard/shell";

export default function DashboardPage() {
  return (
    <AuthGate>
      <Overview />
    </AuthGate>
  );
}
