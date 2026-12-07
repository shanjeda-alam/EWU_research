import {
  Activity,
  ArrowUpRight,
  ClipboardList,
  FolderKanban,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import {
  adminStats,
  domainDistribution,
  monthlyResearchActivity,
  recentAdminActivity,
} from "../../data/admin";

const statIcons = {
  students: UsersRound,
  faculty: GraduationCap,
  projects: FolderKanban,
  applications: ClipboardList,
};

function OverviewStat({ change, iconName, label, value }) {
  const Icon = statIcons[iconName];

  return (
    <article className="rounded-2xl border border-[#e4e9ef] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3fb] text-[#173b70]">
          <Icon aria-hidden="true" size={19} />
        </span>
        <span className="rounded-full bg-[#edf7f0] px-2.5 py-1 text-[11px] font-semibold text-[#357353]">
          {change}
        </span>
      </div>
      <p className="mt-5 text-2xl font-semibold tracking-tight text-[#202833]">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-[#7b8490]">{label}</p>
      <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#9aa3ae]">
        Demonstration metric
      </p>
    </article>
  );
}

function ResearchActivityChart() {
  return (
    <section className="rounded-2xl border border-[#e4e9ef] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#202833]">
            Research activity
          </h2>
          <p className="mt-1 text-xs text-[#8993a0]">
            Monthly demo project and application volume
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6ebf1] px-2.5 py-1.5 text-xs font-medium text-[#667385]">
          2026
          <ArrowUpRight aria-hidden="true" size={13} />
        </span>
      </div>

      <div className="mt-8 flex h-52 items-end gap-2 sm:gap-3" role="img" aria-label="Bar chart showing monthly demonstration project and application activity">
        {monthlyResearchActivity.map((item) => (
          <div
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            key={item.month}
          >
            <div className="flex h-[178px] w-full items-end justify-center gap-1">
              <div
                className="w-[40%] rounded-t-md bg-[#bed0e5] transition hover:bg-[#9fb8d5]"
                style={{ height: `${(item.projects / 110) * 100}%` }}
                title={`${item.projects} demo projects`}
              />
              <div
                className="w-[40%] rounded-t-md bg-[#173b70] transition hover:bg-[#28548d]"
                style={{ height: `${(item.applications / 110) * 100}%` }}
                title={`${item.applications} demo applications`}
              />
            </div>
            <span className="text-[9px] text-[#8993a0] sm:text-[10px]">
              {item.month}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-5 border-t border-[#edf0f4] pt-4 text-xs text-[#697381]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#bed0e5]" />
          Projects
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#173b70]" />
          Applications
        </span>
        <span className="ml-auto text-[10px] text-[#9aa3ae]">
          Illustrative data
        </span>
      </div>
    </section>
  );
}

function DomainDistribution() {
  return (
    <section className="rounded-2xl border border-[#e4e9ef] bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-sm font-semibold text-[#202833]">
          Active research domains
        </h2>
        <p className="mt-1 text-xs text-[#8993a0]">
          Illustrative project distribution
        </p>
      </div>
      <div className="mt-6 space-y-5">
        {domainDistribution.map((domain) => (
          <div key={domain.name}>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-[#536071]">{domain.name}</span>
              <span className="text-[#8993a0]">{domain.count} projects</span>
            </div>
            <progress
              aria-label={`${domain.name}: ${domain.count} demo projects`}
              className="progress h-2 w-full bg-[#edf1f5] text-[#173b70] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full"
              max="100"
              value={domain.percentage}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function RecentActivity() {
  return (
    <section className="rounded-2xl border border-[#e4e9ef] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#202833]">
            Recent activity
          </h2>
          <p className="mt-1 text-xs text-[#8993a0]">
            Latest actions in the demo workspace
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf3fb] text-[#173b70]">
          <Activity aria-hidden="true" size={17} />
        </span>
      </div>
      <ul className="mt-5 divide-y divide-[#edf0f4]">
        {recentAdminActivity.map((activity) => (
          <li
            className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            key={activity.id}
          >
            <div>
              <p className="text-sm font-medium text-[#354153]">
                {activity.action}
              </p>
              <p className="mt-1 text-xs text-[#8993a0]">
                {activity.target} · {activity.actor}
              </p>
            </div>
            <time className="shrink-0 text-[11px] text-[#9aa3ae]">
              {activity.time}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminOverview() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52749e]">
            Admin workspace
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#202833] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-2 text-sm text-[#738091]">
            A snapshot of EWU ResearchHub activity.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#eadfcb] bg-[#fffaf0] px-3 py-2 text-xs font-medium text-[#80683e]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d49a3a]" />
          Static demonstration data
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminStats.map((stat) => (
          <OverviewStat key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        <ResearchActivityChart />
        <DomainDistribution />
      </div>

      <RecentActivity />
    </div>
  );
}
