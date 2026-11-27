import React from 'react';
import { Download, Printer } from 'lucide-react';
import type { EmployeeProfileDetail } from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

interface PdsPrintModalProps {
  open: boolean;
  profile: EmployeeProfileDetail | null;
  onClose: () => void;
}

export const PdsPrintModal: React.FC<PdsPrintModalProps> = ({ open, profile, onClose }) => {
  if (!profile) return null;

  const exportPdsJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PDS_${profile.surname}_${profile.first_name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addrRes = profile.address;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Personal Data Sheet (CS Form No. 212) — ${profile.surname}, ${profile.first_name}`}
      subtitle={`Employee No. ${profile.employee_no} • ${profile.position_title} (${profile.item_number})`}
      maxWidthClass="max-w-5xl"
      footer={
        <>
          <Button variant="outline" icon={Download} onClick={exportPdsJson}>
            Export 201 JSON
          </Button>
          <Button icon={Printer} onClick={() => window.print()}>
            Print PDS Sheets
          </Button>
        </>
      }
    >
      <div className="space-y-6 text-xs text-zinc-800">
        {/* SHEET C1: PERSONAL, ADDRESS, FAMILY, CHILDREN, EDUCATION */}
        <section className="rounded-xl border border-zinc-300 overflow-hidden">
          <div className="bg-zinc-900 text-white px-4 py-2 font-bold uppercase tracking-wider flex items-center justify-between">
            <span>Sheet C1 — I. Personal Information & II. Family / III. Education</span>
            <span className="font-mono text-[11px] text-teal-300">CS FORM 212 (BIR RR7B)</span>
          </div>

          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-zinc-200">
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Surname</span>
              <strong className="text-zinc-900">{profile.surname}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">First Name</span>
              <strong className="text-zinc-900">{profile.first_name}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Middle Name</span>
              <strong className="text-zinc-900">{profile.middle_name || 'N/A'}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Name Extension</span>
              <strong className="text-zinc-900">{profile.name_extension || 'N/A'}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Date of Birth / Age</span>
              <strong>
                {profile.birth_date} ({profile.age} yrs)
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Place of Birth</span>
              <strong>{profile.birth_place || '—'}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Sex / Civil Status</span>
              <strong>
                {profile.sex} • {profile.civil_status}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Height / Weight / Blood</span>
              <strong>
                {profile.height_m ?? '—'}m • {profile.weight_kg ?? '—'}kg • {profile.blood_type || '—'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">GSIS / Pag-IBIG</span>
              <strong className="font-mono">
                {profile.gsis || '—'} / {profile.pagibig || '—'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">PhilHealth / SSS</span>
              <strong className="font-mono">
                {profile.philhealth || '—'} / {profile.sss || '—'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">TIN / LandBank</span>
              <strong className="font-mono">
                {profile.tin || '—'} / {profile.landbank_account || '—'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">BIR Email / Contact</span>
              <strong>
                {profile.bir_email || '—'} • {profile.contact_no || '—'}
              </strong>
            </div>
          </div>

          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-zinc-200 bg-zinc-50/50">
            <div>
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                Residential Address
              </span>
              <p className="mt-0.5 font-medium">
                {[
                  addrRes.residential_lot_no,
                  addrRes.residential_street,
                  addrRes.residential_subdivision,
                  addrRes.residential_barangay,
                  addrRes.residential_city,
                  addrRes.residential_province,
                  addrRes.residential_zip_code,
                ]
                  .filter(Boolean)
                  .join(', ') || profile.residential_address || '—'}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                Permanent Address
              </span>
              <p className="mt-0.5 font-medium">
                {[
                  addrRes.permanent_lot_no,
                  addrRes.permanent_street,
                  addrRes.permanent_subdivision,
                  addrRes.permanent_barangay,
                  addrRes.permanent_city,
                  addrRes.permanent_province,
                  addrRes.permanent_zip_code,
                ]
                  .filter(Boolean)
                  .join(', ') || profile.permanent_address || '—'}
              </p>
            </div>
          </div>

          <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3 border-b border-zinc-200">
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Spouse</span>
              <strong>
                {[
                  profile.family.spouse_first_name,
                  profile.family.spouse_middle_name,
                  profile.family.spouse_surname,
                ]
                  .filter(Boolean)
                  .join(' ') || 'N/A'}
              </strong>
              <p className="text-[11px] text-zinc-500">{profile.family.spouse_occupation}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Father&apos;s Name</span>
              <strong>
                {[
                  profile.family.father_first_name,
                  profile.family.father_middle_name,
                  profile.family.father_surname,
                ]
                  .filter(Boolean)
                  .join(' ') || '—'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block">Mother&apos;s Maiden Name</span>
              <strong>
                {[
                  profile.family.mother_first_name,
                  profile.family.mother_middle_name,
                  profile.family.mother_maiden_surname,
                ]
                  .filter(Boolean)
                  .join(' ') || '—'}
              </strong>
            </div>
          </div>

          <div className="p-4">
            <h5 className="font-bold uppercase text-[11px] text-zinc-600 mb-2">
              III. Educational Background ({profile.educations.length})
            </h5>
            <table className="w-full text-left border border-zinc-200">
              <thead className="bg-zinc-50 text-[10px] uppercase text-zinc-500">
                <tr>
                  <th className="p-2">Level</th>
                  <th className="p-2">School Name</th>
                  <th className="p-2">Degree / Course</th>
                  <th className="p-2">Period</th>
                  <th className="p-2">Year Graduated</th>
                  <th className="p-2">Honors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {profile.educations.map((ed, i) => (
                  <tr key={i}>
                    <td className="p-2 font-semibold">{ed.level_name}</td>
                    <td className="p-2">{ed.school_name}</td>
                    <td className="p-2">{ed.degree_course}</td>
                    <td className="p-2 font-mono">
                      {ed.period_from} – {ed.period_to}
                    </td>
                    <td className="p-2 font-mono">{ed.year_graduated}</td>
                    <td className="p-2">{ed.honors_received}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SHEET C2: ELIGIBILITY & EXPERIENCE / ASSIGNMENT */}
        <section className="rounded-xl border border-zinc-300 overflow-hidden">
          <div className="bg-zinc-900 text-white px-4 py-2 font-bold uppercase tracking-wider">
            Sheet C2 — IV. Civil Service Eligibility & V. Work Experience / BIR Assignments
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h5 className="font-bold uppercase text-[11px] text-zinc-600 mb-2">
                Civil Service / RA 1080 Eligibility ({profile.eligibilities.length})
              </h5>
              <table className="w-full text-left border border-zinc-200">
                <thead className="bg-zinc-50 text-[10px] uppercase text-zinc-500">
                  <tr>
                    <th className="p-2">Level</th>
                    <th className="p-2">Eligibility</th>
                    <th className="p-2">Rating</th>
                    <th className="p-2">Exam Date</th>
                    <th className="p-2">Place</th>
                    <th className="p-2">License / Validity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {profile.eligibilities.map((el, i) => (
                    <tr key={i}>
                      <td className="p-2">{el.level}</td>
                      <td className="p-2 font-semibold">{el.eligibility_name || 'CS Eligibility'}</td>
                      <td className="p-2 font-mono">{el.rating}</td>
                      <td className="p-2 font-mono">{el.exam_date}</td>
                      <td className="p-2">{el.exam_place}</td>
                      <td className="p-2 font-mono">
                        {el.license_number} ({el.valid_until})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h5 className="font-bold uppercase text-[11px] text-zinc-600 mb-2">
                BIR Assignment History ({profile.assignments.length}) & Prior Experience (
                {profile.experiences.length})
              </h5>
              <table className="w-full text-left border border-zinc-200">
                <thead className="bg-zinc-50 text-[10px] uppercase text-zinc-500">
                  <tr>
                    <th className="p-2">Inclusive Dates</th>
                    <th className="p-2">Position Title</th>
                    <th className="p-2">Agency / Place Assigned</th>
                    <th className="p-2">Salary / SG</th>
                    <th className="p-2">Status / Nature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {profile.assignments.map((as, i) => (
                    <tr key={`as-${i}`}>
                      <td className="p-2 font-mono">
                        {as.date_from} – {as.date_to || 'PRESENT'}
                      </td>
                      <td className="p-2 font-semibold">{as.position_title}</td>
                      <td className="p-2">
                        {as.department_name} ({as.place_assigned})
                      </td>
                      <td className="p-2 font-mono">
                        {as.monthly_salary} • {as.salary_grade}
                      </td>
                      <td className="p-2">
                        {as.appointment_status} • {as.appointment_nature}
                      </td>
                    </tr>
                  ))}
                  {profile.experiences.map((ex, i) => (
                    <tr key={`ex-${i}`}>
                      <td className="p-2 font-mono">
                        {ex.date_from} – {ex.date_to}
                      </td>
                      <td className="p-2 font-semibold">{ex.position_title}</td>
                      <td className="p-2">{ex.company_name}</td>
                      <td className="p-2 font-mono">
                        {ex.monthly_salary} • {ex.salary_grade}
                      </td>
                      <td className="p-2">
                        {ex.appointment_status} (Gov: {ex.govt_service})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SHEET C3 & BIR ANNEX */}
        <section className="rounded-xl border border-zinc-300 overflow-hidden">
          <div className="bg-zinc-900 text-white px-4 py-2 font-bold uppercase tracking-wider">
            Sheet C3 & BIR 201 Annex — Voluntary Work, L&D, GAD, Health, Ratings & Cases
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-zinc-200 p-3">
              <h6 className="font-bold uppercase text-[10px] text-zinc-500 mb-1.5">
                Learning & Development ({profile.trainings.length})
              </h6>
              {profile.trainings.map((t, i) => (
                <p key={i} className="text-xs mb-1">
                  • <strong>{t.title}</strong> ({t.number_of_hours} hrs — {t.sponsored_by})
                </p>
              ))}
              {profile.trainings.length === 0 && <span className="text-zinc-400">None recorded</span>}
            </div>

            <div className="rounded-lg border border-zinc-200 p-3">
              <h6 className="font-bold uppercase text-[10px] text-zinc-500 mb-1.5">
                Skills, Recognition & Membership
              </h6>
              <div className="flex flex-wrap gap-1">
                {[...profile.hobbies, ...profile.recognitions, ...profile.memberships].map((s, i) => (
                  <Badge key={i} variant="slate">
                    {s.description}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 p-3">
              <h6 className="font-bold uppercase text-[10px] text-zinc-500 mb-1.5">
                GAD, Health & Performance Summary
              </h6>
              <p>
                GAD: <strong>{profile.gad.gender_identity}</strong> • {profile.gad.living_structure}
              </p>
              <p>
                Comorbidity: <strong>{profile.comorbidity || 'NO'}</strong> • Vaccines:{' '}
                {profile.vaccines.length}
              </p>
              <p>
                Performance Ratings: <strong>{profile.performance_ratings.length}</strong> • Active
                Cases: <strong>{profile.pending_cases.length + profile.admin_cases.length}</strong>
              </p>
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
};
