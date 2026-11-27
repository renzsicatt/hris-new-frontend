import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Copy,
  FolderUp,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  History,
  ImagePlus,
  Printer,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import type {
  Designation,
  EmployeeAssignmentRow,
  EmployeeChildRow,
  EmployeeEducationRow,
  EmployeeEligibilityRow,
  EmployeeProfileDetail,
  EmployeeTrainingRow,
  EmployeeVoluntaryWorkRow,
  LookupItem,
  Office,
  PositionItem,
  Section,
  TrainingTitleItem,
  WorkScheduleItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { Tabs } from '../../components/ui/Tabs';
import { EditableSubTable, cellInputClass } from './EditableSubTable';
import {
  APPOINTMENT_NATURE_OPTIONS,
  APPOINTMENT_STATUS_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  ELIGIBILITY_LEVEL_OPTIONS,
  computeAgeFromBirthDate,
  validateRequiredPersonnelFields,
} from './personnelHelpers';
import { PersonnelSecondaryTabs, type SecondaryTabKey } from './PersonnelSecondaryTabs';

type MainSectionKey =
  | 'personal'
  | 'family'
  | 'education'
  | 'assignment'
  | 'voluntary-learning'
  | SecondaryTabKey;

type PersonalSubTabKey = 'basic' | 'address' | 'bir';

interface PersonnelProfileEditorProps {
  mode: 'new' | 'edit';
  initialProfile: EmployeeProfileDetail;
  offices: Office[];
  sections: Section[];
  positions: PositionItem[];
  designations: Designation[];
  educations: LookupItem[];
  eligibilities: LookupItem[];
  workSchedules: WorkScheduleItem[];
  trainingTitles: TrainingTitleItem[];
  saving: boolean;
  onCancel: () => void;
  onSave: (profile: EmployeeProfileDetail) => Promise<void>;
  onPrintPds: (profile: EmployeeProfileDetail) => void;
}

export const PersonnelProfileEditor: React.FC<PersonnelProfileEditorProps> = ({
  mode,
  initialProfile,
  offices,
  sections,
  positions,
  designations,
  educations,
  eligibilities,
  workSchedules,
  trainingTitles,
  saving,
  onCancel,
  onSave,
  onPrintPds,
}) => {
  const [draft, setDraft] = useState<EmployeeProfileDetail>(initialProfile);
  const [activeSection, setActiveSection] = useState<MainSectionKey>('personal');
  const [personalSubTab, setPersonalSubTab] = useState<PersonalSubTabKey>('basic');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // Distinct Position Titles & Cascading Item Numbers (mirrors Position_DropDownClosed & ItemNumber_DropDownClosed)
  const distinctPositionTitles = useMemo(
    () => Array.from(new Set(positions.map((p) => p.title))),
    [positions],
  );

  const selectedPositionTitle = useMemo(() => {
    const found = positions.find((p) => p.id === draft.position_id);
    return found?.title ?? draft.position_title ?? distinctPositionTitles[0] ?? '';
  }, [positions, draft.position_id, draft.position_title, distinctPositionTitles]);

  const matchingItemPositions = useMemo(
    () => positions.filter((p) => p.title === selectedPositionTitle),
    [positions, selectedPositionTitle],
  );

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, avatar_path: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const copyResidentialToPermanent = () => {
    setDraft((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        permanent_lot_no: prev.address.residential_lot_no,
        permanent_street: prev.address.residential_street,
        permanent_subdivision: prev.address.residential_subdivision,
        permanent_barangay: prev.address.residential_barangay,
        permanent_city: prev.address.residential_city,
        permanent_province: prev.address.residential_province,
        permanent_zip_code: prev.address.residential_zip_code,
      },
    }));
  };

  const handleSaveClick = async () => {
    const missing = validateRequiredPersonnelFields(draft);
    if (missing.length > 0) {
      setValidationErrors(missing);
      setActiveSection('personal');
      return;
    }
    setValidationErrors([]);
    await onSave(draft);
  };

  const navItems: {
    key: MainSectionKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
      { key: 'personal', label: 'Personal Information', icon: User },
      {
        key: 'family',
        label: 'Family Background',
        icon: Users,
        badge: draft.children.length,
      },
      {
        key: 'education',
        label: 'Educational Background',
        icon: GraduationCap,
        badge: draft.educations.length + draft.eligibilities.length,
      },
      {
        key: 'assignment',
        label: 'Assignment History',
        icon: History,
        badge: draft.assignments.length,
      },
      {
        key: 'voluntary-learning',
        label: 'Voluntary Work & L&D',
        icon: HeartHandshake,
        badge: draft.voluntary_works.length + draft.trainings.length,
      },
      { key: 'gad', label: 'Gender & Development', icon: Sparkles },
      {
        key: 'health',
        label: 'Health Information',
        icon: HeartPulse,
        badge:
          draft.allergies.length +
          draft.vaccines.length +
          draft.medical_history.length +
          draft.medical_prescriptions.length,
      },
      {
        key: 'other',
        label: 'Other Information',
        icon: Award,
        badge: draft.hobbies.length + draft.recognitions.length + draft.memberships.length,
      },
      {
        key: 'performance',
        label: 'Performance Rating',
        icon: Award,
        badge: draft.performance_ratings.length,
      },
      {
        key: 'violations',
        label: 'Violation Offenses',
        icon: ShieldAlert,
        badge:
          draft.pending_cases.length +
          draft.admin_cases.length +
          draft.criminal_cases.length +
          draft.preventive_cases.length +
          draft.with_decision_cases.length,
      },
      {
        key: 'experience',
        label: 'Work Experience',
        icon: Briefcase,
        badge: draft.experiences.length,
      },
      {
        key: 'documents',
        label: 'Uploaded Documents',
        icon: FolderUp,
        badge: draft.documents.length,
      },
    ];

  return (
    <div className="space-y-4">
      {/* Top Action Header Bar */}
      <div className="rounded-2xl bg-white p-4 sm:p-5 border border-zinc-200/80 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={onCancel}>
            Directory
          </Button>
          <div className="h-11 w-11 rounded-xl bg-teal-50 border border-teal-200/80 overflow-hidden flex items-center justify-center text-teal-700 font-extrabold text-sm shrink-0">
            <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-200/80 overflow-hidden flex items-center justify-center text-blue-700 font-extrabold text-sm shrink-0">
              {draft.avatar_path ? (
                <img
                  src={draft.avatar_path}
                  alt={draft.surname}
                  className="h-full w-full object-cover"
                />
              ) : (
                `${draft.first_name?.[0] ?? 'N'}${draft.surname?.[0] ?? 'P'}`
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 tracking-tight">
                  {draft.surname
                    ? `${draft.surname}, ${draft.first_name} ${draft.middle_name}`
                    : 'Create New Personnel Record'}
                </h2>
                <Badge variant="navy">{draft.employee_no || 'NEW'}</Badge>
                <Badge variant="teal">{draft.salary_grade || 'SG'}</Badge>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {mode === 'new' ? 'New 201 Personnel Profile' : `Editing Employee ID #${draft.id}`} •{' '}
                {draft.position_title} ({draft.item_number})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" icon={Printer} onClick={() => onPrintPds(draft)}>
              Print PDS
            </Button>
            <Button
              variant="success"
              size="sm"
              icon={Save}
              disabled={saving}
              onClick={handleSaveClick}
            >
              {saving ? 'Saving 201 Profile...' : 'Save Personnel Profile'}
            </Button>
          </div>
        </div>

        {validationErrors.length > 0 && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Required Fields Missing:</p>
              <p>{validationErrors.join(' • ')}</p>
            </div>
          </div>
        )}

        {/* Main Split Workspace (Left Tab Strip + Content Panel) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Navigation Rail (12 Sections from NewPersonnel_Win.xaml) */}
          <aside className="lg:col-span-3 rounded-2xl bg-white border border-zinc-200/80 shadow-card p-2.5 space-y-1">
            <div className="px-3 py-2 border-b border-zinc-100 mb-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                201 Profile Sections (12)
              </p>
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveSection(item.key)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all ${isActive
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                        ? 'bg-[#0E4194] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-blue-50/70 hover:text-[#0E4194]'
                    }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
                        }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Right Content Area */}
          <div className="lg:col-span-9 rounded-2xl bg-white border border-zinc-200/80 shadow-card p-5 sm:p-6">
            {/* 1. PERSONAL INFORMATION (Basic Information | Address | BIR Information) */}
            {activeSection === 'personal' && (
              <div className="space-y-6">
                <Tabs<PersonalSubTabKey>
                  tabs={[
                    { key: 'basic', label: 'Basic Information' },
                    { key: 'address', label: 'Address (Residential & Permanent)' },
                    { key: 'bir', label: 'BIR Information & Plantilla Position' },
                  ]}
                  activeTab={personalSubTab}
                  onChange={setPersonalSubTab}
                />

                {personalSubTab === 'basic' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                      <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <FormField
                          label="Employee No."
                          value={draft.employee_no}
                          onChange={(v) => setDraft({ ...draft, employee_no: v })}
                        />
                        <FormField
                          label="Surname"
                          value={draft.surname}
                          onChange={(v) => setDraft({ ...draft, surname: v.toUpperCase() })}
                        />
                        <FormField
                          label="First Name"
                          value={draft.first_name}
                          onChange={(v) => setDraft({ ...draft, first_name: v.toUpperCase() })}
                        />
                        <FormField
                          label="Middle Name"
                          value={draft.middle_name}
                          onChange={(v) => setDraft({ ...draft, middle_name: v.toUpperCase() })}
                        />
                        <FormField
                          label="Suffix / Name Extension"
                          placeholder="JR., SR., III"
                          value={draft.name_extension}
                          onChange={(v) => setDraft({ ...draft, name_extension: v.toUpperCase() })}
                        />
                        <FormField
                          label="Sex"
                          type="select"
                          value={draft.sex}
                          options={[
                            { value: 'M', label: 'M — Male' },
                            { value: 'F', label: 'F — Female' },
                          ]}
                          onChange={(v) => setDraft({ ...draft, sex: v as 'M' | 'F' })}
                        />
                        <FormField
                          label="Date of Birth"
                          type="date"
                          value={draft.birth_date}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              birth_date: v,
                              age: computeAgeFromBirthDate(v),
                            })
                          }
                        />
                        <FormField
                          label="Age"
                          type="number"
                          value={draft.age}
                          onChange={(v) => setDraft({ ...draft, age: Number(v) || 0 })}
                        />
                        <FormField
                          label="Place of Birth"
                          value={draft.birth_place}
                          onChange={(v) => setDraft({ ...draft, birth_place: v.toUpperCase() })}
                        />
                        <FormField
                          label="Civil Status"
                          type="select"
                          value={draft.civil_status}
                          options={CIVIL_STATUS_OPTIONS}
                          onChange={(v) => setDraft({ ...draft, civil_status: v })}
                        />
                        <FormField
                          label="Religion"
                          value={draft.religion ?? ''}
                          onChange={(v) => setDraft({ ...draft, religion: v.toUpperCase() })}
                        />
                        <FormField
                          label="Citizenship"
                          value={draft.citizenship ?? 'Filipino'}
                          onChange={(v) => setDraft({ ...draft, citizenship: v })}
                        />
                        <FormField
                          label="Height (m)"
                          type="number"
                          value={draft.height_m ?? 1.65}
                          onChange={(v) => setDraft({ ...draft, height_m: parseFloat(v) || 0 })}
                        />
                        <FormField
                          label="Weight (kg)"
                          type="number"
                          value={draft.weight_kg ?? 60}
                          onChange={(v) => setDraft({ ...draft, weight_kg: parseFloat(v) || 0 })}
                        />
                        <FormField
                          label="Blood Type"
                          placeholder="O+, A+, B+, AB+"
                          value={draft.blood_type}
                          onChange={(v) => setDraft({ ...draft, blood_type: v.toUpperCase() })}
                        />
                        <FormField
                          label="Contact No."
                          placeholder="0917-XXX-XXXX"
                          value={draft.contact_no}
                          onChange={(v) => setDraft({ ...draft, contact_no: v })}
                        />
                      </div>

                      {/* Employee Photo Box (ImageViewer1 + Select Image / Remove) */}
                      <div className="xl:col-span-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 flex flex-col items-center justify-between gap-3">
                        <div className="w-full aspect-square max-w-[210px] rounded-xl border border-dashed border-zinc-300 bg-white overflow-hidden flex items-center justify-center">
                          {draft.avatar_path ? (
                            <img
                              src={draft.avatar_path}
                              alt="Employee Photo"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="text-center p-4">
                              <User className="h-12 w-12 text-zinc-300 mx-auto mb-1.5" />
                              <p className="text-xs font-semibold text-zinc-500">201 ID Photo</p>
                              <p className="text-[11px] text-zinc-400">Passport / 2x2 Format</p>
                            </div>
                          )}
                        </div>
                        <input
                          ref={avatarInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarUpload}
                        />
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            icon={ImagePlus}
                            onClick={() => avatarInputRef.current?.click()}
                          >
                            Select Image
                          </Button>
                          {draft.avatar_path && (
                            <Button
                              size="sm"
                              variant="ghost"
                              icon={Trash2}
                              className="text-rose-600 hover:bg-rose-50"
                              onClick={() => setDraft({ ...draft, avatar_path: '' })}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ACCOUNTS SECTION */}
                    <div className="pt-4 border-t border-zinc-200">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">
                        Statutory Accounts & Payroll Numbers
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <FormField
                          label="GSIS BP No."
                          value={draft.gsis}
                          onChange={(v) => setDraft({ ...draft, gsis: v })}
                        />
                        <FormField
                          label="TIN"
                          value={draft.tin}
                          onChange={(v) => setDraft({ ...draft, tin: v })}
                        />
                        <FormField
                          label="Pag-IBIG ID No."
                          value={draft.pagibig}
                          onChange={(v) => setDraft({ ...draft, pagibig: v })}
                        />
                        <FormField
                          label="PhilHealth No."
                          value={draft.philhealth}
                          onChange={(v) => setDraft({ ...draft, philhealth: v })}
                        />
                        <FormField
                          label="SSS No."
                          value={draft.sss}
                          onChange={(v) => setDraft({ ...draft, sss: v })}
                        />
                        <FormField
                          label="LandBank Payroll Account"
                          value={draft.landbank_account}
                          onChange={(v) => setDraft({ ...draft, landbank_account: v })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {personalSubTab === 'address' && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800 mb-3">
                        Residential Address (`tbl_Employee_PersonalAddress`)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField
                          label="House / Block / Lot No."
                          value={draft.address.residential_lot_no}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_lot_no: v },
                            })
                          }
                        />
                        <FormField
                          label="Street"
                          value={draft.address.residential_street}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_street: v },
                            })
                          }
                        />
                        <FormField
                          label="Subdivision / Village"
                          value={draft.address.residential_subdivision}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_subdivision: v },
                            })
                          }
                        />
                        <FormField
                          label="Barangay"
                          value={draft.address.residential_barangay}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_barangay: v },
                            })
                          }
                        />
                        <FormField
                          label="City / Municipality"
                          value={draft.address.residential_city}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_city: v },
                            })
                          }
                        />
                        <FormField
                          label="Province"
                          value={draft.address.residential_province}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_province: v },
                            })
                          }
                        />
                        <FormField
                          label="Zip Code"
                          value={draft.address.residential_zip_code}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, residential_zip_code: v },
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="pt-5 border-t border-zinc-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                          Permanent Address
                        </h4>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={Copy}
                          onClick={copyResidentialToPermanent}
                        >
                          Same as Residential
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField
                          label="House / Block / Lot No."
                          value={draft.address.permanent_lot_no}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_lot_no: v },
                            })
                          }
                        />
                        <FormField
                          label="Street"
                          value={draft.address.permanent_street}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_street: v },
                            })
                          }
                        />
                        <FormField
                          label="Subdivision / Village"
                          value={draft.address.permanent_subdivision}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_subdivision: v },
                            })
                          }
                        />
                        <FormField
                          label="Barangay"
                          value={draft.address.permanent_barangay}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_barangay: v },
                            })
                          }
                        />
                        <FormField
                          label="City / Municipality"
                          value={draft.address.permanent_city}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_city: v },
                            })
                          }
                        />
                        <FormField
                          label="Province"
                          value={draft.address.permanent_province}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_province: v },
                            })
                          }
                        />
                        <FormField
                          label="Zip Code"
                          value={draft.address.permanent_zip_code}
                          onChange={(v) =>
                            setDraft({
                              ...draft,
                              address: { ...draft.address, permanent_zip_code: v },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {personalSubTab === 'bir' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <FormField
                        label="Date Entered BIR"
                        type="date"
                        value={draft.date_entered_bir}
                        onChange={(v) => setDraft({ ...draft, date_entered_bir: v })}
                      />
                      <FormField
                        label="Date Assigned in Work Unit"
                        type="date"
                        value={draft.date_assigned}
                        onChange={(v) => setDraft({ ...draft, date_assigned: v })}
                      />
                      <FormField
                        label="Date Last Promoted"
                        type="date"
                        value={draft.date_last_promoted}
                        onChange={(v) => setDraft({ ...draft, date_last_promoted: v })}
                      />
                      <FormField
                        label="Current Office Assignment"
                        type="select"
                        value={draft.office_id}
                        options={offices.map((o) => ({
                          value: o.id,
                          label: `${o.acronym} — ${o.name}`,
                        }))}
                        onChange={(v) => {
                          const found = offices.find((o) => o.id === Number(v));
                          if (found) {
                            setDraft({ ...draft, office_id: found.id, office_name: found.name });
                          }
                        }}
                      />
                      <FormField
                        label="BIR Email Address"
                        type="email"
                        value={draft.bir_email}
                        onChange={(v) => setDraft({ ...draft, bir_email: v })}
                      />
                      <FormField
                        label="Alternate Email Address"
                        type="email"
                        value={draft.alternate_email ?? ''}
                        onChange={(v) => setDraft({ ...draft, alternate_email: v })}
                      />
                      <FormField
                        label="Designation"
                        type="select"
                        value={draft.designation_id}
                        options={designations.map((d) => ({ value: d.id, label: d.title }))}
                        onChange={(v) => {
                          const found = designations.find((d) => d.id === Number(v));
                          if (found) {
                            setDraft({
                              ...draft,
                              designation_id: found.id,
                              designation_title: found.title,
                            });
                          }
                        }}
                      />
                      <FormField
                        label="Section"
                        type="select"
                        value={draft.section_id}
                        options={sections.map((s) => ({
                          value: s.id,
                          label: `${s.acronym ? `${s.acronym} — ` : ''}${s.name}`,
                        }))}
                        onChange={(v) => setDraft({ ...draft, section_id: Number(v) })}
                      />
                      <FormField
                        label="Work Schedule"
                        type="select"
                        value={draft.work_schedule_id ?? 1}
                        options={workSchedules.map((w) => ({ value: w.id, label: w.name }))}
                        onChange={(v) => setDraft({ ...draft, work_schedule_id: Number(v) })}
                      />
                    </div>

                    {/* POSITION SUBSECTION */}
                    <div className="pt-5 border-t border-zinc-200 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                          Plantilla Position & Item Number
                        </h4>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.is_from_this_region ?? true}
                            onChange={(e) =>
                              setDraft({ ...draft, is_from_this_region: e.target.checked })
                            }
                            className="h-4 w-4 rounded border-zinc-300 text-teal-600 focus:ring-teal-500"
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          From this Region? (RR7B East NCR)
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField
                          label="Position Title"
                          type="select"
                          value={selectedPositionTitle}
                          options={distinctPositionTitles.map((title) => ({
                            value: title,
                            label: title,
                          }))}
                          onChange={(title) => {
                            const firstMatch = positions.find((p) => p.title === title);
                            if (firstMatch) {
                              const authOffice = offices.find((o) => o.id === firstMatch.office_id);
                              setDraft({
                                ...draft,
                                position_id: firstMatch.id,
                                position_title: firstMatch.title,
                                item_number: firstMatch.item_number,
                                salary_grade: firstMatch.salary_grade,
                                office_authorized:
                                  firstMatch.office_authorized_name ?? authOffice?.name ?? '',
                              });
                            }
                          }}
                        />
                        <FormField
                          label="Item Number"
                          type="select"
                          value={draft.position_id}
                          options={matchingItemPositions.map((p) => ({
                            value: p.id,
                            label: `${p.item_number} (${p.salary_grade})`,
                          }))}
                          onChange={(posId) => {
                            const found = positions.find((p) => p.id === Number(posId));
                            if (found) {
                              const authOffice = offices.find((o) => o.id === found.office_id);
                              setDraft({
                                ...draft,
                                position_id: found.id,
                                position_title: found.title,
                                item_number: found.item_number,
                                salary_grade: found.salary_grade,
                                office_authorized:
                                  found.office_authorized_name ?? authOffice?.name ?? '',
                              });
                            }
                          }}
                        />
                        <FormField
                          label="Office Authorized"
                          editable={false}
                          value={
                            draft.office_authorized ||
                            offices.find(
                              (o) =>
                                o.id ===
                                positions.find((p) => p.id === draft.position_id)?.office_id,
                            )?.name ||
                            draft.office_name
                          }
                        />
                        <FormField
                          label="Position Remarks"
                          placeholder="Optional plantilla remarks"
                          value={draft.position_remarks ?? ''}
                          onChange={(v) => setDraft({ ...draft, position_remarks: v })}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. FAMILY BACKGROUND */}
            {activeSection === 'family' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Family Background</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Spouse details, parents&apos; names, emergency contact, and dependent children (`dgChildren`)
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    label="Spouse First Name"
                    value={draft.family.spouse_first_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, spouse_first_name: v },
                      })
                    }
                  />
                  <FormField
                    label="Spouse Middle Name"
                    value={draft.family.spouse_middle_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, spouse_middle_name: v },
                      })
                    }
                  />
                  <FormField
                    label="Spouse Surname"
                    value={draft.family.spouse_surname}
                    onChange={(v) =>
                      setDraft({ ...draft, family: { ...draft.family, spouse_surname: v } })
                    }
                  />
                  <FormField
                    label="Occupation"
                    value={draft.family.spouse_occupation}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, spouse_occupation: v },
                      })
                    }
                  />
                  <FormField
                    label="Employer / Business Name"
                    value={draft.family.spouse_employer}
                    onChange={(v) =>
                      setDraft({ ...draft, family: { ...draft.family, spouse_employer: v } })
                    }
                  />
                  <FormField
                    label="Business Address"
                    className="sm:col-span-2"
                    value={draft.family.spouse_business_address}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, spouse_business_address: v },
                      })
                    }
                  />
                  <FormField
                    label="Spouse Contact Number"
                    value={draft.family.spouse_contact_no}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, spouse_contact_no: v },
                      })
                    }
                  />
                </div>

                <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    label="Father's Surname"
                    value={draft.family.father_surname}
                    onChange={(v) =>
                      setDraft({ ...draft, family: { ...draft.family, father_surname: v } })
                    }
                  />
                  <FormField
                    label="Father's Middle Name"
                    value={draft.family.father_middle_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, father_middle_name: v },
                      })
                    }
                  />
                  <FormField
                    label="Father's First Name"
                    value={draft.family.father_first_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, father_first_name: v },
                      })
                    }
                  />
                </div>

                <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    label="Mother's Maiden Name"
                    value={draft.family.mother_maiden_surname}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, mother_maiden_surname: v },
                      })
                    }
                  />
                  <FormField
                    label="Mother's Surname"
                    value={draft.family.mother_surname}
                    onChange={(v) =>
                      setDraft({ ...draft, family: { ...draft.family, mother_surname: v } })
                    }
                  />
                  <FormField
                    label="Mother's First Name"
                    value={draft.family.mother_first_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, mother_first_name: v },
                      })
                    }
                  />
                  <FormField
                    label="Mother's Middle Name"
                    value={draft.family.mother_middle_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, mother_middle_name: v },
                      })
                    }
                  />
                </div>

                <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    label="Emergency Contact Name"
                    value={draft.family.emergency_contact_name}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, emergency_contact_name: v },
                      })
                    }
                  />
                  <FormField
                    label="Relationship"
                    value={draft.family.emergency_relationship}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, emergency_relationship: v },
                      })
                    }
                  />
                  <FormField
                    label="Emergency Contact No."
                    value={draft.family.emergency_contact_no}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        family: { ...draft.family, emergency_contact_no: v },
                      })
                    }
                  />
                </div>

                <EditableSubTable<EmployeeChildRow>
                  title="Children (`dgChildren`)"
                  rows={draft.children}
                  onAddRow={() =>
                    setDraft({
                      ...draft,
                      children: [...draft.children, { id: Date.now(), full_name: '', birth_date: '' }],
                    })
                  }
                  onDeleteRow={(idx) =>
                    setDraft({
                      ...draft,
                      children: draft.children.filter((_, i) => i !== idx),
                    })
                  }
                  columns={[
                    {
                      key: 'name',
                      header: 'Children Name (Write Full Name)',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.full_name}
                          placeholder="Full name of child"
                          onChange={(e) => {
                            const next = [...draft.children];
                            next[idx] = { ...row, full_name: e.target.value };
                            setDraft({ ...draft, children: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'dob',
                      header: 'Date of Birth',
                      minWidth: '160px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.birth_date}
                          onChange={(e) => {
                            const next = [...draft.children];
                            next[idx] = { ...row, birth_date: e.target.value };
                            setDraft({ ...draft, children: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {/* 3. EDUCATIONAL BACKGROUND & ELIGIBILITY */}
            {activeSection === 'education' && (
              <div className="space-y-6">
                <EditableSubTable<EmployeeEducationRow>
                  title="Education (`dgEducation`)"
                  subtitle="Elementary, Secondary, Vocational, College, and Graduate Studies"
                  rows={draft.educations}
                  onAddRow={() =>
                    setDraft({
                      ...draft,
                      educations: [
                        ...draft.educations,
                        {
                          id: Date.now(),
                          level_name: 'COLLEGE',
                          school_name: '',
                          education_course_id: educations[0]?.id ?? null,
                          degree_course: educations[0]?.name ?? '',
                          period_from: '',
                          period_to: '',
                          units_earned: 'GRADUATED',
                          year_graduated: '',
                          honors_received: '',
                        },
                      ],
                    })
                  }
                  onDeleteRow={(idx) =>
                    setDraft({
                      ...draft,
                      educations: draft.educations.filter((_, i) => i !== idx),
                    })
                  }
                  columns={[
                    {
                      key: 'level',
                      header: 'Education Level',
                      minWidth: '150px',
                      render: (row, idx) => (
                        <select
                          value={row.level_name}
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, level_name: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        >
                          {EDUCATION_LEVEL_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ),
                    },
                    {
                      key: 'school',
                      header: 'Name of School',
                      minWidth: '190px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.school_name}
                          placeholder="School / University"
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, school_name: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'course',
                      header: 'Basic Education / Degree / Course',
                      minWidth: '210px',
                      render: (row, idx) => (
                        <select
                          value={row.education_course_id ?? ''}
                          onChange={(e) => {
                            const courseId = e.target.value ? Number(e.target.value) : null;
                            const courseObj = educations.find((c) => c.id === courseId);
                            const next = [...draft.educations];
                            next[idx] = {
                              ...row,
                              education_course_id: courseId,
                              degree_course: courseObj?.name ?? row.degree_course,
                            };
                            setDraft({
                              ...draft,
                              educations: next,
                              education_summary: courseObj?.name ?? draft.education_summary,
                            });
                          }}
                          className={cellInputClass}
                        >
                          <option value="">-- Select Course --</option>
                          {educations.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ),
                    },
                    {
                      key: 'from',
                      header: 'From',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.period_from}
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, period_from: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'to',
                      header: 'To',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.period_to}
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, period_to: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'units',
                      header: 'Units Earned',
                      minWidth: '110px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.units_earned}
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, units_earned: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'year',
                      header: 'Year Graduated',
                      minWidth: '100px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.year_graduated}
                          placeholder="YYYY"
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, year_graduated: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'honors',
                      header: 'Honors Received',
                      minWidth: '130px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.honors_received}
                          onChange={(e) => {
                            const next = [...draft.educations];
                            next[idx] = { ...row, honors_received: e.target.value };
                            setDraft({ ...draft, educations: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                  ]}
                />

                <EditableSubTable<EmployeeEligibilityRow>
                  title="Civil Service / PRC Eligibility (`dgEducationOthers`)"
                  rows={draft.eligibilities}
                  onAddRow={() =>
                    setDraft({
                      ...draft,
                      eligibilities: [
                        ...draft.eligibilities,
                        {
                          id: Date.now(),
                          level: '2nd Level',
                          eligibility_type_id: eligibilities[0]?.id ?? null,
                          eligibility_name: eligibilities[0]?.name ?? '',
                          rating: '',
                          exam_date: '',
                          exam_place: '',
                          license_number: '',
                          valid_until: '',
                        },
                      ],
                    })
                  }
                  onDeleteRow={(idx) =>
                    setDraft({
                      ...draft,
                      eligibilities: draft.eligibilities.filter((_, i) => i !== idx),
                    })
                  }
                  columns={[
                    {
                      key: 'level',
                      header: 'Level',
                      minWidth: '120px',
                      render: (row, idx) => (
                        <select
                          value={row.level}
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, level: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        >
                          {ELIGIBILITY_LEVEL_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ),
                    },
                    {
                      key: 'type',
                      header: 'Eligibility Type',
                      minWidth: '210px',
                      render: (row, idx) => (
                        <select
                          value={row.eligibility_type_id ?? ''}
                          onChange={(e) => {
                            const elId = e.target.value ? Number(e.target.value) : null;
                            const elObj = eligibilities.find((el) => el.id === elId);
                            const next = [...draft.eligibilities];
                            next[idx] = {
                              ...row,
                              eligibility_type_id: elId,
                              eligibility_name: elObj?.name ?? '',
                            };
                            setDraft({
                              ...draft,
                              eligibilities: next,
                              eligibility_summary: elObj?.name ?? draft.eligibility_summary,
                            });
                          }}
                          className={cellInputClass}
                        >
                          <option value="">-- Select Eligibility --</option>
                          {eligibilities.map((el) => (
                            <option key={el.id} value={el.id}>
                              {el.name}
                            </option>
                          ))}
                        </select>
                      ),
                    },
                    {
                      key: 'rating',
                      header: 'Rating',
                      minWidth: '95px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.rating}
                          placeholder="85.00"
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, rating: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'exam_date',
                      header: 'Date of Examination',
                      minWidth: '135px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.exam_date}
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, exam_date: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'place',
                      header: 'Place of Examination',
                      minWidth: '150px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.exam_place}
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, exam_place: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'lic',
                      header: 'License Number',
                      minWidth: '130px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.license_number}
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, license_number: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'val',
                      header: 'Date of Validity',
                      minWidth: '120px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.valid_until}
                          placeholder="PERPETUAL / YYYY-MM-DD"
                          onChange={(e) => {
                            const next = [...draft.eligibilities];
                            next[idx] = { ...row, valid_until: e.target.value };
                            setDraft({ ...draft, eligibilities: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {/* 4. ASSIGNMENT HISTORY */}
            {activeSection === 'assignment' && (
              <EditableSubTable<EmployeeAssignmentRow>
                title="Assignment History (`dgEmploymentHistory`)"
                subtitle="Service record, RTAO/RSO assignments, status & nature of appointment"
                rows={draft.assignments}
                onAddRow={() =>
                  setDraft({
                    ...draft,
                    assignments: [
                      ...draft.assignments,
                      {
                        id: Date.now(),
                        date_from: '',
                        date_to: '',
                        position_title: draft.position_title,
                        department_name: 'BIR RR7B EAST NCR',
                        place_assigned: draft.office_name,
                        monthly_salary: '',
                        salary_grade: draft.salary_grade,
                        appointment_status: 'PERMANENT',
                        is_govt_service: true,
                        item_authorized: draft.item_number,
                        rtao_rso_no: '',
                        appointment_nature: 'ORIGINAL',
                        remarks: '',
                      },
                    ],
                  })
                }
                onDeleteRow={(idx) =>
                  setDraft({
                    ...draft,
                    assignments: draft.assignments.filter((_, i) => i !== idx),
                  })
                }
                columns={[
                  {
                    key: 'from',
                    header: 'From',
                    minWidth: '125px',
                    render: (row, idx) => (
                      <input
                        type="date"
                        value={row.date_from}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, date_from: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'to',
                    header: 'To',
                    minWidth: '125px',
                    render: (row, idx) => (
                      <input
                        type="date"
                        value={row.date_to}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, date_to: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'pos',
                    header: 'Position',
                    minWidth: '170px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.position_title}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, position_title: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'dept',
                    header: 'Agency',
                    minWidth: '150px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.department_name}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, department_name: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'place',
                    header: 'Place of Assignment',
                    minWidth: '170px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.place_assigned}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, place_assigned: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'sal',
                    header: 'Monthly Salary',
                    minWidth: '115px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.monthly_salary}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, monthly_salary: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'sg',
                    header: 'Salary Grade',
                    minWidth: '95px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.salary_grade}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, salary_grade: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'status',
                    header: 'Status of Appointment',
                    minWidth: '175px',
                    render: (row, idx) => (
                      <select
                        value={row.appointment_status}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, appointment_status: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      >
                        {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ),
                  },
                  {
                    key: 'govt',
                    header: 'Govt Service',
                    minWidth: '95px',
                    render: (row, idx) => (
                      <select
                        value={row.is_govt_service ? 'Y' : 'N'}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, is_govt_service: e.target.value === 'Y' };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      >
                        <option value="Y">YES</option>
                        <option value="N">NO</option>
                      </select>
                    ),
                  },
                  {
                    key: 'item',
                    header: 'Item Authorized',
                    minWidth: '155px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.item_authorized}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, item_authorized: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'rtao',
                    header: 'RTAO / RSO / Date Issued',
                    minWidth: '160px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.rtao_rso_no}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, rtao_rso_no: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                  {
                    key: 'nature',
                    header: 'Nature of Appointment',
                    minWidth: '200px',
                    render: (row, idx) => (
                      <select
                        value={row.appointment_nature}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, appointment_nature: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      >
                        {APPOINTMENT_NATURE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ),
                  },
                  {
                    key: 'rem',
                    header: 'Remarks',
                    minWidth: '150px',
                    render: (row, idx) => (
                      <input
                        type="text"
                        value={row.remarks}
                        onChange={(e) => {
                          const next = [...draft.assignments];
                          next[idx] = { ...row, remarks: e.target.value };
                          setDraft({ ...draft, assignments: next });
                        }}
                        className={cellInputClass}
                      />
                    ),
                  },
                ]}
              />
            )}

            {/* 5. VOLUNTARY WORK & LEARNING AND DEVELOPMENT */}
            {activeSection === 'voluntary-learning' && (
              <div className="space-y-6">
                <EditableSubTable<EmployeeVoluntaryWorkRow>
                  title="Voluntary Work / Involvement in Civic & Voluntary Organizations (`dgVoluntaryWork`)"
                  rows={draft.voluntary_works}
                  onAddRow={() =>
                    setDraft({
                      ...draft,
                      voluntary_works: [
                        ...draft.voluntary_works,
                        {
                          id: Date.now(),
                          organization_name: '',
                          date_from: '',
                          date_to: '',
                          number_of_hours: '',
                          nature_of_work: '',
                        },
                      ],
                    })
                  }
                  onDeleteRow={(idx) =>
                    setDraft({
                      ...draft,
                      voluntary_works: draft.voluntary_works.filter((_, i) => i !== idx),
                    })
                  }
                  columns={[
                    {
                      key: 'org',
                      header: 'Name & Address of Organization',
                      minWidth: '220px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.organization_name}
                          placeholder="Organization name & address"
                          onChange={(e) => {
                            const next = [...draft.voluntary_works];
                            next[idx] = { ...row, organization_name: e.target.value };
                            setDraft({ ...draft, voluntary_works: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'from',
                      header: 'From',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.date_from}
                          onChange={(e) => {
                            const next = [...draft.voluntary_works];
                            next[idx] = { ...row, date_from: e.target.value };
                            setDraft({ ...draft, voluntary_works: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'to',
                      header: 'To',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.date_to}
                          onChange={(e) => {
                            const next = [...draft.voluntary_works];
                            next[idx] = { ...row, date_to: e.target.value };
                            setDraft({ ...draft, voluntary_works: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'hrs',
                      header: 'Number of Hours',
                      minWidth: '110px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.number_of_hours}
                          onChange={(e) => {
                            const next = [...draft.voluntary_works];
                            next[idx] = { ...row, number_of_hours: e.target.value };
                            setDraft({ ...draft, voluntary_works: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'nature',
                      header: 'Position / Nature of Work',
                      minWidth: '180px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.nature_of_work}
                          onChange={(e) => {
                            const next = [...draft.voluntary_works];
                            next[idx] = { ...row, nature_of_work: e.target.value };
                            setDraft({ ...draft, voluntary_works: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                  ]}
                />

                <EditableSubTable<EmployeeTrainingRow>
                  title="Learning and Development Interventions (`dgLearning`)"
                  rows={draft.trainings}
                  onAddRow={() =>
                    setDraft({
                      ...draft,
                      trainings: [
                        ...draft.trainings,
                        {
                          id: Date.now(),
                          training_title_id: trainingTitles[0]?.id ?? null,
                          title: trainingTitles[0]?.title ?? '',
                          date_from: '',
                          date_to: '',
                          number_of_hours: '8',
                          ld_type: 'Technical',
                          sponsored_by: 'BIR RR7B',
                        },
                      ],
                    })
                  }
                  onDeleteRow={(idx) =>
                    setDraft({
                      ...draft,
                      trainings: draft.trainings.filter((_, i) => i !== idx),
                    })
                  }
                  columns={[
                    {
                      key: 'title',
                      header: 'Learning / Training Program',
                      minWidth: '240px',
                      render: (row, idx) => (
                        <div className="space-y-1">
                          <select
                            value={row.training_title_id ?? ''}
                            onChange={(e) => {
                              const tid = e.target.value ? Number(e.target.value) : null;
                              const found = trainingTitles.find((t) => t.id === tid);
                              const next = [...draft.trainings];
                              next[idx] = {
                                ...row,
                                training_title_id: tid,
                                title: found?.title ?? row.title,
                              };
                              setDraft({ ...draft, trainings: next });
                            }}
                            className={cellInputClass}
                          >
                            <option value="">-- Custom / External Title --</option>
                            {trainingTitles.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.title}
                              </option>
                            ))}
                          </select>
                          {!row.training_title_id && (
                            <input
                              type="text"
                              placeholder="Enter custom seminar / training title"
                              value={row.title}
                              onChange={(e) => {
                                const next = [...draft.trainings];
                                next[idx] = { ...row, title: e.target.value };
                                setDraft({ ...draft, trainings: next });
                              }}
                              className={cellInputClass}
                            />
                          )}
                        </div>
                      ),
                    },
                    {
                      key: 'from',
                      header: 'From',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.date_from}
                          onChange={(e) => {
                            const next = [...draft.trainings];
                            next[idx] = { ...row, date_from: e.target.value };
                            setDraft({ ...draft, trainings: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'to',
                      header: 'To',
                      minWidth: '125px',
                      render: (row, idx) => (
                        <input
                          type="date"
                          value={row.date_to}
                          onChange={(e) => {
                            const next = [...draft.trainings];
                            next[idx] = { ...row, date_to: e.target.value };
                            setDraft({ ...draft, trainings: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'hrs',
                      header: 'Hours',
                      minWidth: '85px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.number_of_hours}
                          onChange={(e) => {
                            const next = [...draft.trainings];
                            next[idx] = { ...row, number_of_hours: e.target.value };
                            setDraft({ ...draft, trainings: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                    {
                      key: 'type',
                      header: 'Type of L&D',
                      minWidth: '130px',
                      render: (row, idx) => (
                        <select
                          value={row.ld_type}
                          onChange={(e) => {
                            const next = [...draft.trainings];
                            next[idx] = { ...row, ld_type: e.target.value };
                            setDraft({ ...draft, trainings: next });
                          }}
                          className={cellInputClass}
                        >
                          <option value="Technical">Technical</option>
                          <option value="Managerial">Managerial</option>
                          <option value="Supervisory">Supervisory</option>
                          <option value="Foundation">Foundation</option>
                        </select>
                      ),
                    },
                    {
                      key: 'sponsor',
                      header: 'Sponsored / Conducted By',
                      minWidth: '170px',
                      render: (row, idx) => (
                        <input
                          type="text"
                          value={row.sponsored_by}
                          onChange={(e) => {
                            const next = [...draft.trainings];
                            next[idx] = { ...row, sponsored_by: e.target.value };
                            setDraft({ ...draft, trainings: next });
                          }}
                          className={cellInputClass}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {/* 6-12. SECONDARY SECTIONS */}
            {activeSection !== 'personal' &&
              activeSection !== 'family' &&
              activeSection !== 'education' &&
              activeSection !== 'assignment' &&
              activeSection !== 'voluntary-learning' && (
                <PersonnelSecondaryTabs
                  activeTab={activeSection}
                  draft={draft}
                  setDraft={setDraft}
                />
              )}
          </div>
        </div>
      </div>
      );
};
