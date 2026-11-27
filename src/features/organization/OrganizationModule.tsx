import React, { useState } from 'react';
import { ArrowRightLeft, FileBadge, Network, Printer, Sparkles } from 'lucide-react';
import type {
  Designation,
  EmployeeRecord,
  ModuleRouteKey,
  Office,
  PlantillaRow,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { FormField } from '../../components/ui/FormField';

interface OrganizationModuleProps {
  route: ModuleRouteKey;
  plantilla: PlantillaRow[];
  employees: EmployeeRecord[];
  offices: Office[];
  designations: Designation[];
  onReassignEmployee: (employeeId: number, newOfficeId: number, newDesignationId: number) => void;
}

export const OrganizationModule: React.FC<OrganizationModuleProps> = ({
  route,
  plantilla,
  employees,
  offices,
  designations,
  onReassignEmployee,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<number>(employees[0]?.id ?? 1);
  const [targetOfficeId, setTargetOfficeId] = useState<number>(offices[0]?.id ?? 1);
  const [targetDesignationId, setTargetDesignationId] = useState<number>(designations[0]?.id ?? 1);

  if (route === 'org-chart') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Organizational Chart</h1>
            <p className="text-sm text-zinc-500">Revenue Region No. 7B — East NCR structural tree</p>
          </div>
          <Network className="h-6 w-6 text-blue-600" />
        </div>

            <div className="rounded-2xl bg-white p-8 border border-slate-200/80 shadow-card flex flex-col items-center space-y-6">
              <div className="rounded-2xl bg-[#0E4194] px-8 py-4 text-center text-white shadow-sm flex items-center gap-4">
                <img
                  src="/bir-logo.png"
                  alt="BIR Seal"
                  className="h-11 w-11 rounded-xl bg-white p-1 object-contain shrink-0"
                />
                <div className="text-left">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sky-300">ORD</span>
                  <p className="text-sm font-bold mt-0.5">Office of the Regional Director</p>
                  <p className="text-xs text-blue-200">Revenue Region No. 7B — East NCR</p>
                </div>
              </div>

              <div className="h-6 w-px bg-slate-300" />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                {offices.slice(1).map((off) => {
                  const staff = employees.filter((e) => e.office_id === off.id);
                  return (
                    <div
                      key={off.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 hover:bg-white hover:border-blue-500/50 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="info">{off.acronym}</Badge>
                        <span className="font-mono text-[11px] text-zinc-400">#{off.id}</span>
                      </div>
                      <h4 className="mt-2.5 text-xs font-bold text-zinc-900 leading-snug">{off.name}</h4>
                      <p className="mt-2 text-xs text-zinc-500">
                        Active Staff: <strong className="text-zinc-900">{staff.length}</strong>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          );
  }

          if (route === 'org-change-office' || route === 'org-change-designation') {
    const isOfficeMode = route === 'org-change-office';
    const currentEmp = employees.find((e) => e.id === selectedEmpId) ?? employees[0];
          return (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
                {isOfficeMode ? 'Change Office Assignment' : 'Change Designation'}
              </h1>
              <p className="text-sm text-zinc-500">
                Updates integer foreign keys (`office_id`, `designation_id`) and records RSO movement history.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-card space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  label="Select Personnel"
                  type="select"
                  value={selectedEmpId}
                  options={employees.map((e) => ({
                    value: e.id,
                    label: `#${e.id} — ${e.surname}, ${e.first_name}`,
                  }))}
                  onChange={(v) => setSelectedEmpId(Number(v))}
                />
                <FormField
                  label="Target Office (office_id)"
                  type="select"
                  value={targetOfficeId}
                  options={offices.map((o) => ({ value: o.id, label: `${o.acronym} — ${o.name}` }))}
                  onChange={(v) => setTargetOfficeId(Number(v))}
                />
                <FormField
                  label="Target Designation (designation_id)"
                  type="select"
                  value={targetDesignationId}
                  options={designations.map((d) => ({ value: d.id, label: d.title }))}
                  onChange={(v) => setTargetDesignationId(Number(v))}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-50 p-4 border border-zinc-200/80">
                <div className="text-xs text-zinc-600">
                  Current Assignment of <strong className="text-zinc-900">{currentEmp?.surname}</strong>:{' '}
                  <span className="font-semibold text-blue-700">{currentEmp?.office_name}</span> •{' '}
                  <span>{currentEmp?.designation_title}</span>
                </div>
                <Button
                  icon={ArrowRightLeft}
                  onClick={() => onReassignEmployee(selectedEmpId, targetOfficeId, targetDesignationId)}
                >
                  Apply Reassignment
                </Button>
              </div>
            </div>
          </div>
          );
  }

          if (route === 'org-succession' || route === 'org-cps' || route === 'org-request-coe') {
    const headerTitle =
          route === 'org-succession'
          ? 'Succession Plan'
          : route === 'org-cps'
          ? 'Consolidated Plantilla Schedule (CPS)'
          : 'Certificate of Employment (COE) Requests';
          return (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">{headerTitle}</h1>
              <p className="text-sm text-zinc-500">Official RR7B organization & staffing document generator</p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
              <DataTable
                data={employees}
                searchPlaceholder="Search employee or position..."
                searchFilter={(r, q) => `${r.surname} ${r.first_name} ${r.position_title}`.toLowerCase().includes(q)}
                toolbarRight={
                  <Button size="sm" icon={route === 'org-request-coe' ? FileBadge : Sparkles} onClick={() => window.print()}>
                    {route === 'org-request-coe' ? 'Print COE' : 'Generate & Print'}
                  </Button>
                }
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  {
                    key: 'name',
                    header: 'Employee Name',
                    render: (r) => <span className="font-bold text-zinc-900">{`${r.surname}, ${r.first_name}`}</span>,
                  },
                  { key: 'pos', header: 'Item / Position', render: (r) => `${r.position_title} (${r.salary_grade})` },
                  { key: 'off', header: 'Office', render: (r) => r.office_name },
                  { key: 'eli', header: 'Qualification / Eligibility', render: (r) => r.eligibility_summary },
                ]}
              />
            </div>
          </div>
          );
  }

          return (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Plantilla of Personnel</h1>
              <p className="text-sm text-zinc-500">
                Unified `plantilla_items` table (replaces duplicate `tbl_Plantilla` & `tbl_Plantilla2`)
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
              <DataTable
                data={plantilla}
                searchPlaceholder="Filter item number, incumbent, office, or position..."
                searchFilter={(r, q) =>
                  `${r.item_number} ${r.incumbent_name} ${r.position_title} ${r.office_authorized}`
                    .toLowerCase()
                    .includes(q)
                }
                toolbarRight={
                  <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                    Print Plantilla
                  </Button>
                }
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'item', header: 'Item Number', render: (r) => <Badge variant="navy">{r.item_number}</Badge> },
                  { key: 'pos', header: 'Position', render: (r) => <span className="font-semibold text-zinc-900">{r.position_title}</span> },
                  { key: 'sg', header: 'SG', align: 'center', render: (r) => <Badge variant="neutral">{r.salary_grade}</Badge> },
                  { key: 'name', header: 'Incumbent', render: (r) => r.incumbent_name },
                  { key: 'off', header: 'Office Assignment', render: (r) => <span className="text-xs">{r.current_office_assignment}</span> },
                  { key: 'entered', header: 'Date Entered', align: 'center', render: (r) => r.date_entered },
                  { key: 'eli', header: 'Eligibility', render: (r) => <span className="text-xs">{r.eligibility}</span> },
                ]}
              />
            </div>
          </div>
          );
};
