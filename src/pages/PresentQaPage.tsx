import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PresentNavBar } from "@/components/present/PresentNavBar";
import { CountUp } from "@/components/present/SlidePrimitives";
import { cn } from "@/lib/ui/cn";

type SheetTab =
  | "About_Document"
  | "Test_Case"
  | "Test case Execution"
  | "Issue_Report"
  | "SIT"
  | "Retest_report";

interface QaTestCaseRow {
  tc_id: string;
  uc_id: string;
  name: string;
  scenario: string;
  pre_condition: string;
  post_condition: string;
  steps: string;
  test_data: string;
  expected_result: string;
  actual_result?: string;
  status: string;
  defect_id?: string;
  comment?: string;
  priority?: string;
}

interface QaModuleGroup {
  module: string;
  rows: QaTestCaseRow[];
}

interface QaReportPayload {
  generated_at: string;
  report_filename: string;
  summary: {
    total_planned: number;
    total_run: number;
    passed: number;
    failed: number;
    skipped: number;
    pass_rate: number;
    automated_tests: number;
    sit_count: number;
    open_defects: number;
    retest_resolved: number;
  };
  sheets: {
    About_Document: {
      project_name: string;
      document_name: string;
      version: string;
      issue_date: string;
      approver: string;
      tested_by: string;
      purpose: string;
      scope: string;
      contents: string[];
      history: Array<{
        version?: string;
        date?: string;
        author?: string;
        description?: string;
      }>;
    };
    Test_Case: QaModuleGroup[];
    "Test case Execution": QaModuleGroup[];
    Issue_Report: {
      summary: Array<{ label: string; count: number; pct: number; comment: string }>;
      defects: Array<{
        defect_id: string;
        description: string;
        tc_id: string;
        priority: string;
        status: string;
      }>;
    };
    SIT: {
      modules: Array<{ number?: number; name?: string; description?: string }>;
      summary: Array<{ label: string; count: number; pct: number }>;
      cases: Array<{
        sit_id: string;
        name: string;
        modules: string;
        startup_state: string;
        input_spec: string;
        output_spec: string;
        integration_type: string;
        status: string;
      }>;
    };
    Retest_report: {
      summary: {
        total_reported: number;
        total_resolved: number;
        resolved_pct: number;
        total_unresolved: number;
        unresolved_pct: number;
      };
      rows: Array<{
        defect_id: string;
        description: string;
        tc_id: string;
        priority: string;
        status: string;
      }>;
    };
  };
}

const SHEET_TABS: Array<{ id: SheetTab; label: string; short: string }> = [
  { id: "About_Document", label: "1. About_Document", short: "About" },
  { id: "Test_Case", label: "2. Test_Case", short: "Test Cases" },
  { id: "Test case Execution", label: "3. Test case Execution", short: "Execution" },
  { id: "Issue_Report", label: "4. Issue_Report", short: "Issues" },
  { id: "SIT", label: "5. SIT", short: "SIT" },
  { id: "Retest_report", label: "6. Retest_report", short: "Retest" },
];

const DOWNLOAD_FILES = [
  {
    label: "6-Sheet Excel Report (.xlsx)",
    href: "/present/testing/Ayojon_Test_Report.xlsx",
    primary: true,
    icon: FileSpreadsheet,
  },
  {
    label: "Master Test Cases (.xlsx)",
    href: "/present/testing/Ayojon_Test_Cases.xlsx",
    primary: false,
    icon: FileSpreadsheet,
  },
  {
    label: "Pytest HTML Report",
    href: "/present/testing/report.html",
    primary: false,
    external: true,
    icon: ExternalLink,
  },
  {
    label: "Manual UI Cases (.csv)",
    href: "/present/testing/aayojon-manual-ui-test-cases.csv",
    primary: false,
    icon: FileText,
  },
  {
    label: "Manual UI Execution (.csv)",
    href: "/present/testing/aayojon-manual-ui-test-execution.csv",
    primary: false,
    icon: FileText,
  },
  {
    label: "SIT & Defect CSV",
    href: "/present/testing/aayojon-sit-and-defect-report.csv",
    primary: false,
    icon: FileText,
  },
];

function StatusPill({ status }: { status: string }) {
  const norm = status.trim().toLowerCase();
  const isPass = norm === "pass" || norm === "passed" || norm === "solved" || norm === "fixed";
  const isFail = norm === "failed" || norm === "fail" || norm === "open" || norm === "issue";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap",
        isPass && "bg-[#e7f8ee] text-[#0b6b3a]",
        isFail && "bg-[#feecec] text-[#b42318]",
        !isPass && !isFail && "bg-[#f4f0fa] text-[#554b66]"
      )}
    >
      {isPass ? (
        <CheckCircle2 className="size-3" />
      ) : isFail ? (
        <XCircle className="size-3" />
      ) : null}
      {status}
    </span>
  );
}

