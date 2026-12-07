import RoleDashboardHome from "../../../components/auth/role-dashboard-home";
import RoleGuard from "../../../components/auth/role-guard";
import FacultyProfilePanel from "../../../components/faculty/faculty-profile-panel";

export const metadata = {
  title: "Faculty Dashboard | EWU ResearchHub",
};

export default function FacultyDashboardPage() {
  return (
    <RoleGuard requiredRole="FACULTY">
      <RoleDashboardHome
        description="Access your faculty workspace and stay connected with the EWU research community."
        roleLabel="Faculty"
        title="Faculty Dashboard"
      >
        <FacultyProfilePanel />
      </RoleDashboardHome>
    </RoleGuard>
  );
}
