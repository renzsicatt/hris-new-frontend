import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { EmployeeProfileDetail } from '../../types/hris';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

interface BulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (records: Partial<EmployeeProfileDetail>[]) => Promise<{
    imported_count: number;
    skipped_count: number;
  }>;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ open, onClose, onImport }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [parsedRows, setParsedRows] = useState<Partial<EmployeeProfileDetail>[]>([]);
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState<{ imported: number; skipped: number } | null>(null);

  const downloadTemplate = () => {
    const csv = [
      'employee_no,surname,first_name,middle_name,sex,birth_date,birth_place,civil_status,blood_type,bir_email,tin,gsis,pagibig,philhealth,sss,landbank_account',
      '7B-06101,CRUZ,ANNA MARIE,LOPEZ,F,1997-05-14,PASIG CITY,SINGLE,O+,anna.cruz@bir.gov.ph,123-000-111,2004112233,1210-1122-3344,19-11223344-5,34-1122334-1,1615-7711-09',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BIR_Personnel_Upload_Template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setSummary(null);
    const text = await file.text();

    if (file.name.toLowerCase().endsWith('.json')) {
      try {
        const json = JSON.parse(text);
        const arr = Array.isArray(json) ? json : json.records ?? [];
        setParsedRows(arr);
      } catch {
        setParsedRows([]);
      }
      return;
    }

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setParsedRows([]);
      return;
    }

    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    const rows: Partial<EmployeeProfileDetail>[] = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? '';
      });
      return {
        employee_no: obj.employee_no || obj.EmployeeNo || '',
        surname: (obj.surname || obj.Surname || '').toUpperCase(),
        first_name: (obj.first_name || obj.FirstName || '').toUpperCase(),
        middle_name: (obj.middle_name || obj.MiddleName || '').toUpperCase(),
        sex: ((obj.sex || obj.Sex || 'M').toUpperCase() === 'F' ? 'F' : 'M') as 'M' | 'F',
        birth_date: obj.birth_date || obj.DateOfBirth || '1995-01-01',
        birth_place: obj.birth_place || obj.PlaceOfBirth || 'METRO MANILA',
        civil_status: obj.civil_status || obj.CivilStatus || 'SINGLE',
        blood_type: obj.blood_type || obj.BloodType || 'O+',
        bir_email: obj.bir_email || obj.BIREmailAddress || '',
        tin: obj.tin || obj.TIN || '',
        gsis: obj.gsis || obj.GSIS || '',
        pagibig: obj.pagibig || obj.PagIbig || '',
        philhealth: obj.philhealth || obj.Philhealth || '',
        sss: obj.sss || obj.SSS || '',
        landbank_account: obj.landbank_account || obj.LandBankAccount || '',
      };
    });

    setParsedRows(rows.filter((r) => r.employee_no && r.surname && r.first_name));
  };

  const runImport = async () => {
    if (parsedRows.length === 0) return;
    setUploading(true);
    setProgress(35);
    try {
      const res = await onImport(parsedRows);
      setProgress(100);
      setSummary({ imported: res.imported_count, skipped: res.skipped_count });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bulk Upload Personnel Dataset"
      subtitle="Mirrors Personnel_PageView UPLOAD batch worker (skips existing Employee No. duplicates)"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="success"
            icon={Upload}
            disabled={parsedRows.length === 0 || uploading}
            onClick={runImport}
          >
            {uploading ? 'Importing...' : `Import ${parsedRows.length} Personnel`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-50 p-3.5 border border-zinc-200/80">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-xs font-bold text-zinc-800">CSV / JSON Multi-Record Batch Import</p>
              <p className="text-[11px] text-zinc-500">
                Upload a `.csv` or `.json` file containing `employee_no`, `surname`, `first_name`, and 201 fields.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" icon={Download} onClick={downloadTemplate}>
            Template CSV
          </Button>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-white px-4 py-6 text-center transition-colors"
          >
            <Upload className="h-6 w-6 text-zinc-400 mx-auto mb-1.5" />
            <p className="text-xs font-bold text-zinc-800">
              {fileName || 'Click to choose Personnel .CSV or .JSON file'}
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {parsedRows.length > 0
                ? `${parsedRows.length} valid personnel row(s) ready to import`
                : 'Existing employee numbers are automatically skipped'}
            </p>
          </button>
        </div>

        {(uploading || progress > 0) && (
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            {summary && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Imported <strong>{summary.imported}</strong> new employee(s) • Skipped{' '}
                  <strong>{summary.skipped}</strong> existing duplicate(s).
                </span>
              </div>
            )}
          </div>
        )}

        {parsedRows.length > 0 && (
          <div className="max-h-48 overflow-y-auto rounded-xl border border-zinc-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
                <tr>
                  <th className="px-3 py-2">Employee No.</th>
                  <th className="px-3 py-2">Surname</th>
                  <th className="px-3 py-2">First Name</th>
                  <th className="px-3 py-2">Sex</th>
                  <th className="px-3 py-2">BIR Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {parsedRows.slice(0, 15).map((r, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-1.5 font-mono font-semibold text-blue-700">{r.employee_no}</td>
                    <td className="px-3 py-1.5 font-semibold text-zinc-800">{r.surname}</td>
                    <td className="px-3 py-1.5 text-zinc-700">{r.first_name}</td>
                    <td className="px-3 py-1.5 text-zinc-600">{r.sex}</td>
                    <td className="px-3 py-1.5 text-zinc-500">{r.bir_email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};
