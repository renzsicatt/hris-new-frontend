import React, { useState } from 'react';
import { Pencil, Plus, Printer, Trash2, Upload } from 'lucide-react';
import type {
  Designation,
  EmployeeProfileDetail,
  EmployeeRecord,
  LookupItem,
  Office,
  PositionItem,
  Section,
  TrainingTitleItem,
  WorkScheduleItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { BulkUploadModal } from './BulkUploadModal';
import { PdsPrintModal } from './PdsPrintModal';
import { PersonnelProfileEditor } from './PersonnelProfileEditor';
import { buildProfileDetailFromRecord } from './personnelHelpers';

interface PersonnelModuleProps {
  employees: EmployeeRecord[];
  offices: Office[];
  sections: Section[];
  positions: PositionItem[];
  designations: Designation[];
  educations: LookupItem[];
  eligibilities: LookupItem[];
  workSchedules: WorkScheduleItem[];
  trainingTitles: TrainingTitleItem[];
  onLoadEmployeeDetail: (row: EmployeeRecord) => Promise<EmployeeProfileDetail>;
  onSaveEmployee: (profile: EmployeeProfileDetail, isNew: boolean) => Promise<void>;
  onImportEmployees: (
    records: Partial<EmployeeProfileDetail>[],
  ) => Promise<{ imported_count: number; skipped_count: number }>;
  onDeleteEmployee: (id: number) => void;
}

export const PersonnelModule: React.FC<PersonnelModuleProps> = ({
  employees,
  offices,
  sections,
  positions,
  designations,
  educations,
  eligibilities,
  workSchedules,
  trainingTitles,
  onLoadEmployeeDetail,
  onSaveEmployee,
  onImportEmployees,
  onDeleteEmployee,
}) => {
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'new' | 'edit';
    profile: EmployeeProfileDetail | null;
  }>({ open: false, mode: 'new', profile: null });

  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [printProfile, setPrintProfile] = useState<EmployeeProfileDetail | null>(null);

  const openCreateNew = () => {
    const nextId = Math.max(0, ...employees.map((e) => e.id)) + 1;
    const defaultPos = positions[0];
    const defaultOffice = offices.find((o) => o.id === defaultPos?.office_id) ?? offices[0];

    const blankRecord: EmployeeRecord = {
      id: nextId,
      employee_no: `7B-05${100 + nextId}`,
      surname: '',
      first_name: '',
      middle_name: '',
      name_extension: '',
      sex: 'M',
      age: 25,
      birth_date: '2001-01-01',
      birth_place: 'METRO MANILA',
      civil_status: 'SINGLE',
      religion: 'CATHOLIC',
      citizenship: 'Filipino',
      height_m: 1.65,
      weight_kg: 60,
      blood_type: 'O+',
      contact_no: '',
      bir_email: '',
      alternate_email: '',
      tin: '',
      gsis: '',
      pagibig: '',
      philhealth: '',
      sss: '',
      landbank_account: '',
      position_id: defaultPos?.id ?? 1,
      position_title: defaultPos?.title ?? 'ADMINISTRATIVE ASSISTANT III',
      salary_grade: defaultPos?.salary_grade ?? 'SG-9',
      item_number: defaultPos?.item_number ?? 'BIRB-NEW-2026',
      office_authorized: defaultPos?.office_authorized_name ?? defaultOffice?.name ?? '',
      office_id: defaultOffice?.id ?? 1,
      office_name: defaultOffice?.name ?? 'OFFICE OF THE REGIONAL DIRECTOR',
      section_id: sections[0]?.id ?? 1,
      designation_id: designations[0]?.id ?? 1,
      designation_title: designations[0]?.title ?? 'STAFF',
      work_schedule_id: workSchedules[0]?.id ?? 1,
      date_entered_bir: new Date().toISOString().slice(0, 10),
      date_assigned: new Date().toISOString().slice(0, 10),
      date_last_promoted: new Date().toISOString().slice(0, 10),
      is_from_this_region: true,
      comorbidity: 'NO',
      education_summary: '',
      eligibility_summary: '',
      residential_address: '',
      permanent_address: '',
      is_separated: false,
    };

    const emptyDetail = buildProfileDetailFromRecord(blankRecord, positions);
    emptyDetail.educations = [];
    emptyDetail.eligibilities = [];
    emptyDetail.assignments = [];

    setEditorState({
      open: true,
      mode: 'new',
      profile: emptyDetail,
    });
  };

  const openEditRow = async (row: EmployeeRecord) => {
    setLoadingId(row.id);
    try {
      const full = await onLoadEmployeeDetail(row);
      setEditorState({ open: true, mode: 'edit', profile: full });
    } finally {
      setLoadingId(null);
    }
  };

  const openPrintRow = async (row: EmployeeRecord) => {
    setLoadingId(row.id);
    try {
      const full = await onLoadEmployeeDetail(row);
      setPrintProfile(full);
    } finally {
      setLoadingId(null);
    }
  };

  if (editorState.open && editorState.profile) {
    return (
      <>
        <PersonnelProfileEditor
          mode={editorState.mode}
          initialProfile={editorState.profile}
          offices={offices}
          sections={sections}
          positions={positions}
          designations={designations}
          educations={educations}
          eligibilities={eligibilities}
          workSchedules={workSchedules}
          trainingTitles={trainingTitles}
          saving={saving}
          onCancel={() => setEditorState({ open: false, mode: 'new', profile: null })}
          onPrintPds={(prof) => setPrintProfile(prof)}
          onSave={async (updated) => {
            setSaving(true);
            try {
              await onSaveEmployee(updated, editorState.mode === 'new');
              setEditorState({ open: false, mode: 'new', profile: null });
            } finally {
              setSaving(false);
            }
          }}
        />
        <PdsPrintModal
          open={Boolean(printProfile)}
          profile={printProfile}
          onClose={() => setPrintProfile(null)}
        />
      </>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900">
            Personnel Profile
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Complete 201 Personal Data Sheet directory — 12 sections & 22 normalized MySQL sub-tables
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Badge variant="emerald">{employees.length} Active Personnel</Badge>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
        <DataTable
          data={employees}
          searchPlaceholder="Search name, employee no., plantilla position, or office..."
          searchFilter={(r, q) =>
            `${r.surname} ${r.first_name} ${r.middle_name} ${r.employee_no} ${r.position_title} ${r.office_name}`
              .toLowerCase()
              .includes(q)
          }
          toolbarRight={
            <>
              <Button variant="outline" size="sm" icon={Upload} onClick={() => setUploadOpen(true)}>
                Upload
              </Button>
              <Button size="sm" icon={Plus} onClick={openCreateNew}>
                Create New
              </Button>
            </>
          }
          columns={[
            {
              key: 'id',
              header: 'ID',
              render: (r) => (
                <span className="font-mono text-xs font-semibold text-zinc-400">#{r.id}</span>
              ),
            },
            {
              key: 'empno',
              header: 'Employee No.',
              render: (r) => <Badge variant="navy">{r.employee_no}</Badge>,
            },
            {
              key: 'name',
              header: 'Name',
              render: (r) => (
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-200/70 overflow-hidden flex items-center justify-center text-[11px] font-bold text-blue-700 shrink-0">
                    {r.avatar_path ? (
                      <img src={r.avatar_path} alt={r.surname} className="h-full w-full object-cover" />
                    ) : (
                      `${r.first_name?.[0] ?? ''}${r.surname?.[0] ?? ''}`
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900">
                      {r.surname}, {r.first_name} {r.middle_name} {r.name_extension}
                    </p>
                    <p className="text-xs text-zinc-400">{r.bir_email || 'No BIR email set'}</p>
                  </div>
                </div>
              ),
            },
            {
              key: 'pos',
              header: 'Position',
              render: (r) => (
                <div>
                  <p className="font-semibold text-zinc-800">{r.position_title}</p>
                  <p className="text-xs text-zinc-500 font-mono">
                    {r.salary_grade} • {r.item_number}
                  </p>
                </div>
              ),
            },
            {
              key: 'off',
              header: 'Current Office',
              render: (r) => (
                <div>
                  <p className="text-xs font-medium text-zinc-700">{r.office_name}</p>
                  {r.designation_title && (
                    <p className="text-[11px] text-zinc-400">{r.designation_title}</p>
                  )}
                </div>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              align: 'right',
              render: (r) => (
                <div className="inline-flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={Pencil}
                    disabled={loadingId === r.id}
                    onClick={() => openEditRow(r)}
                  >
                    {loadingId === r.id ? 'Loading...' : 'Edit'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={Printer}
                    disabled={loadingId === r.id}
                    onClick={() => openPrintRow(r)}
                  >
                    Print
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={Trash2}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    onClick={() => onDeleteEmployee(r.id)}
                  />
                </div>
              ),
            },
          ]}
        />
      </div>

      <BulkUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onImport={onImportEmployees}
      />

      <PdsPrintModal
        open={Boolean(printProfile)}
        profile={printProfile}
        onClose={() => setPrintProfile(null)}
      />
    </div>
      );
};
