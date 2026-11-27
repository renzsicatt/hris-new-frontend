import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { MAIN_WINDOW_NAV } from '../../config/navigation';
import type {
  BasicFileTabKey,
  Designation,
  LookupItem,
  ModuleRouteKey,
  Office,
  PositionItem,
  Section,
  SystemDialogKey,
  SystemUserRecord,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { FormField } from '../../components/ui/FormField';
import { Modal } from '../../components/ui/Modal';

interface SystemModalsProps {
  activeDialog: SystemDialogKey;
  onClose: () => void;
  offices: Office[];
  sections: Section[];
  positions: PositionItem[];
  designations: Designation[];
  educations: LookupItem[];
  eligibilities: LookupItem[];
  users: SystemUserRecord[];
  onAddOffice: (name: string, acronym: string) => void;
  onToggleUserModule: (userId: number, route: ModuleRouteKey) => void;
}

const BASIC_DRAWER_ITEMS: { key: BasicFileTabKey; label: string }[] = [
  { key: 'office', label: 'Offices & RDOs' },
  { key: 'section', label: 'Sections' },
  { key: 'position', label: 'Positions' },
  { key: 'designation', label: 'Designations' },
  { key: 'education', label: 'Education Courses' },
  { key: 'eligibility', label: 'Eligibilities' },
];

export const SystemModals: React.FC<SystemModalsProps> = ({
  activeDialog,
  onClose,
  offices,
  sections,
  positions,
  designations,
  educations,
  eligibilities,
  users,
  onAddOffice,
  onToggleUserModule,
}) => {
  const [basicTab, setBasicTab] = useState<BasicFileTabKey>('office');
  const [newOfficeName, setNewOfficeName] = useState('');
  const [newOfficeAcronym, setNewOfficeAcronym] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number>(users[0]?.id ?? 1);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passSaved, setPassSaved] = useState(false);

  if (activeDialog === 'basic-files') {
    return (
      <Modal
        open
        onClose={onClose}
        title="Basic Files Maintenance"
        subtitle="Normalized lookup tables with integer primary keys (`id`)"
        maxWidthClass="max-w-5xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[400px]">
          <div className="md:col-span-3 rounded-xl bg-zinc-50 border border-zinc-200/80 p-2 space-y-1 h-fit">
            {BASIC_DRAWER_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setBasicTab(item.key)}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all ${
                  basicTab === item.key
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="md:col-span-9 space-y-4">
            {basicTab === 'office' && (
              <>
                <div className="flex flex-wrap items-end gap-3 rounded-xl bg-zinc-50 p-4 border border-zinc-200/80">
                  <FormField
                    label="New Office / Division Name"
                    value={newOfficeName}
                    onChange={setNewOfficeName}
                    className="flex-1 min-w-[200px]"
                  />
                  <FormField
                    label="Acronym"
                    value={newOfficeAcronym}
                    onChange={setNewOfficeAcronym}
                    className="w-28"
                  />
                  <Button
                    icon={Plus}
                    onClick={() => {
                      if (!newOfficeName.trim()) return;
                      onAddOffice(newOfficeName.toUpperCase(), newOfficeAcronym.toUpperCase());
                      setNewOfficeName('');
                      setNewOfficeAcronym('');
                    }}
                  >
                    Add Office
                  </Button>
                </div>
                <DataTable
                  data={offices}
                  columns={[
                    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                    { key: 'acr', header: 'Acronym', render: (r) => <Badge variant="navy">{r.acronym}</Badge> },
                    { key: 'name', header: 'Office Name', render: (r) => <span className="font-semibold text-zinc-900">{r.name}</span> },
                  ]}
                />
              </>
            )}

            {basicTab === 'section' && (
              <DataTable
                data={sections}
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'off', header: 'Office FK', render: (r) => <Badge variant="neutral">office_id #{r.office_id}</Badge> },
                  { key: 'name', header: 'Section Name', render: (r) => <span className="font-semibold text-zinc-900">{r.name}</span> },
                  { key: 'acr', header: 'Acronym', render: (r) => r.acronym },
                ]}
              />
            )}

            {basicTab === 'position' && (
              <DataTable
                data={positions}
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'item', header: 'Item No.', render: (r) => <Badge variant="navy">{r.item_number}</Badge> },
                  { key: 'title', header: 'Position Title', render: (r) => <span className="font-semibold text-zinc-900">{r.title}</span> },
                  { key: 'sg', header: 'SG', align: 'center', render: (r) => r.salary_grade },
                ]}
              />
            )}

            {basicTab === 'designation' && (
              <DataTable
                data={designations}
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'title', header: 'Designation', render: (r) => <span className="font-semibold text-zinc-900">{r.title}</span> },
                  { key: 'fk', header: 'Relations', render: (r) => `office_id #${r.office_id} • section_id #${r.section_id}` },
                ]}
              />
            )}

            {basicTab === 'education' && (
              <DataTable
                data={educations}
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'name', header: 'Degree / Course', render: (r) => <span className="font-semibold text-zinc-900">{r.name}</span> },
                ]}
              />
            )}

            {basicTab === 'eligibility' && (
              <DataTable
                data={eligibilities}
                columns={[
                  { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
                  { key: 'code', header: 'Code', render: (r) => <Badge variant="info">{r.code}</Badge> },
                  { key: 'name', header: 'Eligibility', render: (r) => <span className="font-semibold text-zinc-900">{r.name}</span> },
                ]}
              />
            )}
          </div>
        </div>
      </Modal>
    );
  }

  if (activeDialog === 'users' || activeDialog === 'position-rights') {
    return (
      <Modal
        open
        onClose={onClose}
        title={activeDialog === 'users' ? 'System User Accounts' : 'Position Rights'}
        subtitle="Normalized `users` & `roles` records"
        maxWidthClass="max-w-3xl"
      >
        <DataTable
          data={users}
          columns={[
            { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
            { key: 'name', header: 'Full Name', render: (r) => <span className="font-bold text-zinc-900">{r.full_name}</span> },
            { key: 'user', header: 'Username', render: (r) => <span className="font-mono text-xs">{r.username}</span> },
            { key: 'role', header: 'Role', render: (r) => <Badge variant="info">{r.position_role}</Badge> },
            {
              key: 'st',
              header: 'Status',
              align: 'center',
              render: (r) => <Badge variant="approved">{r.is_active ? 'Active' : 'Locked'}</Badge>,
            },
          ]}
        />
      </Modal>
    );
  }

  if (activeDialog === 'user-rights') {
    const selectedUser = users.find((u) => u.id === selectedUserId) ?? users[0];
    const moduleRows = MAIN_WINDOW_NAV.map((g) => ({
      id: g.id,
      label: g.label,
      routeKey: (g.route ?? g.children?.[0]?.key ?? 'dashboard') as ModuleRouteKey,
    }));

    return (
      <Modal
        open
        onClose={onClose}
        title="User Rights & Module Permissions"
        subtitle="Integer-PK `user_module_permissions` access matrix"
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <FormField
            label="User Account"
            type="select"
            value={selectedUserId}
            options={users.map((u) => ({
              value: u.id,
              label: `#${u.id} — ${u.full_name} (${u.username})`,
            }))}
            onChange={(v) => setSelectedUserId(Number(v))}
          />

          <DataTable
            data={moduleRows}
            pageSize={10}
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-zinc-400">#{r.id}</span> },
              { key: 'lbl', header: 'Module', render: (r) => <span className="font-semibold text-zinc-900">{r.label}</span> },
              {
                key: 'allow',
                header: 'Access',
                align: 'center',
                render: (r) => {
                  const allowed = selectedUser.allowed_modules.includes(r.routeKey);
                  return (
                    <button
                      type="button"
                      onClick={() => onToggleUserModule(selectedUser.id, r.routeKey)}
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                        allowed ? 'bg-teal-600' : 'bg-zinc-300'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          allowed ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  );
                },
              },
            ]}
          />
        </div>
      </Modal>
    );
  }

  if (activeDialog === 'change-password') {
    return (
      <Modal
        open
        onClose={onClose}
        title="Change Password"
        subtitle="Update account security credentials"
        footer={
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setPassSaved(true);
                setOldPass('');
                setNewPass('');
                window.setTimeout(() => {
                  setPassSaved(false);
                  onClose();
                }, 900);
              }}
            >
              Update Password
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {passSaved && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700">
              Password updated!
            </div>
          )}
          <FormField
            label="Current Password"
            placeholder="••••••••"
            value={oldPass}
            onChange={setOldPass}
          />
          <FormField
            label="New Password"
            placeholder="••••••••"
            value={newPass}
            onChange={setNewPass}
          />
        </div>
      </Modal>
    );
  }

  return null;
};
