import RoleDashboardHome from "../../../components/auth/role-dashboard-home";
import RoleGuard from "../../../components/auth/role-guard";

export const metadata = {
  title: "Student Dashboard | EWU ResearchHub",
};

export default function StudentDashboardPage() {
  return (
    <RoleGuard requiredRole="STUDENT">
      <RoleDashboardHome
        description="Access your student workspace and explore research opportunities across East West University."
        roleLabel="Student"
        title="Student Dashboard"
      />
    </RoleGuard>
  );
}
