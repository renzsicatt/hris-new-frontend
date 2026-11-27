import React, { useState } from 'react';
import { ArrowUpRight, FileSpreadsheet, Printer } from 'lucide-react';
import type {
  IpcrRecord,
  ModuleRouteKey,
  OpcrRecord,
  RewardRecognitionItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Tabs } from '../../components/ui/Tabs';

interface PerformanceRewardsModuleProps {
  route: ModuleRouteKey;
  ipcr: IpcrRecord[];
  opcr: OpcrRecord[];
  rewards: RewardRecognitionItem[];
}

type ReportTab = 'lnd' | 'performance' | 'rewards' | 'plantilla';

const REPORT_TILES: Record<ReportTab, { id: number; code: string; label: string; desc: string }[]> = {
  lnd: [
    { id: 1, code: 'LND-01', label: 'List of Trainings', desc: 'Consolidated calendar & RRSO training register' },
    { id: 2, code: 'LND-02', label: 'Training per Employee', desc: 'Individual L&D hours & seminar history (RR7B)' },
    { id: 3, code: 'LND-03', label: 'Percentage Report', desc: 'Regional training participation analytics' },
    { id: 4, code: 'LND-04', label: 'Training Completion Report (TCR)', desc: 'Post-training evaluation & speaker summary' },
  ],
  performance: [
    { id: 5, code: 'PM-01', label: 'Employee IPCR (RR7B)', desc: 'Individual Performance Commitment & Review printout' },
    { id: 6, code: 'PM-02', label: 'Office OPCR (RR7B)', desc: 'Division & RDO Office Performance Rating summary' },
    { id: 7, code: 'PM-03', label: 'Coaching & Monitoring Session', desc: 'Quarterly supervisor coaching log sheet' },
  ],
  rewards: [
    { id: 8, code: 'RR-01', label: 'Profile of Awardees', desc: 'PRAISE awardees registry and commendation dossier' },
  ],
  plantilla: [
    { id: 9, code: 'ORG-01', label: 'Personal Data Sheet (PDS)', desc: 'CSC Form 212 Revised Personal Data Sheet' },
    { id: 10, code: 'ORG-02', label: 'Report on Appointments Issued (RAI)', desc: 'Monthly CSC RAI & Signed Appointments report' },
    { id: 11, code: 'ORG-03', label: 'Consolidated Plantilla (CPS)', desc: 'Annex C / Annex D Plantilla & Vacancy Line-Up' },
    { id: 12, code: 'ORG-04', label: 'Certificate of Employment (COE)', desc: 'Official BIR RR7B Certificate of Employment' },
  ],
};

export const PerformanceRewardsModule: React.FC<PerformanceRewardsModuleProps> = ({
  route,
  ipcr,
  opcr,
  rewards,
}) => {
  const [reportTab, setReportTab] = useState<ReportTab>('lnd');

  if (route === 'pm-employee-ipcr') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Employee IPCR</h1>
          <p className="text-sm text-zinc-500">Individual Performance Commitment & Review ratings</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={ipcr}
            searchPlaceholder="Filter ratee or office..."
            searchFilter={(r, q) => `${r.employee_name} ${r.office_name}`.toLowerCase().includes(q)}
            toolbarRight={
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                Print IPCR Summary
              </Button>
            }
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'emp', header: 'Ratee Name', render: (r) => <span className="font-bold text-zinc-900">{r.employee_name}</span> },
              { key: 'off', header: 'Office', render: (r) => r.office_name },
              { key: 'per', header: 'Period', align: 'center', render: (r) => `${r.rating_period} ${r.year}` },
              {
                key: 'num',
                header: 'Score',
                align: 'center',
                render: (r) => <span className="font-mono font-bold text-zinc-900">{r.numerical_rating.toFixed(2)}</span>,
              },
              {
                key: 'adj',
                header: 'Adjectival Rating',
                align: 'center',
                render: (r) => <Badge variant="approved">{r.adjectival_rating}</Badge>,
              },
              { key: 'rem', header: 'Remarks', render: (r) => <span className="text-xs text-zinc-600">{r.remarks}</span> },
            ]}
          />
        </div>
      </div>
    );
  }

  if (route === 'pm-office-opcr') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Office OPCR</h1>
          <p className="text-sm text-zinc-500">Division & Revenue District Office performance ratings</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={opcr}
            searchPlaceholder="Filter office or division..."
            searchFilter={(r, q) => `${r.office_name} ${r.head_of_office}`.toLowerCase().includes(q)}
            toolbarRight={
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                Print OPCR
              </Button>
            }
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'off', header: 'Division / RDO', render: (r) => <span className="font-bold text-zinc-900">{r.office_name}</span> },
              { key: 'head', header: 'Head of Office', render: (r) => r.head_of_office },
              { key: 'per', header: 'Period', align: 'center', render: (r) => `${r.rating_period} ${r.year}` },
              {
                key: 'num',
                header: 'Score',
                align: 'center',
                render: (r) => <span className="font-mono font-bold text-zinc-900">{r.numerical_rating.toFixed(2)}</span>,
              },
              {
                key: 'adj',
                header: 'Adjectival',
                align: 'center',
                render: (r) => <Badge variant="approved">{r.adjectival_rating}</Badge>,
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (route === 'rewards-recognition') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Rewards & Recognition</h1>
          <p className="text-sm text-zinc-500">PRAISE awardees, service loyalty, and commendations</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={rewards}
            searchPlaceholder="Filter awardee or award..."
            searchFilter={(r, q) => `${r.employee_name} ${r.type_of_award}`.toLowerCase().includes(q)}
            toolbarRight={
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                Print Awardees
              </Button>
            }
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'emp', header: 'Awardee', render: (r) => <span className="font-bold text-zinc-900">{r.employee_name}</span> },
              { key: 'award', header: 'Award Title', render: (r) => <Badge variant="info">{r.type_of_award}</Badge> },
              { key: 'acc', header: 'Accomplishment', render: (r) => r.accomplishment },
              { key: 'mem', header: 'Memento', render: (r) => r.memento_received },
              { key: 'dt', header: 'Date', align: 'center', render: (r) => r.date_awarded },
            ]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Records & Report Center</h1>
        <p className="text-sm text-zinc-500">
          Generate official BIR RR7B & Civil Service Commission printable documents
        </p>
      </div>

      <Tabs
        tabs={[
          { key: 'lnd', label: 'Learning & Development' },
          { key: 'performance', label: 'Performance Management' },
          { key: 'rewards', label: 'Rewards & Recognition' },
          { key: 'plantilla', label: 'Plantilla, PDS & Appointments' },
        ]}
        activeTab={reportTab}
        onChange={setReportTab}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {REPORT_TILES[reportTab].map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => window.print()}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-card transition-all hover:border-blue-600/50 hover:shadow-md"
          >
            <div className="flex items-center justify-between w-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0E4194] group-hover:bg-[#0E4194] group-hover:text-white transition-colors">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-blue-600" />
              </div>
              <div className="mt-5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                    {tile.code}
                  </span>
                  <h4 className="mt-1 text-sm font-bold text-zinc-900">{tile.label}</h4>
                  <p className="mt-1 text-xs text-zinc-500 leading-relaxed">{tile.desc}</p>
              </div>
          </button>
        ))}
      </div>
    </div>
  );
};
