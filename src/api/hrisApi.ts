import type {
  ApplicantRecord,
  Designation,
  EmployeeProfileDetail,
  EmployeeRecord,
  HolidayCalendarItem,
  IpcrRecord,
  LookupItem,
  ModuleRouteKey,
  Office,
  OpcrRecord,
  PlantillaRow,
  PositionItem,
  RewardRecognitionItem,
  Section,
  SpeakerItem,
  SystemParameter,
  SystemUserRecord,
  TrainingScheduleItem,
  TrainingTitleItem,
  WorkScheduleItem,
} from '../types/hris';

export interface BootstrapPayload {
  parameters: SystemParameter;
  offices: Office[];
  sections: Section[];
  positions: PositionItem[];
  designations: Designation[];
  educations: LookupItem[];
  eligibilities: LookupItem[];
  work_schedules: WorkScheduleItem[];
  employees: EmployeeRecord[];
  plantilla: PlantillaRow[];
  applicants: ApplicantRecord[];
  training_titles: TrainingTitleItem[];
  speakers: SpeakerItem[];
  training_schedules: TrainingScheduleItem[];
  ipcr: IpcrRecord[];
  opcr: OpcrRecord[];
  rewards: RewardRecognitionItem[];
  holidays: HolidayCalendarItem[];
  users: SystemUserRecord[];
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${url}`);
  }
  return res.json() as Promise<T>;
}

export const hrisApi = {
  bootstrap: () => requestJson<BootstrapPayload>('/api/bootstrap'),

  getEmployee: (id: number) =>
    requestJson<{ data: EmployeeProfileDetail }>(`/api/employees/${id}`),

  createEmployee: (record: EmployeeProfileDetail | EmployeeRecord) =>
    requestJson<{ data: EmployeeProfileDetail }>('/api/employees', {
      method: 'POST',
      body: JSON.stringify(record),
    }),

  updateEmployee: (id: number, record: EmployeeProfileDetail | EmployeeRecord) =>
    requestJson<{ data: EmployeeProfileDetail }>(`/api/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(record),
    }),

  importEmployees: (records: Partial<EmployeeProfileDetail>[]) =>
    requestJson<{ imported_count: number; skipped_count: number; data: EmployeeRecord[] }>(
      '/api/employees/import',
      {
        method: 'POST',
        body: JSON.stringify({ records }),
      },
    ),

  deleteEmployee: (id: number) =>
    requestJson<{ deleted: boolean }>(`/api/employees/${id}`, {
      method: 'DELETE',
    }),

  reassignEmployee: (id: number, office_id: number, designation_id: number) =>
    requestJson<{ data: EmployeeRecord }>(`/api/employees/${id}/reassign`, {
      method: 'POST',
      body: JSON.stringify({ office_id, designation_id }),
    }),

  createOffice: (name: string, acronym: string) =>
    requestJson<{ data: Office }>('/api/offices', {
      method: 'POST',
      body: JSON.stringify({ name, acronym }),
    }),

  publishPosition: (id: number) =>
    requestJson<{
      data: {
        position_id: number;
        publication_status: PositionItem['publication_status'];
        last_publication_date: string;
      };
    }>(`/api/positions/${id}/publish`, { method: 'POST' }),

  createApplicant: (payload: Omit<ApplicantRecord, 'id'>) =>
    requestJson<{ data: ApplicantRecord }>('/api/applicants', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  advanceApplicant: (id: number, stage: ApplicantRecord['stage']) =>
    requestJson<{ data: { id: number; stage: ApplicantRecord['stage'] } }>(
      `/api/applicants/${id}/stage`,
      {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      },
    ),

  createTrainingTitle: (title: string, objectives: string) =>
    requestJson<{ data: TrainingTitleItem }>('/api/training-titles', {
      method: 'POST',
      body: JSON.stringify({ title, objectives }),
    }),

  toggleUserModule: (userId: number, route_key: ModuleRouteKey) =>
    requestJson<{ data: { user_id: number; allowed_modules: ModuleRouteKey[] } }>(
      `/api/users/${userId}/toggle-module`,
      {
        method: 'POST',
        body: JSON.stringify({ route_key }),
      },
    ),
};
