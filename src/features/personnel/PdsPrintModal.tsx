import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileSpreadsheet, Printer, RotateCcw, X } from 'lucide-react';
import type { EmployeeProfileDetail } from '../../types/hris';
import { Button } from '../../components/ui/Button';
import {
  buildDefaultPage4Answers,
  mapProfileToPds2026,
  type Pds2026Document,
  type PdsPage4Answers,
} from './pds2026Mapper';
import { exportPds2026ToExcel } from './pdsExcelExporter';

interface PdsPrintModalProps {
  open: boolean;
  profile: EmployeeProfileDetail | null;
  onClose: () => void;
}

type SheetTab = 'all' | 'C1' | 'C2' | 'C3' | 'C4' | 'continuation';

const CheckMark: React.FC<{
  checked: boolean;
  label: string;
  onClick?: () => void;
}> = ({ checked, label, onClick }) => (
  <span
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={
      onClick
        ? (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }
        : undefined
    }
      onClick ? 'cursor-pointer hover:text-blue-700' : ''
    }`}
  >
    <span
      className={`inline - flex items - center justify - center w - [11px] h - [11px] border border - black text - [9px] leading - none font - bold ${
  checked ? 'bg-zinc-900 text-white' : 'bg-white text-transparent'
} `}
    >
      ✓
    </span>
    <span>{label}</span>
  </span>
);

export const PdsPrintModal: React.FC<PdsPrintModalProps> = ({ open, profile, onClose }) => {
  const [activeSheet, setActiveSheet] = useState<SheetTab>('all');
  const [exporting, setExporting] = useState(false);
  const [page4, setPage4] = useState<PdsPage4Answers | null>(null);
  const printAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile) {
      setPage4(buildDefaultPage4Answers(profile));
      setActiveSheet('all');
    }
  }, [profile]);

  const doc: Pds2026Document | null = useMemo(() => {
    if (!profile) return null;
    return mapProfileToPds2026(profile, page4 ?? undefined);
  }, [profile, page4]);

  if (!open || !profile || !doc || !page4) return null;

  const overflowCount =
    doc.children_c7.length +
    doc.education_c8.length +
    doc.eligibilities_c9.length +
    doc.work_c6.length +
    doc.trainings_c5.length +
    doc.voluntary_c10.length +
    doc.other_c11.length;

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      await exportPds2026ToExcel(doc);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    const container = printAreaRef.current;
    if (!container) return;

    const printWin = window.open('', '_blank', 'width=1050,height=900');
    if (!printWin) {
      window.print();
      return;
    }

    const cloned = container.cloneNode(true) as HTMLElement;
    // Replace interactive inputs in cloned DOM with plain text spans for crisp printing
    const origInputs = container.querySelectorAll('input');
    const clonedInputs = cloned.querySelectorAll('input');
    clonedInputs.forEach((inp, idx) => {
      const span = printWin.document.createElement('span');
      span.textContent = origInputs[idx]?.value || 'N/A';
      span.style.fontWeight = '700';
      inp.replaceWith(span);
    });

    printWin.document.open();
    printWin.document.write(`< !DOCTYPE html >
  <html>
    <head>
      <meta charset="utf-8" />
      <title>CS Form No. 212 (Revised 2026) — ${doc.surname}, ${doc.first_name}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @page {
          size: 8.5in 13in;
        margin: 0.22in;
    }
        * {
          -webkit - print - color - adjust: exact !important;
        print-color-adjust: exact !important;
        box-sizing: border-box;
    }
        body {
          margin: 0;
        padding: 0;
        background: #ffffff;
        font-family: 'Arial Narrow', Arial, Helvetica, sans-serif;
        color: #000000;
    }
        .pds-sheet-page {
          width: 100% !important;
        max-width: none !important;
        margin: 0 0 12px 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
    }
        .pds-sheet-page:last-child {
          page -break-after: auto;
        break-after: auto;
    }
        .no-print {
          display: none !important;
    }
      </style>
    </head>
    <body>
      ${cloned.innerHTML}
      <script>
        window.onload = function () {
          setTimeout(function () {
            window.focus();
            window.print();
          }, 350);
    };
      </script>
    </body>
  </html>`);
    printWin.document.close();
  };

  const updateRef = (idx: 0 | 1 | 2, key: 'name' | 'address' | 'contact', value: string) => {
    setPage4((prev) => {
      if (!prev) return prev;
      const nextRefs: PdsPage4Answers['references'] = [
        { ...prev.references[0] },
        { ...prev.references[1] },
        { ...prev.references[2] },
      ];
      nextRefs[idx][key] = value;
      return { ...prev, references: nextRefs };
    });
  };

  const showC1 = activeSheet === 'all' || activeSheet === 'C1';
  const showC2 = activeSheet === 'all' || activeSheet === 'C2';
  const showC3 = activeSheet === 'all' || activeSheet === 'C3';
  const showC4 = activeSheet === 'all' || activeSheet === 'C4';
  const showCont = activeSheet === 'continuation' || (activeSheet === 'all' && overflowCount > 0);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/80 backdrop-blur-xs">
      {/* Top Action & Sheet Switcher Bar */}
      <div className="bg-[#0B357A] border-b border-blue-950 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-white shrink-0">
        <div className="flex items-center gap-3">
          <img
            src="/bir-logo.png"
            alt="BIR Seal"
            className="h-8 w-8 rounded-lg bg-white p-0.5 object-contain shrink-0"
          />
          <div className="px-2.5 py-1 rounded bg-sky-400/20 border border-sky-300/40 text-sky-200 font-mono text-[11px] font-bold">
            CS FORM NO. 212 • REVISED 2026
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">
              Personal Data Sheet Preview — {doc.surname}, {doc.first_name}{' '}
              {doc.middle_name !== 'N/A' ? doc.middle_name : ''}
            </h3>
            <p className="text-[11px] text-blue-200/85">
              Employee No. {profile.employee_no} • {profile.position_title} ({profile.item_number}) •
              Pre-filled from Personnel 201 Details
            </p>
          </div>
        </div>

        {/* Sheet Tabs */}
        <div className="flex items-center gap-1 bg-blue-950/60 p-1 rounded-lg text-xs border border-white/10">
          {(
            [
              { id: 'all', label: 'All 4 Pages' },
              { id: 'C1', label: 'Page 1 (C1)' },
              { id: 'C2', label: 'Page 2 (C2)' },
              { id: 'C3', label: 'Page 3 (C3)' },
              { id: 'C4', label: 'Page 4 (C4)' },
              {
                id: 'continuation',
                label: overflowCount > 0 ? `Cont.C5–C11(${ overflowCount })` : 'Cont. C5–C11',
              },
            ] as { id: SheetTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSheet(tab.id)}
              className={`px - 2.5 py - 1 rounded - md font - semibold transition - colors cursor - pointer ${
  activeSheet === tab.id
      ? 'bg-white text-[#0B357A]'
      : 'text-blue-100 hover:bg-white/10'
} `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Export & Print Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            className="text-blue-100 hover:text-white hover:bg-white/10"
            onClick={() => setPage4(buildDefaultPage4Answers(profile))}
          >
            Reset Page 4
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={FileSpreadsheet}
            disabled={exporting}
            onClick={handleExportExcel}
          >
            {exporting ? 'Generating .xlsx...' : 'Export to Excel (.xlsx)'}
          </Button>
          <Button
            size="sm"
            icon={Printer}
            className="bg-sky-500 hover:bg-sky-400 text-slate-950"
            onClick={handlePrint}
          >
            Print PDS
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="ml-1 p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
            title="Close Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Official CSC Paper Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-zinc-700/90">
        <div
          ref={printAreaRef}
          className="max-w-[940px] mx-auto space-y-8 text-[10px] leading-[1.25] text-black"
          style={{ fontFamily: "'Arial Narrow', Arial, Helvetica, sans-serif" }}
        >
          {/* ================================================================
              PAGE 1 OF 4 (SHEET C1)
              ================================================================ */}
          {showC1 && (
            <div className="pds-sheet-page bg-white shadow-2xl border-2 border-black">
              {/* Top Form Banner */}
              <div className="relative px-2.5 pt-2 pb-1.5 border-b border-black">
                <div className="flex items-start justify-between">
                  <div className="leading-tight">
                    <div className="font-bold italic text-[11px]">CS Form No. 212</div>
                    <div className="font-bold italic text-[10px]">Revised 2026</div>
                  </div>
                  <div className="border border-black text-[9px] w-56">
                    <div className="flex border-b border-black">
                      <span className="bg-[#EAEAEA] px-1.5 py-0.5 font-semibold border-r border-black shrink-0">
                        1. CS ID No.
                      </span>
                      <span className="px-1.5 py-0.5 text-zinc-500 italic text-[8px] truncate">
                        (Do not fill up. For CSC use only)
                      </span>
                    </div>
                  </div>
                </div>
                <h1
                  className="text-center font-black italic text-[20px] tracking-wide my-1"
                  style={{ fontFamily: "'Arial Black', Arial, sans-serif" }}
                >
                  PERSONAL DATA SHEET
                </h1>
                <p className="font-bold italic text-[8.5px] leading-snug">
                  WARNING: Any misrepresentation made in the Personal Data Sheet and the Work
                  Experience Sheet shall cause the filing of administrative/criminal case/s against
                  the person concerned.
                </p>
                <p className="font-bold italic text-[8.5px] mt-0.5">
                  READ THE ATTACHED GUIDE TO FILLING OUT THE PERSONAL DATA SHEET (PDS) BEFORE
                  ACCOMPLISHING THE PDS FORM.
                </p>
                <p className="text-[8.5px] mt-0.5">
                  Print legibly if accomplished through own handwriting. Tick appropriate boxes (☐)
                  and use separate sheet if necessary. Indicate N/A if not applicable.{' '}
                  <strong>DO NOT ABBREVIATE.</strong>
                </p>
              </div>

              {/* I. PERSONAL INFORMATION */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                I. PERSONAL INFORMATION
              </div>

              {/* Rows 2: Surname / First Name / Middle Name */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-3 bg-[#EAEAEA] px-2 py-1 border-r border-black font-medium">
                  2. SURNAME
                </div>
                <div className="col-span-9 px-2 py-1 font-bold uppercase">{doc.surname}</div>
              </div>
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-3 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black font-medium">
                  FIRST NAME
                </div>
                <div className="col-span-6 px-2 py-1 font-bold uppercase border-r border-black">
                  {doc.first_name}
                </div>
                <div className="col-span-3 bg-[#EAEAEA] px-1.5 py-0.5 flex items-center justify-between gap-1">
                  <span className="text-[8px] leading-tight">NAME EXTENSION (JR., SR)</span>
                  <span className="font-bold text-[10px] bg-white border border-zinc-400 px-1.5 py-0.5 min-w-[44px] text-center">
                    {doc.name_extension}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-3 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black font-medium">
                  MIDDLE NAME
                </div>
                <div className="col-span-9 px-2 py-1 font-bold uppercase">{doc.middle_name}</div>
              </div>

              {/* Split Left (Items 3–15) & Right (Items 16–21) */}
              <div className="grid grid-cols-12 border-b border-black">
                {/* Left Column: Items 3 to 15 */}
                <div className="col-span-5 border-r border-black flex flex-col">
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      <div>3. DATE OF BIRTH</div>
                      <div className="text-[8px] pl-3">(dd/mm/yyyy)</div>
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold flex items-center justify-center">
                      {doc.birth_date_dmy}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      4. PLACE OF BIRTH
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold uppercase">
                      {doc.birth_place}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      5. SEX AT BIRTH
                    </div>
                    <div className="col-span-5 px-2 py-1.5 flex items-center gap-3">
                      <CheckMark checked={doc.sex === 'M'} label="Male" />
                      <CheckMark checked={doc.sex === 'F'} label="Female" />
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-2 border-r border-black">
                      6. CIVIL STATUS
                    </div>
                    <div className="col-span-5 px-2 py-1.5 grid grid-cols-2 gap-y-1 gap-x-1 text-[9px]">
                      <CheckMark checked={doc.civil_status === 'SINGLE'} label="Single" />
                      <CheckMark checked={doc.civil_status === 'MARRIED'} label="Married" />
                      <CheckMark checked={doc.civil_status === 'WIDOWED'} label="Widowed" />
                      <CheckMark checked={doc.civil_status === 'SEPARATED'} label="Separated" />
                      <CheckMark checked={doc.civil_status === 'SOLO PARENT'} label="Solo Parent" />
                      <CheckMark
                        checked={doc.civil_status === 'OTHERS'}
                        label={
                          doc.civil_status_other ? `Other / s: ${ doc.civil_status_other } ` : 'Other/s:'
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      7. HEIGHT (m)
                    </div>
                    <div className="col-span-5 px-2 py-1 font-bold text-center">{doc.height_m}</div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      8. WEIGHT (kg)
                    </div>
                    <div className="col-span-5 px-2 py-1 font-bold text-center">
                      {doc.weight_kg}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      9. BLOOD TYPE
                    </div>
                    <div className="col-span-5 px-2 py-1 font-bold text-center">
                      {doc.blood_type}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      10. UMID ID NO.
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">
                      {doc.umid_id_no}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      11. PAG-IBIG ID NO.
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">
                      {doc.pagibig_no}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      12. PHILHEALTH NO.
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">
                      {doc.philhealth_no}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black leading-tight">
                      13. PhilSys Card Number (PCN):
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">
                      {doc.philsys_pcn}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      14. TIN NO.
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">{doc.tin_no}</div>
                  </div>

                  <div className="grid grid-cols-12 flex-1">
                    <div className="col-span-7 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      15. AGENCY EMPLOYEE NO.
                    </div>
                    <div className="col-span-5 px-2 py-1.5 font-bold text-center">
                      {doc.agency_employee_no}
                    </div>
                  </div>
                </div>

                {/* Right Column: Items 16 to 21 */}
                <div className="col-span-7 flex flex-col">
                  {/* 16. Citizenship */}
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1.5 border-r border-black">
                      <div>16. CITIZENSHIP</div>
                      <div className="text-[8px] mt-1 leading-tight">
                        If holder of dual citizenship, please indicate the details.
                      </div>
                    </div>
                    <div className="col-span-8 p-1.5 space-y-1">
                      <div className="flex items-center gap-4">
                        <CheckMark checked={doc.citizenship_filipino} label="Filipino" />
                        <CheckMark checked={doc.citizenship_dual} label="Dual Citizenship" />
                      </div>
                      <div className="flex items-center gap-3 pl-10 text-[9px]">
                        <CheckMark checked={doc.dual_by_birth} label="by birth" />
                        <CheckMark checked={doc.dual_by_naturalization} label="by naturalization" />
                      </div>
                      <div className="flex items-center justify-between border-t border-zinc-300 pt-1 text-[8.5px]">
                        <span className="text-zinc-600">Pls. indicate country:</span>
                        <span className="font-bold uppercase">
                          {doc.citizenship_dual ? doc.dual_country : 'Philippines'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 17. Residential Address */}
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1.5 border-r border-black flex flex-col justify-between">
                      <span>17. RESIDENTIAL ADDRESS</span>
                      <span className="border-t border-zinc-300 pt-1 text-center font-medium">
                        ZIP CODE
                      </span>
                    </div>
                    <div className="col-span-8 flex flex-col">
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.house_lot}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            House/Block/Lot No.
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.street}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Street
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.subdivision}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Subdivision/Village
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.barangay}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Barangay
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.city}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            City/Municipality
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.residential.province}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Province
                          </div>
                        </div>
                      </div>
                      <div className="font-bold text-center py-1">{doc.residential.zip_code}</div>
                    </div>
                  </div>

                  {/* 18. Permanent Address */}
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1.5 border-r border-black flex flex-col justify-between">
                      <span>18. PERMANENT ADDRESS</span>
                      <span className="border-t border-zinc-300 pt-1 text-center font-medium">
                        ZIP CODE
                      </span>
                    </div>
                    <div className="col-span-8 flex flex-col">
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.house_lot}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            House/Block/Lot No.
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.street}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Street
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.subdivision}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Subdivision/Village
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.barangay}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Barangay
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 border-b border-black text-center">
                        <div className="border-r border-black">
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.city}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            City/Municipality
                          </div>
                        </div>
                        <div>
                          <div className="font-bold py-0.5 px-1 min-h-[18px]">
                            {doc.permanent.province}
                          </div>
                          <div className="bg-[#F5F5F5] border-t border-zinc-300 text-[7.5px] italic">
                            Province
                          </div>
                        </div>
                      </div>
                      <div className="font-bold text-center py-1">{doc.permanent.zip_code}</div>
                    </div>
                  </div>

                  {/* 19..21 Contact Details */}
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      19. TELEPHONE NO.
                    </div>
                    <div className="col-span-8 px-2 py-1 font-bold">{doc.telephone_no}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      20. MOBILE NO.
                    </div>
                    <div className="col-span-8 px-2 py-1 font-bold">{doc.mobile_no}</div>
                  </div>
                  <div className="grid grid-cols-12 flex-1">
                    <div className="col-span-4 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      21. E-MAIL ADDRESS (if any)
                    </div>
                    <div className="col-span-8 px-2 py-1 font-bold">{doc.email_address}</div>
                  </div>
                </div>
              </div>

              {/* II. FAMILY BACKGROUND */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                II. FAMILY BACKGROUND
              </div>

              <div className="grid grid-cols-12 border-b border-black">
                {/* Spouse, Father, Mother */}
                <div className="col-span-7 border-r border-black flex flex-col">
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      22. SPOUSE&apos;S SURNAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.spouse.surname}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      FIRST NAME
                    </div>
                    <div className="col-span-4 px-2 py-1 font-bold border-r border-black">
                      {doc.spouse.first_name}
                    </div>
                    <div className="col-span-3 bg-[#EAEAEA] px-1 py-0.5 flex items-center justify-between text-[7.5px]">
                      <span>NAME EXT.</span>
                      <span className="font-bold text-[9.5px]">{doc.spouse.name_extension}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      MIDDLE NAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.spouse.middle_name}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      OCCUPATION
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.spouse.occupation}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black leading-tight">
                      EMPLOYER/BUSINESS NAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.spouse.employer}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      BUSINESS ADDRESS
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">
                      {doc.spouse.business_address}
                    </div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      TELEPHONE NO.
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.spouse.telephone_no}</div>
                  </div>
                  <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                    (Continue on sheet C7 if necessary)
                  </div>

                  {/* 24. Father */}
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] px-2 py-1 border-r border-black">
                      24. FATHER&apos;S SURNAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.father.surname}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      FIRST NAME
                    </div>
                    <div className="col-span-4 px-2 py-1 font-bold border-r border-black">
                      {doc.father.first_name}
                    </div>
                    <div className="col-span-3 bg-[#EAEAEA] px-1 py-0.5 flex items-center justify-between text-[7.5px]">
                      <span>NAME EXT.</span>
                      <span className="font-bold text-[9.5px]">{doc.father.name_extension}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      MIDDLE NAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.father.middle_name}</div>
                  </div>

                  {/* 25. Mother */}
                  <div className="bg-[#EAEAEA] px-2 py-0.5 border-b border-black font-medium">
                    25. MOTHER&apos;S MAIDEN NAME
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      SURNAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.mother.surname}</div>
                  </div>
                  <div className="grid grid-cols-12 border-b border-black">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      FIRST NAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.mother.first_name}</div>
                  </div>
                  <div className="grid grid-cols-12 flex-1">
                    <div className="col-span-5 bg-[#EAEAEA] pl-5 pr-2 py-1 border-r border-black">
                      MIDDLE NAME
                    </div>
                    <div className="col-span-7 px-2 py-1 font-bold">{doc.mother.middle_name}</div>
                  </div>
                </div>

                {/* 23. Children (12 rows) */}
                <div className="col-span-5 flex flex-col">
                  <div className="grid grid-cols-12 bg-[#EAEAEA] border-b border-black text-[8.5px] font-semibold">
                    <div className="col-span-8 px-1.5 py-1 border-r border-black">
                      23. NAME of CHILDREN (Write full name and list all)
                    </div>
                    <div className="col-span-4 px-1 py-1 text-center">
                      DATE OF BIRTH (dd/mm/yyyy)
                    </div>
                  </div>
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const ch = doc.children_page1[idx];
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-12 border-b border-black min-h-[21px] items-center"
                      >
                        <div className="col-span-8 px-1.5 py-0.5 border-r border-black font-bold truncate">
                          {ch ? ch.full_name : idx === 0 ? 'N/A' : ''}
                        </div>
                        <div className="col-span-4 px-1 py-0.5 font-bold text-center">
                          {ch ? ch.birth_date_dmy : idx === 0 ? 'N/A' : ''}
                        </div>
                      </div>
                    );
                  })}
                  <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-1 mt-auto">
                    (Continue on sheet C7 if necessary)
                  </div>
                </div>
              </div>

              {/* III. EDUCATIONAL BACKGROUND */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                III. EDUCATIONAL BACKGROUND
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[14%]">
                      26. LEVEL
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[24%]">
                      NAME OF SCHOOL
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[23%]">
                      BASIC EDUCATION/DEGREE/COURSE
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                    <th colSpan={2} className="border-r border-b border-black p-1 w-[12%]">
                      PERIOD OF ATTENDANCE
                      <div className="font-normal text-[7.5px]">(yyyy)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[9%]">
                      HIGHEST LEVEL/ UNITS EARNED
                      <div className="font-normal text-[7px]">(if not graduated)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[7%]">
                      YEAR GRADUATED
                    </th>
                    <th rowSpan={2} className="border-b border-black p-1 w-[11%]">
                      SCHOLARSHIP/ ACADEMIC HONORS RECEIVED
                    </th>
                  </tr>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black py-0.5">From</th>
                    <th className="border-r border-b border-black py-0.5">To</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.education_page1.map((ed, idx) => (
                    <tr key={idx} className="border-b border-black min-h-[26px]">
                      <td className="bg-[#EAEAEA] border-r border-black px-1.5 py-1.5 font-semibold">
                        {ed.level_label}
                      </td>
                      <td className="border-r border-black px-1.5 py-1.5 font-bold">
                        {ed.school_name}
                      </td>
                      <td className="border-r border-black px-1.5 py-1.5 font-bold">
                        {ed.degree_course}
                      </td>
                      <td className="border-r border-black px-1 py-1.5 font-bold text-center">
                        {ed.period_from}
                      </td>
                      <td className="border-r border-black px-1 py-1.5 font-bold text-center">
                        {ed.period_to}
                      </td>
                      <td className="border-r border-black px-1 py-1.5 font-bold text-center">
                        {ed.units_earned}
                      </td>
                      <td className="border-r border-black px-1 py-1.5 font-bold text-center">
                        {ed.year_graduated}
                      </td>
                      <td className="px-1 py-1.5 font-bold text-center">{ed.honors_received}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C8 if necessary)
              </div>

              {/* Signature & Date Footer */}
              <div className="grid grid-cols-12 border-b border-black items-center">
                <div className="col-span-2 bg-[#EAEAEA] px-2 py-2 border-r border-black font-bold italic text-center">
                  SIGNATURE
                </div>
                <div className="col-span-6 px-2 py-2 border-r border-black text-center text-zinc-500 italic text-[8.5px]">
                  (e-signature/digital certificate)
                </div>
                <div className="col-span-1 bg-[#EAEAEA] px-1 py-2 border-r border-black font-bold italic text-center">
                  DATE
                </div>
                <div className="col-span-3 px-2 py-2 font-bold text-center">
                  {doc.page4.date_accomplished}
                </div>
              </div>
              <div className="text-right italic text-[8.5px] px-2 py-0.5">
                CS FORM 212 (Revised 2026), Page 1 of 4
              </div>
            </div>
          )}

          {/* ================================================================
              PAGE 2 OF 4 (SHEET C2)
              ================================================================ */}
          {showC2 && (
            <div className="pds-sheet-page bg-white shadow-2xl border-2 border-black">
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                IV. CIVIL SERVICE ELIGIBILITY
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th rowSpan={2} className="border-r border-b border-black p-1.5 w-[31%]">
                      27. CAREER SERVICE/ RA 1080 (BOARD/ BAR) UNDER SPECIAL LAWS/ CES/ CSEE
                      BARANGAY ELIGIBILITY / DRIVER&apos;S LICENSE
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[11%]">
                      RATING
                      <div className="font-normal text-[7.5px]">(If Applicable)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[14%]">
                      DATE OF EXAMINATION / CONFERMENT
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[24%]">
                      PLACE OF EXAMINATION / CONFERMENT
                    </th>
                    <th colSpan={2} className="border-b border-black p-1 w-[20%]">
                      LICENSE (if applicable)
                    </th>
                  </tr>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black py-0.5">NUMBER</th>
                    <th className="border-b border-black py-0.5">Date of Validity</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 7 }).map((_, idx) => {
                    const el = doc.eligibilities_page2[idx];
                    return (
                      <tr key={idx} className="border-b border-black h-[23px]">
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {el ? el.title : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {el ? el.rating : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {el ? el.exam_date : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {el ? el.exam_place : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {el ? el.license_no : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="px-1 py-0.5 font-bold text-center">
                          {el ? el.valid_until : idx === 0 ? 'N/A' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C9 if necessary)
              </div>

              <div className="bg-[#808080] text-white px-2 py-0.5 border-b border-black">
                <div className="font-bold italic text-[11px]">V. WORK EXPERIENCE</div>
                <div className="italic text-[8.5px] font-normal">
                  (Include private employment. Start from your recent work) Description of duties
                  should be indicated in the attached Work Experience Sheet.
                </div>
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th colSpan={2} className="border-r border-b border-black p-1 w-[17%]">
                      28. INCLUSIVE DATES
                      <div className="font-normal text-[7.5px]">(dd/mm/yyyy)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[23%]">
                      POSITION TITLE
                      <div className="font-normal text-[7.5px]">
                        (Write in full/Do not abbreviate)
                      </div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[25%]">
                      DEPARTMENT / AGENCY / OFFICE / COMPANY
                      <div className="font-normal text-[7.5px]">
                        (Write in full/Do not abbreviate)
                      </div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[10%]">
                      MONTHLY SALARY
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[9%]">
                      SALARY/ JOB/ PAY GRADE (if applicable) &amp; STEP (Format &quot;00-0&quot;)
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[10%]">
                      STATUS OF APPOINTMENT
                    </th>
                    <th rowSpan={2} className="border-b border-black p-1 w-[6%]">
                      GOV&apos;T SERVICE (Y/ N)
                    </th>
                  </tr>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black py-0.5">From</th>
                    <th className="border-r border-b border-black py-0.5">To</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const w = doc.work_page2[idx];
                    return (
                      <tr key={idx} className="border-b border-black h-[22px]">
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {w ? w.from : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {w ? w.to : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {w ? w.position_title : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {w ? w.department_company : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-right">
                          {w ? w.monthly_salary : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {w ? w.salary_grade_step : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {w ? w.appointment_status : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="px-1 py-0.5 font-bold text-center">
                          {w ? w.govt_service : idx === 0 ? 'N/A' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C6 if necessary)
              </div>

              <div className="grid grid-cols-12 border-b border-black items-center">
                <div className="col-span-2 bg-[#EAEAEA] px-2 py-2 border-r border-black font-bold italic text-center">
                  SIGNATURE
                </div>
                <div className="col-span-6 px-2 py-2 border-r border-black text-center text-zinc-500 italic text-[8.5px]">
                  (e-signature/digital certificate)
                </div>
                <div className="col-span-1 bg-[#EAEAEA] px-1 py-2 border-r border-black font-bold italic text-center">
                  DATE
                </div>
                <div className="col-span-3 px-2 py-2 font-bold text-center">
                  {doc.page4.date_accomplished}
                </div>
              </div>
              <div className="text-right italic text-[8.5px] px-2 py-0.5">
                CS FORM 212 (Revised 2026), Page 2 of 4
              </div>
            </div>
          )}

          {/* ================================================================
              PAGE 3 OF 4 (SHEET C3)
              ================================================================ */}
          {showC3 && (
            <div className="pds-sheet-page bg-white shadow-2xl border-2 border-black">
              {/* VI. LEARNING AND DEVELOPMENT */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                VI. LEARNING AND DEVELOPMENT (L&amp;D) INTERVENTIONS/TRAINING PROGRAMS ATTENDED
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[34%]">
                      29. TITLE OF LEARNING AND DEVELOPMENT INTERVENTIONS/TRAINING PROGRAMS
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                    <th colSpan={2} className="border-r border-b border-black p-1 w-[18%]">
                      INCLUSIVE DATES OF ATTENDANCE
                      <div className="font-normal text-[7.5px]">(dd/mm/yyyy)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[9%]">
                      NUMBER OF HOURS
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[13%]">
                      Type of L&amp;D (Managerial/ Supervisory/ Technical/etc)
                    </th>
                    <th rowSpan={2} className="border-b border-black p-1 w-[26%]">
                      CONDUCTED/ SPONSORED BY
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                  </tr>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black py-0.5">From</th>
                    <th className="border-r border-b border-black py-0.5">To</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 17 }).map((_, idx) => {
                    const tr = doc.trainings_page3[idx];
                    return (
                      <tr key={idx} className="border-b border-black h-[21px]">
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {tr ? tr.title : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {tr ? tr.date_from : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {tr ? tr.date_to : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {tr ? tr.hours : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {tr ? tr.ld_type : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="px-1.5 py-0.5 font-bold">
                          {tr ? tr.sponsored_by : idx === 0 ? 'N/A' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C5 if necessary)
              </div>

              {/* VII. VOLUNTARY WORK */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                VII. VOLUNTARY WORK OR INVOLVEMENT IN CIVIC / NON-GOVERNMENT / PEOPLE / VOLUNTARY
                ORGANIZATION/S
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[38%]">
                      30. NAME &amp; ADDRESS OF ORGANIZATION
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                    <th colSpan={2} className="border-r border-b border-black p-1 w-[18%]">
                      INCLUSIVE DATES
                      <div className="font-normal text-[7.5px]">(dd/mm/yyyy)</div>
                    </th>
                    <th rowSpan={2} className="border-r border-b border-black p-1 w-[10%]">
                      NUMBER OF HOURS
                    </th>
                    <th rowSpan={2} className="border-b border-black p-1 w-[34%]">
                      POSITION / NATURE OF WORK
                    </th>
                  </tr>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black py-0.5">From</th>
                    <th className="border-r border-b border-black py-0.5">To</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 9 }).map((_, idx) => {
                    const vw = doc.voluntary_page3[idx];
                    return (
                      <tr key={idx} className="border-b border-black h-[21px]">
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {vw ? vw.organization : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {vw ? vw.date_from : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {vw ? vw.date_to : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1 py-0.5 font-bold text-center">
                          {vw ? vw.hours : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="px-1.5 py-0.5 font-bold">
                          {vw ? vw.nature_of_work : idx === 0 ? 'N/A' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C10 if necessary)
              </div>

              {/* VIII. OTHER INFORMATION */}
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-0.5 border-b-2 border-black">
                VIII. OTHER INFORMATION
              </div>

              <table className="w-full border-collapse text-[8.5px]">
                <thead>
                  <tr className="bg-[#EAEAEA] text-center font-semibold">
                    <th className="border-r border-b border-black p-1.5 w-[28%]">
                      31. SPECIAL SKILLS and HOBBIES
                    </th>
                    <th className="border-r border-b border-black p-1.5 w-[38%]">
                      32. NON-ACADEMIC DISTINCTIONS / RECOGNITION
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                    <th className="border-b border-black p-1.5 w-[34%]">
                      33. MEMBERSHIP IN ASSOCIATION/ORGANIZATION
                      <div className="font-normal text-[7.5px]">(Write in full)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 7 }).map((_, idx) => {
                    const ot = doc.other_page3[idx];
                    return (
                      <tr key={idx} className="border-b border-black h-[21px]">
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {ot ? ot.skill_hobby : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="border-r border-black px-1.5 py-0.5 font-bold">
                          {ot ? ot.recognition : idx === 0 ? 'N/A' : ''}
                        </td>
                        <td className="px-1.5 py-0.5 font-bold">
                          {ot ? ot.membership : idx === 0 ? 'N/A' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="bg-[#F5F5F5] text-red-800 italic font-bold text-center text-[8px] py-0.5 border-b border-black">
                (Continue on sheet C11 if necessary)
              </div>

              <div className="grid grid-cols-12 border-b border-black items-center">
                <div className="col-span-2 bg-[#EAEAEA] px-2 py-2 border-r border-black font-bold italic text-center">
                  SIGNATURE
                </div>
                <div className="col-span-6 px-2 py-2 border-r border-black text-center text-zinc-500 italic text-[8.5px]">
                  (e-signature/digital certificate)
                </div>
                <div className="col-span-1 bg-[#EAEAEA] px-1 py-2 border-r border-black font-bold italic text-center">
                  DATE
                </div>
                <div className="col-span-3 px-2 py-2 font-bold text-center">
                  {doc.page4.date_accomplished}
                </div>
              </div>
              <div className="text-right italic text-[8.5px] px-2 py-0.5">
                CS FORM 212 (Revised 2026), Page 3 of 4
              </div>
            </div>
          )}

          {/* ================================================================
              PAGE 4 OF 4 (SHEET C4) — INTERACTIVE YES/NO, REFERENCES & ID
              ================================================================ */}
          {showC4 && (
            <div className="pds-sheet-page bg-white shadow-2xl border-2 border-black">
              <div className="no-print bg-blue-50 border-b border-blue-200 px-3 py-1.5 text-[11px] text-blue-900 flex items-center justify-between">
                <span>
                  <strong>Interactive Page 4:</strong> Click any YES/NO box or edit References &amp;
                  Government ID below — updates apply directly to Print &amp; Excel export.
                </span>
              </div>

              {/* 34 */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black space-y-1.5">
                  <p>
                    34. Are you related by consanguinity or affinity to the appointing or
                    recommending authority, or to the chief of bureau or office or to the person who
                    has immediate supervision over you in the Office, Bureau or Department where you
                    will be appointed,
                  </p>
                  <p className="pl-4">a. within the third degree?</p>
                  <p className="pl-4">
                    b. within the fourth degree (for Local Government Unit - Career Employees)?
                  </p>
                </div>
                <div className="col-span-5 p-2 flex flex-col justify-end space-y-1.5">
                  <div className="flex items-center gap-6">
                    <CheckMark
                      checked={page4.q34a}
                      label="YES"
                      onClick={() => setPage4({ ...page4, q34a: true })}
                    />
                    <CheckMark
                      checked={!page4.q34a}
                      label="NO"
                      onClick={() => setPage4({ ...page4, q34a: false })}
                    />
                  </div>
                  <div className="flex items-center gap-6">
                    <CheckMark
                      checked={page4.q34b}
                      label="YES"
                      onClick={() => setPage4({ ...page4, q34b: true })}
                    />
                    <CheckMark
                      checked={!page4.q34b}
                      label="NO"
                      onClick={() => setPage4({ ...page4, q34b: false })}
                    />
                  </div>
                  <div className="text-[9px]">
                    <div>If YES, give details:</div>
                    <input
                      type="text"
                      value={page4.q34_details}
                      onChange={(e) => setPage4({ ...page4, q34_details: e.target.value })}
                      placeholder="N/A"
                      className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                    />
                  </div>
                </div>
              </div>

              {/* 35a & 35b */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black flex flex-col justify-between">
                  <p>35. a. Have you ever been found guilty of any administrative offense?</p>
                  <p className="pl-4 mt-4">b. Have you been criminally charged before any court?</p>
                </div>
                <div className="col-span-5 divide-y divide-black">
                  <div className="p-2 space-y-1">
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q35a}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q35a: true })}
                      />
                      <CheckMark
                        checked={!page4.q35a}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q35a: false })}
                      />
                    </div>
                    <div className="text-[9px]">
                      <div>If YES, give details:</div>
                      <input
                        type="text"
                        value={page4.q35a_details}
                        onChange={(e) => setPage4({ ...page4, q35a_details: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                  <div className="p-2 space-y-1">
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q35b}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q35b: true })}
                      />
                      <CheckMark
                        checked={!page4.q35b}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q35b: false })}
                      />
                    </div>
                    <div className="text-[9px] space-y-1">
                      <div>If YES, give details:</div>
                      <div className="flex items-center gap-2">
                        <span className="w-24 shrink-0">Date Filed:</span>
                        <input
                          type="text"
                          value={page4.q35b_date_filed}
                          onChange={(e) => setPage4({ ...page4, q35b_date_filed: e.target.value })}
                          placeholder="N/A"
                          className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-24 shrink-0">Status of Case/s:</span>
                        <input
                          type="text"
                          value={page4.q35b_status}
                          onChange={(e) => setPage4({ ...page4, q35b_status: e.target.value })}
                          placeholder="N/A"
                          className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 36 */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black">
                  36. Have you ever been convicted of any crime or violation of any law, decree,
                  ordinance or regulation by any court or tribunal?
                </div>
                <div className="col-span-5 p-2 space-y-1">
                  <div className="flex items-center gap-6">
                    <CheckMark
                      checked={page4.q36}
                      label="YES"
                      onClick={() => setPage4({ ...page4, q36: true })}
                    />
                    <CheckMark
                      checked={!page4.q36}
                      label="NO"
                      onClick={() => setPage4({ ...page4, q36: false })}
                    />
                  </div>
                  <div className="text-[9px]">
                    <div>If YES, give details:</div>
                    <input
                      type="text"
                      value={page4.q36_details}
                      onChange={(e) => setPage4({ ...page4, q36_details: e.target.value })}
                      placeholder="N/A"
                      className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                    />
                  </div>
                </div>
              </div>

              {/* 37 */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black">
                  37. Have you ever been separated from the service in any of the following modes:
                  resignation, retirement, dropped from the rolls, dismissal, termination, end of
                  term, finished contract or phased out (abolition) in the public or private sector?
                </div>
                <div className="col-span-5 p-2 space-y-1">
                  <div className="flex items-center gap-6">
                    <CheckMark
                      checked={page4.q37}
                      label="YES"
                      onClick={() => setPage4({ ...page4, q37: true })}
                    />
                    <CheckMark
                      checked={!page4.q37}
                      label="NO"
                      onClick={() => setPage4({ ...page4, q37: false })}
                    />
                  </div>
                  <div className="text-[9px]">
                    <div>If YES, give details:</div>
                    <input
                      type="text"
                      value={page4.q37_details}
                      onChange={(e) => setPage4({ ...page4, q37_details: e.target.value })}
                      placeholder="N/A"
                      className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                    />
                  </div>
                </div>
              </div>

              {/* 38a & 38b */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black space-y-4">
                  <p>
                    38. a. Have you ever been a candidate in a national or local election held
                    within the last year (except Barangay election)?
                  </p>
                  <p className="pl-4">
                    b. Have you resigned from the government service during the three (3)-month
                    period before the last election to promote/actively campaign for a national or
                    local candidate?
                  </p>
                </div>
                <div className="col-span-5 divide-y divide-black">
                  <div className="p-2 space-y-1">
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q38a}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q38a: true })}
                      />
                      <CheckMark
                        checked={!page4.q38a}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q38a: false })}
                      />
                    </div>
                    <div className="text-[9px] flex items-center gap-2">
                      <span className="shrink-0">If YES, give details:</span>
                      <input
                        type="text"
                        value={page4.q38a_details}
                        onChange={(e) => setPage4({ ...page4, q38a_details: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                  <div className="p-2 space-y-1">
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q38b}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q38b: true })}
                      />
                      <CheckMark
                        checked={!page4.q38b}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q38b: false })}
                      />
                    </div>
                    <div className="text-[9px] flex items-center gap-2">
                      <span className="shrink-0">If YES, give details:</span>
                      <input
                        type="text"
                        value={page4.q38b_details}
                        onChange={(e) => setPage4({ ...page4, q38b_details: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 39 */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black">
                  39. Have you acquired the status of an immigrant or permanent resident of another
                  country?
                </div>
                <div className="col-span-5 p-2 space-y-1">
                  <div className="flex items-center gap-6">
                    <CheckMark
                      checked={page4.q39}
                      label="YES"
                      onClick={() => setPage4({ ...page4, q39: true })}
                    />
                    <CheckMark
                      checked={!page4.q39}
                      label="NO"
                      onClick={() => setPage4({ ...page4, q39: false })}
                    />
                  </div>
                  <div className="text-[9px]">
                    <div>If YES, give details (country):</div>
                    <input
                      type="text"
                      value={page4.q39_country}
                      onChange={(e) => setPage4({ ...page4, q39_country: e.target.value })}
                      placeholder="N/A"
                      className="w-full border-b border-black font-bold px-1 py-0.5 bg-transparent focus:outline-none focus:bg-blue-50"
                    />
                  </div>
                </div>
              </div>

              {/* 40 */}
              <div className="grid grid-cols-12 border-b border-black">
                <div className="col-span-7 bg-[#EAEAEA] p-2 border-r border-black space-y-2">
                  <p>
                    40. Pursuant to: (a) Indigenous People&apos;s Act (RA 8371); (b) Magna Carta for
                    Disabled Persons (RA 7277, as amended); and (c) Expanded Solo Parents Welfare
                    Act (RA 11861), please answer the following items:
                  </p>
                  <p className="pl-3">a. Are you a member of any indigenous group?</p>
                  <p className="pl-3">b. Are you a person with disability?</p>
                  <p className="pl-3">c. Are you a solo parent?</p>
                </div>
                <div className="col-span-5 p-2 space-y-1.5 flex flex-col justify-end">
                  <div>
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q40a}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q40a: true })}
                      />
                      <CheckMark
                        checked={!page4.q40a}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q40a: false })}
                      />
                    </div>
                    <div className="text-[8.5px] flex items-center gap-1">
                      <span className="shrink-0">If YES, please specify:</span>
                      <input
                        type="text"
                        value={page4.q40a_details}
                        onChange={(e) => setPage4({ ...page4, q40a_details: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q40b}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q40b: true })}
                      />
                      <CheckMark
                        checked={!page4.q40b}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q40b: false })}
                      />
                    </div>
                    <div className="text-[8.5px] flex items-center gap-1">
                      <span className="shrink-0">If YES, please specify ID No:</span>
                      <input
                        type="text"
                        value={page4.q40b_id}
                        onChange={(e) => setPage4({ ...page4, q40b_id: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-6">
                      <CheckMark
                        checked={page4.q40c}
                        label="YES"
                        onClick={() => setPage4({ ...page4, q40c: true })}
                      />
                      <CheckMark
                        checked={!page4.q40c}
                        label="NO"
                        onClick={() => setPage4({ ...page4, q40c: false })}
                      />
                    </div>
                    <div className="text-[8.5px] flex items-center gap-1">
                      <span className="shrink-0">If YES, please specify ID No:</span>
                      <input
                        type="text"
                        value={page4.q40c_id}
                        onChange={(e) => setPage4({ ...page4, q40c_id: e.target.value })}
                        placeholder="N/A"
                        className="w-full border-b border-black font-bold px-1 bg-transparent focus:outline-none focus:bg-blue-50"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 41. REFERENCES + 42. OATH + PHOTO + THUMBMARK */}
              <div className="grid grid-cols-12 border-b border-black">
                {/* Left 9 cols: References, Oath, Gov ID + Signature */}
                <div className="col-span-9 border-r border-black flex flex-col">
                  <div className="bg-[#EAEAEA] px-2 py-1 border-b border-black font-semibold text-[9px]">
                    41. REFERENCES{' '}
                    <span className="text-red-800 font-normal">
                      (Person not related by consanguinity or affinity to applicant /appointee)
                    </span>
                  </div>
                  <div className="grid grid-cols-12 bg-[#EAEAEA] border-b border-black text-center font-semibold text-[8.5px]">
                    <div className="col-span-5 py-1 border-r border-black">NAME</div>
                    <div className="col-span-4 py-1 border-r border-black">
                      OFFICE / RESIDENTIAL ADDRESS
                    </div>
                    <div className="col-span-3 py-1">CONTACT NO. AND/OR EMAIL</div>
                  </div>
                  {([0, 1, 2] as const).map((rIdx) => (
                    <div key={rIdx} className="grid grid-cols-12 border-b border-black">
                      <div className="col-span-5 border-r border-black px-1 py-0.5">
                        <input
                          type="text"
                          value={page4.references[rIdx].name}
                          onChange={(e) => updateRef(rIdx, 'name', e.target.value)}
                          className="w-full font-bold bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="col-span-4 border-r border-black px-1 py-0.5">
                        <input
                          type="text"
                          value={page4.references[rIdx].address}
                          onChange={(e) => updateRef(rIdx, 'address', e.target.value)}
                          className="w-full font-bold bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="col-span-3 px-1 py-0.5">
                        <input
                          type="text"
                          value={page4.references[rIdx].contact}
                          onChange={(e) => updateRef(rIdx, 'contact', e.target.value)}
                          className="w-full font-bold text-center bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                    </div>
                  ))}

                  {/* 42. Oath */}
                  <div className="bg-[#EAEAEA] p-2 border-b border-black text-[8.5px] leading-snug text-justify">
                    <strong>42.</strong> I declare under oath that I have personally accomplished
                    this Personal Data Sheet which is a true, correct, and complete statement
                    pursuant to the provisions of pertinent laws, rules, and regulations of the
                    Republic of the Philippines. I authorize the agency head/authorized
                    representative to verify/validate the contents stated herein. I agree that any
                    misrepresentation made in this document and its attachments shall cause the
                    filing of administrative/criminal case/s against me.
                  </div>

                  {/* Gov ID & Signature Boxes */}
                  <div className="grid grid-cols-12 p-2 gap-2 flex-1 items-stretch">
                    <div className="col-span-6 border border-black flex flex-col text-[8.5px]">
                      <div className="bg-[#EAEAEA] px-1.5 py-1 border-b border-black leading-tight">
                        <strong>Government Issued ID</strong> (i.e. Passport, GSIS, SSS, PRC,
                        Driver&apos;s License, etc.){' '}
                        <span className="italic block text-[7.5px]">
                          PLEASE INDICATE ID Number and Date of Issuance
                        </span>
                      </div>
                      <div className="px-1.5 py-1 border-b border-black flex items-center gap-1">
                        <span className="shrink-0">Government Issued ID:</span>
                        <input
                          type="text"
                          value={page4.gov_id_type}
                          onChange={(e) => setPage4({ ...page4, gov_id_type: e.target.value })}
                          className="w-full font-bold bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="px-1.5 py-1 border-b border-black flex items-center gap-1">
                        <span className="shrink-0">ID/License/Passport No.:</span>
                        <input
                          type="text"
                          value={page4.gov_id_no}
                          onChange={(e) => setPage4({ ...page4, gov_id_no: e.target.value })}
                          className="w-full font-bold bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="px-1.5 py-1 flex items-center gap-1">
                        <span className="shrink-0">Date/Place of Issuance:</span>
                        <input
                          type="text"
                          value={page4.gov_id_issuance}
                          onChange={(e) => setPage4({ ...page4, gov_id_issuance: e.target.value })}
                          className="w-full font-bold bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                    </div>

                    <div className="col-span-6 border border-black flex flex-col justify-between text-center text-[8.5px]">
                      <div className="flex-1 flex items-center justify-center text-zinc-400 italic py-4">
                        (e-signature/digital certificate)
                      </div>
                      <div className="bg-[#EAEAEA] border-t border-b border-black py-0.5 font-semibold">
                        Signature (Sign inside the box)
                      </div>
                      <div className="py-0.5 px-2">
                        <input
                          type="text"
                          value={page4.date_accomplished}
                          onChange={(e) =>
                            setPage4({ ...page4, date_accomplished: e.target.value })
                          }
                          className="w-full font-bold text-center bg-transparent focus:outline-none focus:bg-blue-50"
                        />
                      </div>
                      <div className="bg-[#EAEAEA] border-t border-black py-0.5 font-semibold">
                        Date Accomplished
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 3 cols: Passport Photo + Right Thumbmark */}
                <div className="col-span-3 p-2 flex flex-col items-center justify-between gap-2">
                  <div className="w-full flex flex-col items-center">
                    <div className="w-[132px] h-[165px] border border-black flex items-center justify-center p-2 text-center text-[7.5px] text-zinc-600 overflow-hidden bg-zinc-50">
                      {doc.avatar_path ? (
                        <img
                          src={doc.avatar_path}
                          alt="Employee Photo"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          PASSPORT-SIZED UNFILTERED DIGITAL PICTURE TAKEN WITHIN THE LAST 6 MONTHS
                          <br />
                          4.5 cm. X 3.5 cm
                        </span>
                      )}
                    </div>
                    <div className="text-[8.5px] font-semibold text-zinc-600 mt-0.5">PHOTO</div>
                  </div>

                  <div className="w-full border border-black flex flex-col mt-auto">
                    <div className="h-[92px]" />
                    <div className="bg-[#EAEAEA] border-t border-black text-center text-[8.5px] font-semibold py-0.5">
                      Right Thumbmark
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscribed and Sworn */}
              <div className="p-2.5 border-b border-black text-center space-y-2">
                <p className="text-[9px]">
                  SUBSCRIBED AND SWORN to before me this{' '}
                  <span className="inline-block w-48 border-b border-black" />, affiant exhibiting
                  his/her validly issued government ID as indicated above.
                </p>
                <div className="max-w-xs mx-auto border border-black">
                  <div className="h-12 flex items-center justify-center text-[8px] italic text-zinc-400">
                    (e-signature/digital certificate except for notary public)
                  </div>
                  <div className="bg-[#EAEAEA] border-t border-black py-0.5 font-semibold text-[9px]">
                    Person Administering Oath
                  </div>
                </div>
              </div>

              <div className="text-right italic text-[8.5px] px-2 py-0.5">
                CS FORM 212 (Revised 2026), Page 4 of 4
              </div>
            </div>
          )}

          {/* ================================================================
              CONTINUATION SHEETS (C5–C11)
              ================================================================ */}
          {showCont && (
            <div className="pds-sheet-page bg-white shadow-2xl border-2 border-black p-3 space-y-4">
              <div className="bg-[#808080] text-white font-bold italic text-[11px] px-2 py-1 border border-black flex items-center justify-between">
                <span>CS FORM 212 (REVISED 2026) — CONTINUATION SHEETS (C5 TO C11)</span>
                <span className="text-[9px] font-normal not-italic">
                  Included automatically in Excel workbook tabs C5–C11
                </span>
              </div>

              {overflowCount === 0 && (
                <p className="text-center text-zinc-500 italic py-4 text-xs">
                  All current employee records fit on Pages 1–3. Blank continuation worksheets
                  (C5–C11) are still included in the exported Excel (.xlsx) file to match the
                  official CSC workbook.
                </p>
              )}

              {/* C5: L&D Continuation */}
              {(activeSheet === 'continuation' || doc.trainings_c5.length > 0) && (
                <div>
                  <div className="bg-[#EAEAEA] border border-black px-2 py-1 font-bold text-[9.5px]">
                    SHEET C5 — LEARNING AND DEVELOPMENT (Continuation) ({doc.trainings_c5.length})
                  </div>
                  <table className="w-full border-collapse border border-t-0 border-black text-[8.5px]">
                    <tbody>
                      {(doc.trainings_c5.length > 0 ? doc.trainings_c5 : [null]).map((tr, idx) => (
                        <tr key={idx} className="border-b border-black h-[20px]">
                          <td className="border-r border-black px-1.5 font-bold w-[40%]">
                            {tr ? tr.title : '— No overflow L&D rows —'}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[12%]">
                            {tr?.date_from ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[12%]">
                            {tr?.date_to ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[8%]">
                            {tr?.hours ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[10%]">
                            {tr?.ld_type ?? ''}
                          </td>
                          <td className="px-1.5 w-[18%]">{tr?.sponsored_by ?? ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* C6: Work Experience Continuation */}
              {(activeSheet === 'continuation' || doc.work_c6.length > 0) && (
                <div>
                  <div className="bg-[#EAEAEA] border border-black px-2 py-1 font-bold text-[9.5px]">
                    SHEET C6 — WORK EXPERIENCE (Continuation) ({doc.work_c6.length})
                  </div>
                  <table className="w-full border-collapse border border-t-0 border-black text-[8.5px]">
                    <tbody>
                      {(doc.work_c6.length > 0 ? doc.work_c6 : [null]).map((w, idx) => (
                        <tr key={idx} className="border-b border-black h-[20px]">
                          <td className="border-r border-black px-1 text-center w-[10%]">
                            {w?.from ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[10%]">
                            {w?.to ?? ''}
                          </td>
                          <td className="border-r border-black px-1.5 font-bold w-[26%]">
                            {w ? w.position_title : '— No overflow Work Experience rows —'}
                          </td>
                          <td className="border-r border-black px-1.5 w-[26%]">
                            {w?.department_company ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-right w-[10%]">
                            {w?.monthly_salary ?? ''}
                          </td>
                          <td className="border-r border-black px-1 text-center w-[8%]">
                            {w?.salary_grade_step ?? ''}
                          </td>
                          <td className="px-1 text-center w-[10%]">{w?.appointment_status ?? ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* C7..C11 summary */}
              {(activeSheet === 'continuation' ||
                doc.children_c7.length > 0 ||
                doc.education_c8.length > 0 ||
                doc.eligibilities_c9.length > 0 ||
                doc.voluntary_c10.length > 0 ||
                doc.other_c11.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[8.5px]">
                  <div className="border border-black p-2">
                    <strong>C7 — Children Continuation:</strong>{' '}
                    {doc.children_c7.length > 0
                      ? doc.children_c7.map((c) => `${ c.full_name } (${ c.birth_date_dmy })`).join(', ')
                      : 'None'}
                  </div>
                  <div className="border border-black p-2">
                    <strong>C8 — Education Continuation:</strong>{' '}
                    {doc.education_c8.length > 0
                      ? doc.education_c8
                          .map((e) => `${ e.level_label }: ${ e.school_name } (${ e.degree_course })`)
                          .join('; ')
                      : 'None'}
                  </div>
                  <div className="border border-black p-2">
                    <strong>C9 — Eligibility Continuation:</strong>{' '}
                    {doc.eligibilities_c9.length > 0
                      ? doc.eligibilities_c9.map((e) => e.title).join('; ')
                      : 'None'}
                  </div>
                  <div className="border border-black p-2">
                    <strong>C10 / C11 — Voluntary &amp; Other Continuation:</strong>{' '}
                    {doc.voluntary_c10.length + doc.other_c11.length > 0
                      ? `${ doc.voluntary_c10.length } voluntary, ${ doc.other_c11.length } other`
                      : 'None'}
                  </div>
                </div>
              )}

              <div className="text-right italic text-[8.5px]">CS FORM 212 (Revised 2026)</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
