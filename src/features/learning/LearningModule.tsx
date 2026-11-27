import React, { useState } from 'react';
import { Plus, Printer } from 'lucide-react';
import type {
  ModuleRouteKey,
  SpeakerItem,
  TrainingScheduleItem,
  TrainingTitleItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { FormField } from '../../components/ui/FormField';
import { Modal } from '../../components/ui/Modal';

interface LearningModuleProps {
  route: ModuleRouteKey;
  trainingTitles: TrainingTitleItem[];
  speakers: SpeakerItem[];
  schedules: TrainingScheduleItem[];
  onAddTrainingTitle: (title: string, objectives: string) => void;
}

export const LearningModule: React.FC<LearningModuleProps> = ({
  route,
  trainingTitles,
  speakers,
  schedules,
  onAddTrainingTitle,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [objectives, setObjectives] = useState('');

  if (route === 'lnd-training-titles') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">List of Training</h1>
          <p className="text-sm text-zinc-500">Course catalog & learning objectives (`training_titles`)</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={trainingTitles}
            searchPlaceholder="Search training title..."
            searchFilter={(r, q) => `${r.title} ${r.objectives}`.toLowerCase().includes(q)}
            toolbarRight={
              <Button size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
                Add Course
              </Button>
            }
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'title', header: 'Course Title', render: (r) => <span className="font-bold text-zinc-900">{r.title}</span> },
              { key: 'obj', header: 'Objectives', render: (r) => r.objectives },
            ]}
          />
        </div>

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add Training Course"
          footer={
            <>
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!title.trim()) return;
                  onAddTrainingTitle(title.toUpperCase(), objectives);
                  setTitle('');
                  setObjectives('');
                  setModalOpen(false);
                }}
              >
                Save Course
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <FormField label="Training Title" value={title} onChange={setTitle} />
            <FormField label="Course Objectives" type="textarea" value={objectives} onChange={setObjectives} />
          </div>
        </Modal>
      </div>
    );
  }

  if (route === 'lnd-speakers') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">Resource Speakers</h1>
          <p className="text-sm text-zinc-500">Internal BIR lecturers & external subject-matter experts</p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
          <DataTable
            data={speakers}
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'name', header: 'Speaker Name', render: (r) => <span className="font-bold text-zinc-900">{r.speaker_name}</span> },
              { key: 'aff', header: 'Office / Agency', render: (r) => r.affiliation },
              {
                key: 'type',
                header: 'Type',
                align: 'center',
                render: (r) => (
                  <Badge variant={r.employee_id ? 'navy' : 'info'}>
                    {r.employee_id ? 'BIR Internal' : 'External'}
                  </Badge>
                ),
              },
              { key: 'st', header: 'Status', align: 'center', render: (r) => <Badge variant="approved">{r.status}</Badge> },
            ]}
          />
        </div>
      </div>
    );
  }

  const headerMap: Record<string, string> = {
    'lnd-training-schedule': 'Training Schedule',
    'lnd-employee-training': 'Employee Training Attended',
    'lnd-rrso-batch': 'RRSO Training Batches',
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">
          {headerMap[route] ?? 'Learning & Development'}
        </h1>
        <p className="text-sm text-zinc-500">Regional Revenue Special Order (RRSO) schedules & attendees</p>
      </div>

      <div className="rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card">
        <DataTable
          data={schedules}
          searchPlaceholder="Filter RRSO or program title..."
          searchFilter={(r, q) => `${r.title} ${r.rrso_no} ${r.venue}`.toLowerCase().includes(q)}
          toolbarRight={
            <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
              Print RRSO / TCR
            </Button>
          }
          columns={[
            { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
            { key: 'rrso', header: 'RRSO No.', render: (r) => <Badge variant="navy">{r.rrso_no}</Badge> },
            { key: 'title', header: 'Program Title', render: (r) => <span className="font-bold text-zinc-900">{r.title}</span> },
            { key: 'dt', header: 'Schedule', render: (r) => r.date_time },
            { key: 'venue', header: 'Venue', render: (r) => r.venue },
            { key: 'att', header: 'Attendees', align: 'center', render: (r) => `${r.attendees_count} pax` },
          ]}
        />
      </div>
    </div>
  );
};
