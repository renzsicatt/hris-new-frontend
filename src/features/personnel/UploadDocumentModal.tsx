import React, { useEffect, useRef, useState } from 'react';
import { FileText, ImagePlus, Trash2 } from 'lucide-react';
import type { EmployeeDocumentRow } from '../../types/hris';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { Modal } from '../../components/ui/Modal';

interface UploadDocumentModalProps {
  open: boolean;
  mode: 'add' | 'edit' | 'view';
  initialDoc: EmployeeDocumentRow | null;
  onClose: () => void;
  onSave: (doc: EmployeeDocumentRow) => void;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  open,
  mode,
  initialDoc,
  onClose,
  onSave,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [docName, setDocName] = useState('');
  const [origFileName, setOrigFileName] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [fileData, setFileData] = useState('');
  const [filePath, setFilePath] = useState('');

  useEffect(() => {
    if (!open) return;
    setDocName(initialDoc?.document_name ?? '');
    setOrigFileName(initialDoc?.original_file_name ?? '');
    setMimeType(initialDoc?.mime_type ?? '');
    setFileData(initialDoc?.file_data ?? '');
    setFilePath(initialDoc?.file_path ?? '');
  }, [open, initialDoc]);

  const viewOnly = mode === 'view';

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOrigFileName(file.name);
    setMimeType(file.type || 'application/octet-stream');
    setFilePath(file.name);
    if (!docName.trim()) {
      setDocName(file.name.replace(/\.[^/.]+$/, '').toUpperCase());
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        mode === 'add'
          ? 'Upload 201 Personnel Document'
          : mode === 'edit'
            ? 'Edit Personnel Document'
            : `Document Preview — ${docName || '201 Attachment'}`
      }
      subtitle="Mirrors UploadDocument_Win (201 Digital Folder Attachment)"
      maxWidthClass="max-w-lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {viewOnly ? 'Close' : 'Exit'}
          </Button>
          {!viewOnly && (
            <Button
              variant="success"
              onClick={() => {
                if (!docName.trim()) return;
                onSave({
                  id: initialDoc?.id ?? Date.now(),
                  document_name: docName.trim(),
                  original_file_name: origFileName || `${docName.trim()}.jpg`,
                  file_path: filePath || `storage/personnel/${docName.trim()}`,
                  mime_type: mimeType || 'image/jpeg',
                  file_data: fileData,
                });
                onClose();
              }}
            >
              Save Document
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {!viewOnly && (
          <FormField
            label="Document Name"
            placeholder="e.g. CSC_ELIGIBILITY_CERTIFICATE, DIPLOMA, MARRIAGE_CONTRACT"
            value={docName}
            onChange={setDocName}
          />
        )}

        {!viewOnly && (
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={handleFilePick}
            />
            <Button
              size="sm"
              variant="outline"
              icon={ImagePlus}
              onClick={() => fileRef.current?.click()}
            >
              Select Image / File
            </Button>
            {fileData && (
              <Button
                size="sm"
                variant="ghost"
                icon={Trash2}
                className="text-rose-600 hover:bg-rose-50"
                onClick={() => {
                  setFileData('');
                  setOrigFileName('');
                }}
              >
                Remove
              </Button>
            )}
          </div>
        )}

        <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-4 min-h-[220px] flex flex-col items-center justify-center text-center">
          {fileData && fileData.startsWith('data:image') ? (
            <img
              src={fileData}
              alt={docName}
              className="max-h-60 rounded-lg object-contain border border-zinc-200 bg-white"
            />
          ) : origFileName || filePath ? (
            <div className="space-y-2">
                <div className="mx-auto h-12 w-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                  <FileText className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold text-zinc-800">{origFileName || docName}</p>
                <p className="text-[11px] font-mono text-zinc-500">{filePath}</p>
              </div>
              ) : (
              <p className="text-xs text-zinc-400">
                No image or document selected yet. Click &ldquo;Select Image / File&rdquo; above.
              </p>
          )}
            </div>
      </div>
    </Modal>
  );
};