export function PresentQaPage() {
  const [data, setData] = useState<QaReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSheet, setActiveSheet] = useState<SheetTab>("Test case Execution");
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    fetch("/present/testing/qa-report-data.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<QaReportPayload>;
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load QA workbook data.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const moduleOptions = useMemo(() => {
    if (!data) return [];
    return data.sheets.Test_Case.map((g) => g.module);
  }, [data]);

  const filterGroups = (groups: QaModuleGroup[]) => {
    const q = searchQuery.trim().toLowerCase();
    return groups
      .filter((g) => moduleFilter === "ALL" || g.module === moduleFilter)
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) => {
          const matchesStatus =
            statusFilter === "ALL" || r.status.toLowerCase() === statusFilter.toLowerCase();
          const matchesQuery =
            !q ||
            r.tc_id.toLowerCase().includes(q) ||
            r.uc_id.toLowerCase().includes(q) ||
            r.name.toLowerCase().includes(q) ||
            r.scenario.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        }),
      }))
      .filter((g) => g.rows.length > 0);
  };

  const filteredTestCases = useMemo(
    () => (data ? filterGroups(data.sheets.Test_Case) : []),
    [data, moduleFilter, statusFilter, searchQuery]
  );

  const filteredExecution = useMemo(
    () => (data ? filterGroups(data.sheets["Test case Execution"]) : []),
    [data, moduleFilter, statusFilter, searchQuery]
  );

  return (
    <div className="min-h-screen bg-[#f4f0fa] text-ink">
      <PresentNavBar
        active="qa"
        actions={
          <a
            href="/present/testing/Ayojon_Test_Report.xlsx"
            download="Ayojon_Test_Report.xlsx"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-800"
          >
            <Download className="size-3.5" />
            <span>Download Excel</span>
          </a>
        }
      />

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {/* Hero Header Card */}
        <section className="overflow-hidden rounded-2xl border border-[#EFEAF7] bg-white shadow-[0_14px_40px_-18px_rgba(36,20,59,0.14)]">
          <div className="bg-festive-ribbon h-[3px] w-full" />
          <div className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-[#FBF8FF] px-3 py-1 text-[11px] font-bold tracking-wider text-brand-700 uppercase">
                <ShieldCheck className="size-3.5" />
                Lab Final QA &amp; 6-Sheet Excel Report
              </div>
              <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Ayojon Quality Assurance &amp; Test Execution Workbook
              </h1>
              <p className="mt-1.5 max-w-3xl text-sm text-[#554b66]">
                Live interactive view of the 6-sheet Excel report generated directly from{" "}
                <code className="rounded bg-[#f4f0fa] px-1.5 py-0.5 font-mono text-xs text-brand-700">
                  ayojon_tests/
                </code>{" "}
                mirroring the sample format (<code className="font-mono text-xs">About_Document</code>,{" "}
                <code className="font-mono text-xs">Test_Case</code>,{" "}
                <code className="font-mono text-xs">Test case Execution</code>,{" "}
                <code className="font-mono text-xs">Issue_Report</code>,{" "}
                <code className="font-mono text-xs">SIT</code>, and{" "}
                <code className="font-mono text-xs">Retest_report</code>).
              </p>
            </div>

            {data && (
              <div className="flex shrink-0 flex-col items-start gap-1 rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] px-4 py-3 text-xs lg:items-end">
                <span className="font-mono font-bold text-brand-700">
                  {data.report_filename}
                </span>
                <span className="text-[#554b66]">Generated: {data.generated_at}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0b6b3a]">
                  <Sparkles className="size-3.5" />
                  Synced with latest pytest run
                </span>
              </div>
            )}
          </div>

          {/* KPI Strip */}
          {data && (
            <div className="grid grid-cols-2 gap-3 border-t border-[#EFEAF7] bg-[#FBF8FF] px-6 py-4 sm:grid-cols-5">
              {[
                { label: "Automated Tests", value: data.summary.automated_tests, suffix: "" },
                { label: "Planned Test Cases", value: data.summary.total_planned, suffix: "" },
                { label: "SIT Integration Flows", value: data.summary.sit_count, suffix: "" },
                { label: "Overall Pass Rate", value: Math.round(data.summary.pass_rate), suffix: "%" },
                { label: "Open Defects", value: data.summary.open_defects, suffix: "" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-[#EFEAF7] bg-white px-4 py-3"
                >
                  <p className="font-display text-2xl font-extrabold text-brand-700">
                    <CountUp to={kpi.value} suffix={kpi.suffix} animate={!shouldReduceMotion} />
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-[#554b66] uppercase">
                    {kpi.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Download & Export Links */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#EFEAF7] bg-white px-6 py-3.5">
            <span className="mr-1 text-xs font-bold tracking-wider text-[#554b66] uppercase">
              Deliverables:
            </span>
            {DOWNLOAD_FILES.map((file) => {
              const Icon = file.icon;
              return (
                <a
                  key={file.href}
                  href={file.href}
                  target={file.external ? "_blank" : undefined}
                  rel={file.external ? "noreferrer" : undefined}
                  download={file.external ? undefined : true}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                    file.primary
                      ? "bg-brand-700 text-white hover:bg-brand-800"
                      : "border border-[#EFEAF7] bg-[#FBF8FF] text-ink hover:border-brand-300 hover:bg-brand-50"
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{file.label}</span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Interactive 6-Sheet Workbook */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#EFEAF7] bg-white shadow-[0_14px_40px_-18px_rgba(36,20,59,0.12)]">
          {/* Sheet Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAF7] bg-[#FBF8FF] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Excel workbook sheets">
              {SHEET_TABS.map((tab) => {
                const isActive = activeSheet === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSheet(tab.id)}
                    className={cn(
                      "relative rounded-xl px-3.5 py-2 text-xs font-bold transition",
                      isActive
                        ? "text-white"
                        : "text-[#554b66] hover:bg-white hover:text-ink"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : "qa-sheet-pill"}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-brand-700 shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {(activeSheet === "Test_Case" || activeSheet === "Test case Execution") && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#554b66]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter TC ID, UC, title..."
                    className="rounded-xl border border-[#EFEAF7] bg-white py-1.5 pr-3 pl-8 text-xs text-ink placeholder:text-[#8b7fa1] focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-[#EFEAF7] bg-white px-2.5 py-1.5 text-xs">
                  <Filter className="size-3.5 text-brand-700" />
                  <select
                    aria-label="Filter by module"
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-ink focus:outline-none"
                  >
                    <option value="ALL">All Modules</option>
                    {moduleOptions.map((mod) => (
                      <option key={mod} value={mod}>
                        {mod}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-[#EFEAF7] bg-white px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pass">Pass</option>
                  <option value="Failed">Failed</option>
                  <option value="Skipped">Skipped</option>
                </select>
              </div>
            )}
          </div>

          {/* Sheet Content */}
          <div className="p-5 sm:p-6">
            {loading && (
              <div className="flex items-center justify-center py-16 text-sm text-[#554b66]">
                Loading 6-sheet Excel report data...
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Could not load QA report JSON ({error}). Download the Excel workbook directly from the bar above.
              </div>
            )}

            {!loading && !error && data && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSheet}
                  initial={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeSheet === "About_Document" && (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      <div className="space-y-4 lg:col-span-7">
                        <div className="rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-4">
                          <h2 className="font-display text-lg font-bold text-ink">
                            {data.sheets.About_Document.project_name} — {data.sheets.About_Document.document_name}
                          </h2>
                          <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                            <div>
                              <dt className="text-[#554b66]">Version</dt>
                              <dd className="mt-0.5 font-bold text-ink">{data.sheets.About_Document.version}</dd>
                            </div>
                            <div>
                              <dt className="text-[#554b66]">Issue Date</dt>
                              <dd className="mt-0.5 font-bold text-ink">{data.sheets.About_Document.issue_date}</dd>
                            </div>
                            <div>
                              <dt className="text-[#554b66]">Approver</dt>
                              <dd className="mt-0.5 font-bold text-ink">{data.sheets.About_Document.approver}</dd>
                            </div>
                            <div>
                              <dt className="text-[#554b66]">Tested By</dt>
                              <dd className="mt-0.5 font-bold text-ink">{data.sheets.About_Document.tested_by}</dd>
                            </div>
                          </dl>
                        </div>

                        <div className="rounded-xl border border-[#EFEAF7] bg-white p-4">
                          <h3 className="text-xs font-bold tracking-wider text-brand-700 uppercase">Purpose</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#554b66]">
                            {data.sheets.About_Document.purpose}
                          </p>
                          <h3 className="mt-4 text-xs font-bold tracking-wider text-brand-700 uppercase">Scope</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#554b66]">
                            {data.sheets.About_Document.scope}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4 lg:col-span-5">
                        <div className="rounded-xl border border-[#EFEAF7] bg-white p-4">
                          <h3 className="text-xs font-bold tracking-wider text-brand-700 uppercase">
                            Workbook Contents (6 Sheets)
                          </h3>
                          <ul className="mt-2.5 space-y-1.5 text-xs text-ink">
                            {data.sheets.About_Document.contents.map((c) => (
                              <li key={c} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {(activeSheet === "Test_Case" || activeSheet === "Test case Execution") && (
                    <div className="space-y-5">
                      {(activeSheet === "Test_Case" ? filteredTestCases : filteredExecution).map((group) => (
                        <div key={group.module} className="overflow-hidden rounded-xl border border-[#EFEAF7]">
                          <div className="flex items-center justify-between bg-brand-700 px-4 py-2 text-xs font-bold text-white">
                            <span>{group.module}</span>
                            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10.5px]">
                              {group.rows.length} cases
                            </span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] border-collapse text-left text-xs">
                              <thead className="bg-[#FBF8FF] text-[11px] font-bold text-ink uppercase">
                                <tr>
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">TC ID</th>
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">UC</th>
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">Test Case Name</th>
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">Test Data</th>
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">Expected Result</th>
                                  {activeSheet === "Test case Execution" && (
                                    <th className="border-b border-[#EFEAF7] px-3 py-2.5">Actual Result</th>
                                  )}
                                  <th className="border-b border-[#EFEAF7] px-3 py-2.5">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#EFEAF7]">
                                {group.rows.map((row) => (
                                  <tr key={row.tc_id} className="hover:bg-[#FBF8FF]/70">
                                    <td className="px-3 py-2.5 font-mono font-bold text-brand-700 whitespace-nowrap">
                                      {row.tc_id}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-[#554b66] whitespace-nowrap">
                                      {row.uc_id}
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <p className="font-semibold text-ink">{row.name}</p>
                                      <p className="mt-0.5 text-[11px] text-[#554b66]">{row.scenario}</p>
                                    </td>
                                    <td className="max-w-[210px] px-3 py-2.5 text-[11px] text-[#554b66]">
                                      {row.test_data}
                                    </td>
                                    <td className="max-w-[230px] px-3 py-2.5 text-[11px] text-ink">
                                      {row.expected_result}
                                    </td>
                                    {activeSheet === "Test case Execution" && (
                                      <td className="max-w-[230px] px-3 py-2.5 text-[11px] text-[#554b66]">
                                        {row.actual_result}
                                      </td>
                                    )}
                                    <td className="px-3 py-2.5">
                                      <StatusPill status={row.status} />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeSheet === "Issue_Report" && (
                    <div className="space-y-5">
                      <div className="overflow-x-auto rounded-xl border border-[#EFEAF7]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-brand-700 text-[11px] font-bold text-white uppercase">
                            <tr>
                              <th className="px-4 py-2.5">Summary Assessment</th>
                              <th className="px-4 py-2.5">Count</th>
                              <th className="px-4 py-2.5">% of Planned</th>
                              <th className="px-4 py-2.5">Comments</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EFEAF7]">
                            {data.sheets.Issue_Report.summary.map((row) => (
                              <tr key={row.label} className="hover:bg-[#FBF8FF]">
                                <td className="px-4 py-2.5 font-semibold text-ink">{row.label}</td>
                                <td className="px-4 py-2.5 font-mono font-bold text-brand-700">{row.count}</td>
                                <td className="px-4 py-2.5 font-mono text-ink">{row.pct}%</td>
                                <td className="px-4 py-2.5 text-[#554b66]">{row.comment}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="rounded-xl border border-[#EFEAF7] p-4">
                        <h3 className="text-xs font-bold tracking-wider text-brand-700 uppercase">
                          Automated Defect Log
                        </h3>
                        {data.sheets.Issue_Report.defects.length === 0 ? (
                          <p className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#e7f8ee] px-3 py-2 text-xs font-semibold text-[#0b6b3a]">
                            <CheckCircle2 className="size-4" />
                            0 open defects recorded in the latest automated run.
                          </p>
                        ) : (
                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full border-collapse text-left text-xs">
                              <thead className="bg-[#FBF8FF] text-[11px] font-bold text-ink uppercase">
                                <tr>
                                  <th className="px-3 py-2">Defect ID</th>
                                  <th className="px-3 py-2">TC ID</th>
                                  <th className="px-3 py-2">Description</th>
                                  <th className="px-3 py-2">Priority</th>
                                  <th className="px-3 py-2">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#EFEAF7]">
                                {data.sheets.Issue_Report.defects.map((d) => (
                                  <tr key={d.defect_id}>
                                    <td className="px-3 py-2 font-mono font-bold text-brand-700">{d.defect_id}</td>
                                    <td className="px-3 py-2 font-mono">{d.tc_id}</td>
                                    <td className="px-3 py-2">{d.description}</td>
                                    <td className="px-3 py-2">{d.priority}</td>
                                    <td className="px-3 py-2"><StatusPill status={d.status} /></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeSheet === "SIT" && (
                    <div className="space-y-5">
                      <div className="overflow-x-auto rounded-xl border border-[#EFEAF7]">
                        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                          <thead className="bg-brand-700 text-[11px] font-bold text-white uppercase">
                            <tr>
                              <th className="px-3 py-2.5">SIT ID</th>
                              <th className="px-3 py-2.5">Integration Test Name</th>
                              <th className="px-3 py-2.5">Modules</th>
                              <th className="px-3 py-2.5">Input Specification</th>
                              <th className="px-3 py-2.5">Output Specification</th>
                              <th className="px-3 py-2.5">Type</th>
                              <th className="px-3 py-2.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EFEAF7]">
                            {data.sheets.SIT.cases.map((sit) => (
                              <tr key={sit.sit_id} className="hover:bg-[#FBF8FF]">
                                <td className="px-3 py-2.5 font-mono font-bold text-brand-700 whitespace-nowrap">
                                  {sit.sit_id}
                                </td>
                                <td className="px-3 py-2.5 font-semibold text-ink">{sit.name}</td>
                                <td className="px-3 py-2.5 text-[#554b66]">{sit.modules}</td>
                                <td className="max-w-[210px] px-3 py-2.5 text-[11px] text-[#554b66]">
                                  {sit.input_spec}
                                </td>
                                <td className="max-w-[210px] px-3 py-2.5 text-[11px] text-ink">
                                  {sit.output_spec}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap text-[#554b66]">
                                  {sit.integration_type}
                                </td>
                                <td className="px-3 py-2.5">
                                  <StatusPill status={sit.status} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeSheet === "Retest_report" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        {[
                          { label: "Total Reported", val: data.sheets.Retest_report.summary.total_reported },
                          { label: "Total Resolved", val: data.sheets.Retest_report.summary.total_resolved },
                          { label: "% Resolved", val: `${data.sheets.Retest_report.summary.resolved_pct}%` },
                          { label: "Unresolved", val: data.sheets.Retest_report.summary.total_unresolved },
                          { label: "% Unresolved", val: `${data.sheets.Retest_report.summary.unresolved_pct}%` },
                        ].map((s) => (
                          <div key={s.label} className="rounded-xl border border-[#EFEAF7] bg-[#FBF8FF] p-3">
                            <p className="font-display text-xl font-extrabold text-brand-700">{s.val}</p>
                            <p className="text-[11px] font-semibold text-[#554b66]">{s.label}</p>
                          </div>
                        ))}
                      </div>

                      {data.sheets.Retest_report.rows.length === 0 ? (
                        <p className="inline-flex items-center gap-2 rounded-xl bg-[#e7f8ee] px-3.5 py-2.5 text-xs font-semibold text-[#0b6b3a]">
                          <CheckCircle2 className="size-4" />
                          No open or retested defects across compared runs.
                        </p>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-[#EFEAF7]">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead className="bg-brand-700 text-[11px] font-bold text-white uppercase">
                              <tr>
                                <th className="px-3 py-2.5">Defect ID</th>
                                <th className="px-3 py-2.5">TC ID</th>
                                <th className="px-3 py-2.5">Description</th>
                                <th className="px-3 py-2.5">Priority</th>
                                <th className="px-3 py-2.5">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFEAF7]">
                              {data.sheets.Retest_report.rows.map((r) => (
                                <tr key={`${r.defect_id}-${r.tc_id}`} className="hover:bg-[#FBF8FF]">
                                  <td className="px-3 py-2.5 font-mono font-bold text-brand-700">{r.defect_id}</td>
                                  <td className="px-3 py-2.5 font-mono">{r.tc_id}</td>
                                  <td className="px-3 py-2.5">{r.description}</td>
                                  <td className="px-3 py-2.5">{r.priority}</td>
                                  <td className="px-3 py-2.5"><StatusPill status={r.status} /></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default PresentQaPage;
