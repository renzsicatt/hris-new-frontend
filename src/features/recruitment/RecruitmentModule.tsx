import React, { useState } from 'react';
import { ArrowRight, CalendarClock, Plus, Printer, Send } from 'lucide-react';
import type {
  ApplicantRecord,
  EmployeeRecord,
  ModuleRouteKey,
  PositionItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { FormField } from '../../components/ui/FormField';
import { Modal } from '../../components/ui/Modal';

interface RecruitmentModuleProps {
  route: ModuleRouteKey;
  positions: PositionItem[];
  applicants: ApplicantRecord[];
  employees: EmployeeRecord[];
  onPublishPosition: (id: number) => void;
  onAddApplicant: (applicant: Omit<ApplicantRecord, 'id'>) => void;
  onAdvanceApplicant: (id: number, nextStage: ApplicantRecord['stage']) => void;
}

const STAGE_FLOW: Partial<
  Record<
    ModuleRouteKey,
    { title: string; filter?: ApplicantRecord['stage']; next?: ApplicantRecord['stage']; nextLabel?: string }
  >
> = {
  'rsp-applicant-profile': {
    title: 'Applicant Profile',
    next: 'FOR EXAM',
    nextLabel: 'Schedule Exam',
  },
  'rsp-applicant-exam': {
    title: 'Applicant for Exam',
    filter: 'FOR EXAM',
    next: 'FOR INTERVIEW',
    nextLabel: 'Pass & Set Interview',
  },
  'rsp-applicant-interview': {
    title: 'Applicant for Interview',
    filter: 'FOR INTERVIEW',
    next: 'FOR BACKGROUND',
    nextLabel: 'Endorse Background',
  },
  'rsp-applicant-background': {
    title: 'Background Investigation',
    filter: 'FOR BACKGROUND',
    next: 'APPLICANTS POOL',
    nextLabel: 'Move to Pool',
  },
  'rsp-applicants-pool': {
    title: 'Qualified Applicants Pool',
    filter: 'APPLICANTS POOL',
    next: 'DELIBERATION',
    nextLabel: 'Endorse Deliberation',
  },
  'rsp-deliberation': {
    title: 'HRMPSB Deliberation',
    filter: 'DELIBERATION',
    next: 'APPOINTED',
    nextLabel: 'Process Appointment',
  },
  'rsp-appointment': {
    title: 'Appointment Processed',
    filter: 'APPOINTED',
  },
};

export const RecruitmentModule: React.FC<RecruitmentModuleProps> = ({
  route,
  positions,
  applicants,
  employees,
  onPublishPosition,
  onAddApplicant,
  onAdvanceApplicant,
}) => {
  const [newModal, setNewModal] = useState(false);
  const [surname, setSurname] = useState('');
  const [firstName, setFirstName] = useState('');
  const [sex, setSex] = useState<'M' | 'F'>('F');
  const [posId, setPosId] = useState<number>(positions[0]?.id ?? 1);

  if (route === 'rsp-unfilled-positions') {
    const unfilled = positions.filter((p) => p.publication_status !== 'FILLED');
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Unfilled Positions</h1>
          <p className="text-sm text-zinc-500">Vacant plantilla items & CSC publication tracking</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={unfilled}
            searchPlaceholder="Filter position title or item number..."
            searchFilter={(r, q) => `${r.title} ${r.item_number}`.toLowerCase().includes(q)}
            toolbarRight={
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                Generate Vacant List
              </Button>
            }
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'pos', header: 'Position Title', render: (r) => <span className="font-bold text-zinc-900">{r.title}</span> },
              { key: 'sg', header: 'SG', align: 'center', render: (r) => <Badge variant="neutral">{r.salary_grade}</Badge> },
              { key: 'item', header: 'Item Number', render: (r) => <Badge variant="navy">{r.item_number}</Badge> },
              {
                key: 'pub',
                header: 'Last Publication',
                align: 'center',
                render: (r) => r.last_publication_date ?? '—',
              },
              {
                key: 'st',
                header: 'Status',
                align: 'center',
                render: (r) => (
                  <Badge variant={r.publication_status === 'PUBLISHED' ? 'approved' : 'pending'}>
                    {r.publication_status}
                  </Badge>
                ),
              },
              {
                key: 'act',
                header: 'Action',
                align: 'right',
                render: (r) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Send}
                    disabled={r.publication_status === 'PUBLISHED'}
                    onClick={() => onPublishPosition(r.id)}
                  >
                    Publish
                  </Button>
                ),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (route === 'rsp-separation' || route === 'rsp-promotion') {
    const isPromo = route === 'rsp-promotion';
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
            {isPromo ? 'Promotion Register' : 'Separation & Retirement'}
          </h1>
          <p className="text-sm text-zinc-500">
            {isPromo
              ? 'Tracks merit promotions & RTAO approvals (`employee_promotions`)'
              : 'Tracks retirement, transfer, and resignation records (`employee_separations`)'}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={employees}
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              {
                key: 'name',
                header: 'Employee',
                render: (r) => <span className="font-bold text-zinc-900">{`${r.surname}, ${r.first_name}`}</span>,
              },
              { key: 'pos', header: 'Position', render: (r) => `${r.position_title} (${r.salary_grade})` },
              {
                key: 'dt',
                header: isPromo ? 'Last Promoted' : 'Date Entered BIR',
                align: 'center',
                render: (r) => (isPromo ? r.date_last_promoted : r.date_entered_bir),
              },
              {
                key: 'st',
                header: 'Status',
                align: 'center',
                render: () => <Badge variant="approved">Active</Badge>,
              },
            ]}
          />
        </div>
      </div>
    );
  }

  const meta = STAGE_FLOW[route] ?? { title: 'Recruitment Pipeline' };
  const rows = meta.filter ? applicants.filter((a) => a.stage === meta.filter) : applicants;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">{meta.title}</h1>
        <p className="text-sm text-zinc-500">
          Applicant tracking across examination, panel interview, background check, and HRMPSB deliberation
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
        <DataTable
          data={rows}
          searchPlaceholder="Filter applicant name or position..."
          searchFilter={(r, q) =>
            `${r.surname} ${r.first_name} ${r.position_applied}`.toLowerCase().includes(q)
          }
          toolbarRight={
            route === 'rsp-applicant-profile' ? (
              <Button size="sm" icon={Plus} onClick={() => setNewModal(true)}>
                Add Applicant
              </Button>
            ) : undefined
          }
          columns={[
            { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
            {
              key: 'name',
              header: 'Applicant Name',
              render: (r) => (
                <div>
                  <p className="font-bold text-zinc-900">
                    {r.surname}, {r.first_name} {r.middle_name}
                  </p>
                  <p className="text-xs text-zinc-400">{r.email}</p>
                </div>
              ),
            },
            { key: 'pos', header: 'Position Applied', render: (r) => r.position_applied },
            { key: 'dt', header: 'Date Applied', align: 'center', render: (r) => r.date_applied },
            { key: 'sex', header: 'Sex / Age', align: 'center', render: (r) => `${r.sex} • ${r.age}` },
            {
              key: 'stage',
              header: 'Stage',
              align: 'center',
              render: (r) => <Badge variant="info">{r.stage}</Badge>,
            },
            {
              key: 'act',
              header: 'Next Step',
              align: 'right',
              render: (r) =>
                meta.next ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={route === 'rsp-applicant-profile' ? CalendarClock : ArrowRight}
                    onClick={() => onAdvanceApplicant(r.id, meta.next!)}
                  >
                    {meta.nextLabel}
                  </Button>
                ) : (
                  <Badge variant="approved">Appointed</Badge>
                ),
            },
          ]}
        />
      </div>

      <Modal
        open={newModal}
        onClose={() => setNewModal(false)}
        title="New Applicant Profile"
        subtitle="Adds a candidate to the integer-PK `applicants` table"
        footer={
          <>
            <Button variant="outline" onClick={() => setNewModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!surname.trim() || !firstName.trim()) return;
                const chosenPos = positions.find((p) => p.id === posId) ?? positions[0];
                onAddApplicant({
                  surname: surname.toUpperCase(),
                  first_name: firstName.toUpperCase(),
                  middle_name: '',
                  sex,
                  age: 25,
                  position_applied_id: chosenPos.id,
                  position_applied: chosenPos.title,
                  date_applied: new Date().toISOString().slice(0, 10),
                  email: `${firstName.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
                  contact_no: '0917-000-0000',
                  stage: 'APPLICANT PROFILE',
                });
                setSurname('');
                setFirstName('');
                setNewModal(false);
              }}
            >
              Save Applicant
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Surname" value={surname} onChange={setSurname} />
          <FormField label="First Name" value={firstName} onChange={setFirstName} />
          <FormField
            label="Sex"
            type="select"
            value={sex}
            options={[
              { value: 'F', label: 'Female' },
              { value: 'M', label: 'Male' },
            ]}
            onChange={(v) => setSex(v as 'M' | 'F')}
          />
          <FormField
            label="Position Applied For (position_id)"
            type="select"
            value={posId}
            options={positions.map((p) => ({ value: p.id, label: `${p.title} (${p.salary_grade})` }))}
            onChange={(v) => setPosId(Number(v))}
          />
        </div>
      </Modal>
    </div>
  );
};
