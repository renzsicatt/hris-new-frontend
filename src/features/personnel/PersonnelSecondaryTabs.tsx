import React, { useState } from 'react';
import { CheckSquare, Eye, FileUp, Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  EmployeeCaseRow,
  EmployeeDocumentRow,
  EmployeeExperienceRow,
  EmployeePerformanceRatingRow,
  EmployeeProfileDetail,
  EmployeeVaccineRow,
  SimpleDescriptionRow,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { EditableSubTable, cellInputClass } from './EditableSubTable';
import {
  APPOINTMENT_STATUS_OPTIONS,
  GAD_DISTANCE_OPTIONS,
  GAD_FINANCIAL_OPTIONS,
  GAD_GENDER_OPTIONS,
  GAD_INCOME_CLASS_OPTIONS,
  GAD_LIVING_OPTIONS,
  GAD_PRONOUN_OPTIONS,
  GAD_SALARY_BRACKET_OPTIONS,
  GAD_TRANSPORT_OPTIONS,
  GAD_TRAVEL_TIME_OPTIONS,
  GAD_YEARS_IN_BIR_OPTIONS,
  computeAdjectivalRating,
} from './personnelHelpers';
import { UploadDocumentModal } from './UploadDocumentModal';

export type SecondaryTabKey =
  | 'gad'
  | 'health'
  | 'other'
  | 'performance'
  | 'violations'
  | 'experience'
  | 'documents';

interface PersonnelSecondaryTabsProps {
  activeTab: SecondaryTabKey;
  draft: EmployeeProfileDetail;
  setDraft: React.Dispatch<React.SetStateAction<EmployeeProfileDetail>>;
}

export const PersonnelSecondaryTabs: React.FC<PersonnelSecondaryTabsProps> = ({
  activeTab,
  draft,
  setDraft,
}) => {
  const [docModal, setDocModal] = useState<{
    open: boolean;
    mode: 'add' | 'edit' | 'view';
    index: number | null;
    doc: EmployeeDocumentRow | null;
  }>({ open: false, mode: 'add', index: null, doc: null });

  const updateSimpleList = (
    field:
      | 'allergies'
      | 'medical_history'
      | 'medical_prescriptions'
      | 'hobbies'
      | 'recognitions'
      | 'memberships',
    rows: SimpleDescriptionRow[],
  ) => {
    setDraft((prev) => ({ ...prev, [field]: rows }));
  };

  const updateCaseList = (
    field:
      | 'pending_cases'
      | 'admin_cases'
      | 'criminal_cases'
      | 'preventive_cases'
      | 'with_decision_cases',
    rows: EmployeeCaseRow[],
  ) => {
    setDraft((prev) => ({ ...prev, [field]: rows }));
  };

  // 6. GENDER AND DEVELOPMENT (GAD)
  if (activeTab === 'gad') {
    const g = draft.gad;
    const setGad = (patch: Partial<EmployeeProfileDetail['gad']>) =>
      setDraft((prev) => ({ ...prev, gad: { ...prev.gad, ...patch } }));

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Gender and Development (GAD) Profile</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Demographic, mobility, household structure, income classification, and sector membership
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormField
            label="Sex"
            type="select"
            value={g.gad_sex}
            options={[
              { value: 'M', label: 'M — Male' },
              { value: 'F', label: 'F — Female' },
            ]}
            onChange={(v) => setGad({ gad_sex: v })}
          />
          <FormField
            label="Gender Identity"
            type="select"
            value={g.gender_identity}
            options={GAD_GENDER_OPTIONS}
            onChange={(v) => setGad({ gender_identity: v })}
          />
          {g.gender_identity === 'OTHERS' && (
            <FormField
              label="Specify Gender"
              value={g.specify_gender}
              onChange={(v) => setGad({ specify_gender: v })}
            />
          )}
          <FormField
            label="Pronouns"
            type="select"
            value={g.pronouns}
            options={GAD_PRONOUN_OPTIONS}
            onChange={(v) => setGad({ pronouns: v })}
          />
          {g.pronouns === 'OTHERS' && (
            <FormField
              label="Specify Pronouns"
              value={g.specify_pronouns}
              onChange={(v) => setGad({ specify_pronouns: v })}
            />
          )}
          <FormField
            label="Years in BIR"
            type="select"
            value={g.years_in_bir}
            options={GAD_YEARS_IN_BIR_OPTIONS}
            onChange={(v) => setGad({ years_in_bir: v })}
          />
          <FormField
            label="Member of LGBTQ+?"
            type="select"
            value={g.member_of_lgbt}
            options={[
              { value: 'N', label: 'N — No' },
              { value: 'Y', label: 'Y — Yes' },
            ]}
            onChange={(v) => setGad({ member_of_lgbt: v })}
          />
          {g.member_of_lgbt === 'Y' && (
            <FormField
              label="Specify Member of LGBT"
              value={g.specify_member_of_lgbt}
              onChange={(v) => setGad({ specify_member_of_lgbt: v })}
            />
          )}
          <FormField
            label="Living Structure"
            type="select"
            value={g.living_structure}
            options={GAD_LIVING_OPTIONS}
            onChange={(v) => setGad({ living_structure: v })}
          />
          <FormField
            label="Distance From Work"
            type="select"
            value={g.distance_from_work}
            options={GAD_DISTANCE_OPTIONS}
            onChange={(v) => setGad({ distance_from_work: v })}
          />
          <FormField
            label="Means of Transportation"
            type="select"
            value={g.transportation_mode}
            options={GAD_TRANSPORT_OPTIONS}
            onChange={(v) => setGad({ transportation_mode: v })}
          />
          <FormField
            label="Specify Transportation"
            placeholder="e.g. MRT-3, UV Express, Motorcycle"
            value={g.specify_transportation}
            onChange={(v) => setGad({ specify_transportation: v })}
          />
          <FormField
            label="Estimated Travel Time"
            type="select"
            value={g.estimated_travel_time}
            options={GAD_TRAVEL_TIME_OPTIONS}
            onChange={(v) => setGad({ estimated_travel_time: v })}
          />
          <FormField
            label="Area of Residence"
            placeholder="City / Municipality"
            value={g.area_of_residence}
            onChange={(v) => setGad({ area_of_residence: v })}
          />
          <FormField
            label="Financial Responsibility"
            type="select"
            value={g.financial_responsibility}
            options={GAD_FINANCIAL_OPTIONS}
            onChange={(v) => setGad({ financial_responsibility: v })}
          />
          <FormField
            label="Monthly Salary Bracket"
            type="select"
            value={g.monthly_salary_bracket}
            options={GAD_SALARY_BRACKET_OPTIONS}
            onChange={(v) => setGad({ monthly_salary_bracket: v })}
          />
          <FormField
            label="Other Source of Income"
            placeholder="Optional secondary source"
            value={g.other_source_income}
            onChange={(v) => setGad({ other_source_income: v })}
          />
          <FormField
            label="Income Classification"
            type="select"
            value={g.income_classification}
            options={GAD_INCOME_CLASS_OPTIONS}
            onChange={(v) => setGad({ income_classification: v })}
          />
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
          <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              Group Sector Checklist (`tbl_Employee_GroupSector`)
            </h4>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 w-16">Select</th>
                <th className="px-4 py-2.5">Group Sector</th>
                <th className="px-4 py-2.5">ID / Reference Number</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {g.group_sectors.map((sec, idx) => (
                <tr key={sec.sector} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={sec.is_checked}
                      onChange={(e) => {
                        const next = [...g.group_sectors];
                        next[idx] = { ...sec, is_checked: e.target.checked };
                        setGad({ group_sectors: next });
                      }}
                      className="h-4 w-4 rounded border-zinc-300 text-teal-600 focus:ring-teal-500"
                    />
                  </td>
                  <td className="px-4 py-2 font-semibold text-zinc-800">{sec.sector}</td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      placeholder="Sector ID No. (if applicable)"
                      value={sec.sector_id_no}
                      onChange={(e) => {
                        const next = [...g.group_sectors];
                        next[idx] = { ...sec, sector_id_no: e.target.value };
                        setGad({ group_sectors: next });
                      }}
                      className={cellInputClass}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 7. HEALTH INFORMATION
  if (activeTab === 'health') {
    const renderSimpleHealthTable = (
      title: string,
      field: 'allergies' | 'medical_history' | 'medical_prescriptions',
      headerLabel: string,
    ) => (
      <EditableSubTable<SimpleDescriptionRow>
        title={title}
        rows={draft[field]}
        onAddRow={() => updateSimpleList(field, [...draft[field], { id: Date.now(), description: '' }])}
        onDeleteRow={(idx) =>
          updateSimpleList(
            field,
            draft[field].filter((_, i) => i !== idx),
          )
        }
        columns={[
          {
            key: 'desc',
            header: headerLabel,
            render: (row, idx) => (
              <input
                type="text"
                value={row.description}
                placeholder={`Enter ${headerLabel.toLowerCase()}...`}
                onChange={(e) => {
                  const next = [...draft[field]];
                  next[idx] = { ...row, description: e.target.value };
                  updateSimpleList(field, next);
                }}
                className={cellInputClass}
              />
            ),
          },
        ]}
      />
    );

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Health Information</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Comorbidity status, allergies, immunization / vaccine records, medical history, and prescriptions
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormField
            label="Comorbidity"
            type="select"
            value={draft.comorbidity ?? 'NO'}
            options={[
              { value: 'NO', label: 'NO' },
              { value: 'YES', label: 'YES' },
              { value: 'OTHERS', label: 'OTHERS (Specify)' },
            ]}
            onChange={(v) => setDraft({ ...draft, comorbidity: v })}
          />
          {(draft.comorbidity === 'YES' || draft.comorbidity === 'OTHERS') && (
            <FormField
              label="Specify Comorbidity"
              placeholder="Specify diagnosed comorbidity..."
              value={draft.specify_comorbidity ?? ''}
              onChange={(v) => setDraft({ ...draft, specify_comorbidity: v })}
            />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {renderSimpleHealthTable('Allergies', 'allergies', 'Allergies')}

          <EditableSubTable<EmployeeVaccineRow>
            title="Vaccine"
            rows={draft.vaccines}
            onAddRow={() =>
              setDraft({
                ...draft,
                vaccines: [...draft.vaccines, { id: Date.now(), description: '', recorded_date: '' }],
              })
            }
            onDeleteRow={(idx) =>
              setDraft({
                ...draft,
                vaccines: draft.vaccines.filter((_, i) => i !== idx),
              })
            }
            columns={[
              {
                key: 'type',
                header: 'Type of Vaccine',
                render: (row, idx) => (
                  <input
                    type="text"
                    placeholder="e.g. PFIZER, ASTRAZENECA, FLU"
                    value={row.description}
                    onChange={(e) => {
                      const next = [...draft.vaccines];
                      next[idx] = { ...row, description: e.target.value };
                      setDraft({ ...draft, vaccines: next });
                    }}
                    className={cellInputClass}
                  />
                ),
              },
              {
                key: 'date',
                header: 'Date of Vaccine',
                render: (row, idx) => (
                  <input
                    type="date"
                    value={row.recorded_date}
                    onChange={(e) => {
                      const next = [...draft.vaccines];
                      next[idx] = { ...row, recorded_date: e.target.value };
                      setDraft({ ...draft, vaccines: next });
                    }}
                    className={cellInputClass}
                  />
                ),
              },
            ]}
          />

          {renderSimpleHealthTable('Medical History', 'medical_history', 'Medical Condition')}
          {renderSimpleHealthTable(
            'Medical Prescription',
            'medical_prescriptions',
            'Medical Prescription',
          )}
        </div>
      </div>
    );
  }

  // 8. OTHER INFORMATION (Hobbies, Recognition, Membership)
  if (activeTab === 'other') {
    const renderOtherTable = (
      title: string,
      field: 'hobbies' | 'recognitions' | 'memberships',
      colHeader: string,
    ) => (
      <EditableSubTable<SimpleDescriptionRow>
        title={title}
        rows={draft[field]}
        onAddRow={() => updateSimpleList(field, [...draft[field], { id: Date.now(), description: '' }])}
        onDeleteRow={(idx) =>
          updateSimpleList(
            field,
            draft[field].filter((_, i) => i !== idx),
          )
        }
        columns={[
          {
            key: 'desc',
            header: colHeader,
            render: (row, idx) => (
              <input
                type="text"
                value={row.description}
                placeholder={`Enter ${colHeader.toLowerCase()}...`}
                onChange={(e) => {
                  const next = [...draft[field]];
                  next[idx] = { ...row, description: e.target.value };
                  updateSimpleList(field, next);
                }}
                className={cellInputClass}
              />
            ),
          },
        ]}
      />
    );

    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Other Information (PDS Section VIII)</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Special skills and hobbies, non-academic distinctions / recognition, and membership in associations
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {renderOtherTable('Skills and Hobbies', 'hobbies', 'Hobbies / Skills')}
          {renderOtherTable('Recognition', 'recognitions', 'Recognition')}
          {renderOtherTable(
            'Membership in Association / Org',
            'memberships',
            'Membership',
          )}
        </div>
      </div>
    );
  }

  // 9. PERFORMANCE RATING
  if (activeTab === 'performance') {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Performance Rating History</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Auto-computes Adjectival Rating from Numerical Rating (`0 = DID NOT SUBMIT`, `≤2.99 = US`, `3.00–3.99 = S`, `4.00–4.99 = VS`, `≥5.00 = O`)
          </p>
        </div>

        <EditableSubTable<EmployeePerformanceRatingRow>
          title="Performance Ratings (`dgPerformance`)"
          rows={draft.performance_ratings}
          onAddRow={() =>
            setDraft({
              ...draft,
              performance_ratings: [
                ...draft.performance_ratings,
                {
                  id: Date.now(),
                  year: String(new Date().getFullYear()),
                  period: '1st Semester',
                  numerical_rating: 4.5,
                  adjectival_rating: 'VS',
                  remarks: '',
                },
              ],
            })
          }
          onDeleteRow={(idx) =>
            setDraft({
              ...draft,
              performance_ratings: draft.performance_ratings.filter((_, i) => i !== idx),
            })
          }
          columns={[
            {
              key: 'year',
              header: 'Year',
              minWidth: '100px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.year}
                  onChange={(e) => {
                    const next = [...draft.performance_ratings];
                    next[idx] = { ...row, year: e.target.value };
                    setDraft({ ...draft, performance_ratings: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'period',
              header: 'Rating Period',
              minWidth: '150px',
              render: (row, idx) => (
                <select
                  value={row.period}
                  onChange={(e) => {
                    const next = [...draft.performance_ratings];
                    next[idx] = { ...row, period: e.target.value };
                    setDraft({ ...draft, performance_ratings: next });
                  }}
                  className={cellInputClass}
                >
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="Annual">Annual</option>
                </select>
              ),
            },
            {
              key: 'num',
              header: 'Numerical Rating',
              minWidth: '140px',
              render: (row, idx) => (
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="5"
                  value={row.numerical_rating}
                  onChange={(e) => {
                    const num = parseFloat(e.target.value || '0');
                    const next = [...draft.performance_ratings];
                    next[idx] = {
                      ...row,
                      numerical_rating: Number.isNaN(num) ? 0 : num,
                      adjectival_rating: computeAdjectivalRating(Number.isNaN(num) ? 0 : num),
                    };
                    setDraft({ ...draft, performance_ratings: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'adj',
              header: 'Adjectival Rating',
              minWidth: '140px',
              render: (row) => (
                <Badge
                  variant={
                    row.adjectival_rating === 'O' || row.adjectival_rating === 'VS'
                      ? 'emerald'
                      : row.adjectival_rating === 'S'
                        ? 'sky'
                        : 'amber'
                  }
                >
                  {row.adjectival_rating || computeAdjectivalRating(row.numerical_rating)}
                </Badge>
              ),
            },
            {
              key: 'remarks',
              header: 'Remarks',
              minWidth: '220px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.remarks}
                  placeholder="Optional evaluation remarks"
                  onChange={(e) => {
                    const next = [...draft.performance_ratings];
                    next[idx] = { ...row, remarks: e.target.value };
                    setDraft({ ...draft, performance_ratings: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
          ]}
        />
      </div>
    );
  }

  // 10. VIOLATION OFFENSES (5 Case Tables)
  if (activeTab === 'violations') {
    const renderCaseTable = (
      title: string,
      field:
        | 'pending_cases'
        | 'admin_cases'
        | 'criminal_cases'
        | 'preventive_cases'
        | 'with_decision_cases',
      includeStatus = true,
    ) => (
      <EditableSubTable<EmployeeCaseRow>
        title={title}
        rows={draft[field]}
        onAddRow={() =>
          updateCaseList(field, [
            ...draft[field],
            { id: Date.now(), date_from: '', date_to: '', description: '', status: '' },
          ])
        }
        onDeleteRow={(idx) =>
          updateCaseList(
            field,
            draft[field].filter((_, i) => i !== idx),
          )
        }
        columns={[
          {
            key: 'from',
            header: 'From',
            minWidth: '130px',
            render: (row, idx) => (
              <input
                type="date"
                value={row.date_from}
                onChange={(e) => {
                  const next = [...draft[field]];
                  next[idx] = { ...row, date_from: e.target.value };
                  updateCaseList(field, next);
                }}
                className={cellInputClass}
              />
            ),
          },
          {
            key: 'to',
            header: 'To',
            minWidth: '130px',
            render: (row, idx) => (
              <input
                type="date"
                value={row.date_to}
                onChange={(e) => {
                  const next = [...draft[field]];
                  next[idx] = { ...row, date_to: e.target.value };
                  updateCaseList(field, next);
                }}
                className={cellInputClass}
              />
            ),
          },
          {
            key: 'desc',
            header: 'Description',
            minWidth: '180px',
            render: (row, idx) => (
              <input
                type="text"
                value={row.description}
                placeholder="Case docket / offense description"
                onChange={(e) => {
                  const next = [...draft[field]];
                  next[idx] = { ...row, description: e.target.value };
                  updateCaseList(field, next);
                }}
                className={cellInputClass}
              />
            ),
          },
          ...(includeStatus
            ? [
                {
                  key: 'status',
                  header: 'Status',
                  minWidth: '130px',
                  render: (row: EmployeeCaseRow, idx: number) => (
                    <input
                      type="text"
                      value={row.status}
                      placeholder="Status"
                      onChange={(e) => {
                        const next = [...draft[field]];
                        next[idx] = { ...row, status: e.target.value };
                        updateCaseList(field, next);
                      }}
                      className={cellInputClass}
                    />
                  ),
                },
              ]
            : []),
        ]}
      />
    );

    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Violation & Offenses Records</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Pending, Administrative, Criminal, Preventive Suspension, and With Decision dockets
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {renderCaseTable('Pending Cases', 'pending_cases', true)}
          {renderCaseTable('Admin Cases', 'admin_cases', true)}
          {renderCaseTable('Criminal Cases', 'criminal_cases', true)}
          {renderCaseTable('Under Preventive Suspension', 'preventive_cases', true)}
          <div className="xl:col-span-2">
            {renderCaseTable('With Decision', 'with_decision_cases', false)}
          </div>
        </div>
      </div>
    );
  }

  // 11. EXPERIENCE (External / Prior Work Experience)
  if (activeTab === 'experience') {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Work Experience (PDS Sheet C2)</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Prior private and public sector work experience (`dgExperience`)
          </p>
        </div>

        <EditableSubTable<EmployeeExperienceRow>
          title="Work Experience"
          rows={draft.experiences}
          onAddRow={() =>
            setDraft({
              ...draft,
              experiences: [
                ...draft.experiences,
                {
                  id: Date.now(),
                  date_from: '',
                  date_to: '',
                  position_title: '',
                  company_name: '',
                  monthly_salary: '',
                  salary_grade: 'N/A',
                  appointment_status: 'PERMANENT',
                  govt_service: 'Y',
                },
              ],
            })
          }
          onDeleteRow={(idx) =>
            setDraft({
              ...draft,
              experiences: draft.experiences.filter((_, i) => i !== idx),
            })
          }
          columns={[
            {
              key: 'from',
              header: 'From',
              minWidth: '130px',
              render: (row, idx) => (
                <input
                  type="date"
                  value={row.date_from}
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, date_from: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'to',
              header: 'To',
              minWidth: '130px',
              render: (row, idx) => (
                <input
                  type="date"
                  value={row.date_to}
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, date_to: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'exp',
              header: 'Position / Experience',
              minWidth: '180px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.position_title}
                  placeholder="Position title"
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, position_title: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'company',
              header: 'Company / Agency',
              minWidth: '180px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.company_name}
                  placeholder="Company / Department"
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, company_name: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'salary',
              header: 'Salary',
              minWidth: '110px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.monthly_salary}
                  placeholder="Monthly salary"
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, monthly_salary: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'sg',
              header: 'Salary Grade',
              minWidth: '100px',
              render: (row, idx) => (
                <input
                  type="text"
                  value={row.salary_grade}
                  placeholder="SG-11 / N/A"
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, salary_grade: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                />
              ),
            },
            {
              key: 'status',
              header: 'Status Appointment',
              minWidth: '150px',
              render: (row, idx) => (
                <select
                  value={row.appointment_status}
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, appointment_status: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                >
                  {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                  <option value="REGULAR">REGULAR</option>
                </select>
              ),
            },
            {
              key: 'govt',
              header: 'Govt Service',
              minWidth: '100px',
              render: (row, idx) => (
                <select
                  value={row.govt_service}
                  onChange={(e) => {
                    const next = [...draft.experiences];
                    next[idx] = { ...row, govt_service: e.target.value };
                    setDraft({ ...draft, experiences: next });
                  }}
                  className={cellInputClass}
                >
                  <option value="Y">Y</option>
                  <option value="N">N</option>
                </select>
              ),
            },
          ]}
        />
      </div>
    );
  }

  // 12. UPLOADED DOCUMENTS & QUALIFIED POSITIONS
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-50 border-b border-zinc-200">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              Uploaded 201 Documents (`dgDocument`)
            </h4>
            <p className="text-[11px] text-zinc-500">
              Attach scanned certificates, diplomas, marriage contracts, and 201 clearances
            </p>
          </div>
          <Button
            size="sm"
            icon={Plus}
            onClick={() => setDocModal({ open: true, mode: 'add', index: null, doc: null })}
          >
            Add Document
          </Button>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-2.5">Document Name</th>
              <th className="px-4 py-2.5">File Path / Original File</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {draft.documents.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-zinc-400">
                  No uploaded documents yet. Click &ldquo;+ Add Document&rdquo; to attach a file.
                </td>
              </tr>
            ) : (
              draft.documents.map((doc, idx) => (
                <tr key={doc.id ?? idx} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-2.5 font-semibold text-zinc-900 flex items-center gap-2">
                    <FileUp className="h-3.5 w-3.5 text-teal-600" />
                    {doc.document_name}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-zinc-500">
                    {doc.original_file_name || doc.file_path}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={Eye}
                        onClick={() =>
                          setDocModal({ open: true, mode: 'view', index: idx, doc })
                        }
                      >
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={Pencil}
                        onClick={() =>
                          setDocModal({ open: true, mode: 'edit', index: idx, doc })
                        }
                      >
                        Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            documents: draft.documents.filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* QUALIFIED POSITIONS (from Personnel_Win.xaml / NewPersonnel_Win.xaml.cs) */}
      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
              <CheckSquare className="h-3.5 w-3.5 text-teal-600" />
              Qualified Plantilla Positions (`dgQualifiedPosition`)
            </h4>
            <p className="text-[11px] text-zinc-500">
              Used for Succession Planning & Next-Higher Position Qualification tagging
            </p>
          </div>
          <Badge variant="teal">
            {draft.qualified_positions.filter((q) => q.is_qualified).length} Qualified
          </Badge>
        </div>

        <div className="max-h-64 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-white text-[11px] uppercase text-zinc-500 sticky top-0">
              <tr>
                <th className="px-4 py-2 w-16">Qualified</th>
                <th className="px-4 py-2">Position Title</th>
                <th className="px-4 py-2">Item Number</th>
                <th className="px-4 py-2">Salary Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {draft.qualified_positions.map((qp, idx) => (
                <tr key={qp.position_id} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={qp.is_qualified}
                      onChange={(e) => {
                        const next = [...draft.qualified_positions];
                        next[idx] = { ...qp, is_qualified: e.target.checked };
                        setDraft({ ...draft, qualified_positions: next });
                      }}
                      className="h-4 w-4 rounded border-zinc-300 text-teal-600 focus:ring-teal-500"
                    />
                  </td>
                  <td className="px-4 py-2 font-semibold text-zinc-800">{qp.position_title}</td>
                  <td className="px-4 py-2 font-mono text-zinc-500">{qp.item_number}</td>
                  <td className="px-4 py-2 font-mono text-zinc-600">{qp.salary_grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <UploadDocumentModal
        open={docModal.open}
        mode={docModal.mode}
        initialDoc={docModal.doc}
        onClose={() => setDocModal({ open: false, mode: 'add', index: null, doc: null })}
        onSave={(saved) => {
          if (docModal.mode === 'edit' && docModal.index !== null) {
            const next = [...draft.documents];
            next[docModal.index] = saved;
            setDraft({ ...draft, documents: next });
          } else {
            setDraft({ ...draft, documents: [...draft.documents, saved] });
          }
        }}
      />
    </div>
  );
};
