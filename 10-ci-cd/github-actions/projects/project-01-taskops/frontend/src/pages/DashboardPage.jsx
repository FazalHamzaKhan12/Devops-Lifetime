import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconArrowRight, IconCircleCheck, IconAlertCircle, IconClock, IconCheck,
  IconActivity, IconFolder, IconLayoutKanban, IconListCheck,
} from '@tabler/icons-react';
import { useProjects, useTasks } from '../hooks/useTasks';
import { Button } from '../components/ui/Button';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';

const DEVSECOPS_GATES = [
  'Code Quality',
  'Gitleaks',
  'Unit Tests',
  'Dep Audit',
  'Trivy Scan',
  'SonarQube',
];

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'blocked', label: 'Blocked' },
  { id: 'todo', label: 'To Do' },
  { id: 'done', label: 'Done' },
];

export function DashboardPage() {
  const { data: projData } = useProjects();
  const projects = projData?.projects || [];
  const firstId = projects[0]?.id;
  const { data: taskData } = useTasks(firstId);
  const tasks = taskData?.tasks || [];
  const [activeFilter, setActiveFilter] = useState('all');

  const counts = tasks.reduce(
    (acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; },
    {},
  );
  const done = counts.done || 0;
  const inProgress = counts.in_progress || 0;
  const blocked = counts.blocked || 0;
  const todo = counts.todo || 0;
  const total = tasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const filteredTasks = activeFilter === 'all'
    ? tasks
    : tasks.filter((t) => t.status === activeFilter);

  return (
    <div className="relative max-w-6xl mx-auto px-6 py-7 space-y-6">
      {/* Split Hero Command Card + Circular Completion Ring */}
      <section className="db-rise grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 db-card rounded-2xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full
                       bg-[radial-gradient(closest-side,rgba(20,184,166,0.16),transparent_70%)]"
          />
          <div className="relative space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent-subtle dark:bg-accent/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-accent-muted dark:text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              TaskOps Command Center • Live
            </div>
            <h1 className="text-[28px] sm:text-[32px] font-bold leading-tight tracking-[-0.6px]">
              Welcome back, Fazal Hamza Khan
            </h1>
            <p className="text-[14px] text-ink-600 dark:text-ink-400 max-w-xl">
              Track sprint progress, inspect active projects, and ship cleanly through your automated DevSecOps pipeline.
            </p>
          </div>

          <div className="relative flex flex-wrap items-center gap-3">
            {firstId && (
              <Link to={`/projects/${firstId}`}>
                <Button variant="primary">
                  <IconLayoutKanban size={15} /> Open Kanban Board
                </Button>
              </Link>
            )}
            <div className="flex flex-wrap gap-1.5">
              {DEVSECOPS_GATES.map((gate) => (
                <span
                  key={gate}
                  className="inline-flex items-center gap-1 rounded-md border border-ink-100 dark:border-slate-700/80
                             bg-ink-50/70 dark:bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-ink-600 dark:text-slate-300"
                >
                  <IconCircleCheck size={11} stroke={2} className="text-accent" />
                  {gate}
                </span>
              ))}
            </div>
          </div>
        </div>

        <SprintCompletionRing done={done} total={total} pct={pct} className="lg:col-span-4" />
      </section>

      {/* 4-Column Bento KPI Strip */}
      <section className="db-rise db-rise-1 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Total Tasks"
          value={total}
          total={total || 1}
          icon={IconListCheck}
          tone="neutral"
        />
        <KpiCard
          label="In Progress"
          value={inProgress}
          total={total || 1}
          icon={IconClock}
          tone="accent"
        />
        <KpiCard
          label="Blocked"
          value={blocked}
          total={total || 1}
          icon={IconAlertCircle}
          tone="danger"
        />
        <KpiCard
          label="Completed"
          value={done}
          total={total || 1}
          icon={IconCheck}
          tone="success"
        />
      </section>

      {/* Main 12-Col Bento Workspace: Interactive Task Feed + Projects & Sprint Health */}
      <section className="db-rise db-rise-2 grid gap-4 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 db-card rounded-2xl overflow-hidden">
          <header className="px-5 py-4 border-b border-ink-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold">Live Task Queue</h2>
              <p className="text-[12px] text-ink-400">
                Showing {filteredTasks.length} of {total} tasks
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                    activeFilter === tab.id
                      ? 'bg-accent text-white'
                      : 'text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </header>

          <ul className="divide-y divide-ink-100 dark:divide-slate-800">
            {filteredTasks.slice(0, 8).map((t) => (
              <li key={t.id}>
                <Link
                  to={firstId ? `/projects/${firstId}` : '/'}
                  className="px-5 py-3.5 flex items-center gap-3 hover:bg-ink-50/70 dark:hover:bg-white/[0.03] transition group"
                >
                  <span className="font-mono text-[11px] text-ink-400 w-8 shrink-0">#{t.id}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-medium truncate group-hover:text-accent transition">
                      {t.title}
                    </div>
                  </div>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </Link>
              </li>
            ))}
            {!filteredTasks.length && (
              <li className="px-5 py-10 text-center text-ink-400 text-[13px]">
                No tasks match this filter.
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <SprintBreakdownBar
            done={done}
            inProgress={inProgress}
            todo={todo}
            blocked={blocked}
            total={total}
          />
          <ProjectsGrid projects={projects} />
        </div>
      </section>
    </div>
  );
}

function SprintCompletionRing({ done, total, pct, className = '' }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className={`db-card rounded-2xl p-6 flex flex-col items-center justify-center text-center ${className}`}>
      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-400 mb-3">
        <IconActivity size={13} stroke={2} className="text-accent" />
        Sprint Completion
      </div>
      <div className="relative h-32 w-32 flex items-center justify-center">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-ink-100 dark:text-slate-800"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="text-accent transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-bold leading-none">{pct}%</span>
          <span className="font-mono text-[11px] text-ink-400 mt-1">
            {done}/{total} done
          </span>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, total, icon: Icon, tone }) {
  const share = Math.round((value / total) * 100);
  const styles = {
    accent:  { badge: 'bg-accent-subtle dark:bg-accent/15 text-accent-muted dark:text-accent', bar: 'bg-accent' },
    danger:  { badge: 'bg-danger-bg text-[#B91C1C]', bar: 'bg-danger' },
    success: { badge: 'bg-success-bg text-[#065F46]', bar: 'bg-success' },
    neutral: { badge: 'bg-ink-50 dark:bg-white/10 text-ink-600 dark:text-ink-400', bar: 'bg-ink-400' },
  };
  const s = styles[tone] || styles.neutral;

  return (
    <div className="db-card rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-ink-600 dark:text-ink-400">{label}</span>
        <span className={`h-8 w-8 rounded-lg inline-flex items-center justify-center ${s.badge}`}>
          <Icon size={15} stroke={1.8} />
        </span>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-[28px] font-bold leading-none tracking-[-0.5px]">{value}</span>
        <span className="font-mono text-[11px] text-ink-400">{share}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-ink-100 dark:bg-slate-800 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${s.bar}`} style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}

function SprintBreakdownBar({ done, inProgress, todo, blocked, total }) {
  const safeTotal = total || 1;
  const segments = [
    { label: 'Done', count: done, color: 'bg-success' },
    { label: 'In Progress', count: inProgress, color: 'bg-accent' },
    { label: 'To Do', count: todo, color: 'bg-ink-400' },
    { label: 'Blocked', count: blocked, color: 'bg-danger' },
  ];

  return (
    <div className="db-card rounded-2xl p-5 space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold">Workload Distribution</h2>
        <span className="font-mono text-[11px] text-ink-400">{total} tasks</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-ink-100 dark:bg-slate-800 overflow-hidden flex">
        {segments.map((seg) => (
          seg.count > 0 && (
            <div
              key={seg.label}
              className={`${seg.color} h-full transition-all`}
              style={{ width: `${(seg.count / safeTotal) * 100}%` }}
            />
          )
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 pt-1">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-[12px]">
            <span className="inline-flex items-center gap-1.5 text-ink-600 dark:text-ink-400">
              <span className={`h-2 w-2 rounded-full ${seg.color}`} />
              {seg.label}
            </span>
            <span className="font-mono font-medium">{seg.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectsGrid({ projects }) {
  return (
    <div className="db-card rounded-2xl p-5 space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold">Active Workspaces</h2>
        <span className="font-mono text-[11px] text-ink-400">{projects.length} projects</span>
      </div>
      <div className="grid gap-2.5">
        {projects.map((p) => (
          <Link
            key={p.id}
            to={`/projects/${p.id}`}
            className="rounded-xl border border-ink-100 dark:border-slate-800 p-3.5
                       bg-ink-50/50 dark:bg-white/[0.02] hover:border-accent/50 hover:bg-ink-50 dark:hover:bg-white/[0.04]
                       transition flex items-center gap-3 group"
          >
            <span className="h-9 w-9 rounded-lg bg-accent-subtle dark:bg-accent/15 text-accent-muted dark:text-accent inline-flex items-center justify-center shrink-0">
              <IconFolder size={17} stroke={1.7} />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold truncate">{p.name}</span>
                <span className="font-mono text-[10px] text-ink-400">#{p.id}</span>
              </div>
              <p className="text-[12px] text-ink-400 truncate mt-0.5">{p.description}</p>
            </div>
            <IconArrowRight
              size={15}
              stroke={1.8}
              className="text-ink-400 group-hover:text-accent group-hover:translate-x-0.5 transition shrink-0"
            />
          </Link>
        ))}
        {!projects.length && (
          <div className="py-6 text-center text-ink-400 text-[12px]">No projects yet.</div>
        )}
      </div>
    </div>
  );
}
