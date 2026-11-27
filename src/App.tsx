import React, { useEffect, useState } from 'react';
import { hrisApi } from './api/hrisApi';
import { MainWindow } from './components/layout/MainWindow';
import {
  CURRENT_DESKTOP_USER,
  INITIAL_APPLICANTS,
  INITIAL_DESIGNATIONS,
  INITIAL_EDUCATIONS,
  INITIAL_ELIGIBILITIES,
  INITIAL_EMPLOYEES,
  INITIAL_HOLIDAYS,
  INITIAL_IPCR,
  INITIAL_OFFICES,
  INITIAL_OPCR,
  INITIAL_PLANTILLA,
  INITIAL_POSITIONS,
  INITIAL_REWARDS,
  INITIAL_SECTIONS,
  INITIAL_SPEAKERS,
  INITIAL_TRAINING_SCHEDULES,
  INITIAL_TRAINING_TITLES,
  INITIAL_USERS,
  INITIAL_WORK_SCHEDULES,
  SYSTEM_PARAMETERS,
} from './data/mockHrisData';
import { Dashboard2View } from './features/dashboard/Dashboard2View';
import { LearningModule } from './features/learning/LearningModule';
import { OrganizationModule } from './features/organization/OrganizationModule';
import { PerformanceRewardsModule } from './features/performance/PerformanceRewardsModule';
import { PersonnelModule } from './features/personnel/PersonnelModule';
import { buildProfileDetailFromRecord } from './features/personnel/personnelHelpers';
import { RecruitmentModule } from './features/recruitment/RecruitmentModule';
import { SystemModals } from './features/system/SystemModals';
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
  SystemDialogKey,
  SystemParameter,
  SystemUserRecord,
  TrainingScheduleItem,
  TrainingTitleItem,
  WorkScheduleItem,
} from './types/hris';

export const App: React.FC = () => {
  const [activeRoute, setActiveRoute] = useState<ModuleRouteKey>('dashboard');
  const [activeDialog, setActiveDialog] = useState<SystemDialogKey>(null);

  const [params, setParams] = useState<SystemParameter>(SYSTEM_PARAMETERS);
  const [offices, setOffices] = useState<Office[]>(INITIAL_OFFICES);
  const [sections, setSections] = useState<Section[]>(INITIAL_SECTIONS);
  const [positions, setPositions] = useState<PositionItem[]>(INITIAL_POSITIONS);
  const [designations, setDesignations] = useState<Designation[]>(INITIAL_DESIGNATIONS);
  const [educations, setEducations] = useState<LookupItem[]>(INITIAL_EDUCATIONS);
  const [eligibilities, setEligibilities] = useState<LookupItem[]>(INITIAL_ELIGIBILITIES);
  const [workSchedules, setWorkSchedules] = useState<WorkScheduleItem[]>(INITIAL_WORK_SCHEDULES);
  const [employees, setEmployees] = useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [localProfileCache, setLocalProfileCache] = useState<Record<number, EmployeeProfileDetail>>(
    {},
  );
  const [plantilla, setPlantilla] = useState<PlantillaRow[]>(INITIAL_PLANTILLA);
  const [applicants, setApplicants] = useState<ApplicantRecord[]>(INITIAL_APPLICANTS);
  const [trainingTitles, setTrainingTitles] = useState<TrainingTitleItem[]>(INITIAL_TRAINING_TITLES);
  const [speakers, setSpeakers] = useState<SpeakerItem[]>(INITIAL_SPEAKERS);
  const [schedules, setSchedules] = useState<TrainingScheduleItem[]>(INITIAL_TRAINING_SCHEDULES);
  const [ipcr, setIpcr] = useState<IpcrRecord[]>(INITIAL_IPCR);
  const [opcr, setOpcr] = useState<OpcrRecord[]>(INITIAL_OPCR);
  const [rewards, setRewards] = useState<RewardRecognitionItem[]>(INITIAL_REWARDS);
  const [holidays, setHolidays] = useState<HolidayCalendarItem[]>(INITIAL_HOLIDAYS);
  const [users, setUsers] = useState<SystemUserRecord[]>(INITIAL_USERS);

  useEffect(() => {
    hrisApi
      .bootstrap()
      .then((data) => {
        setParams(data.parameters);
        setOffices(data.offices);
        setSections(data.sections);
        setPositions(data.positions);
        setDesignations(data.designations);
        setEducations(data.educations);
        setEligibilities(data.eligibilities);
        if (data.work_schedules?.length) {
          setWorkSchedules(data.work_schedules);
        }
        setEmployees(data.employees);
        setPlantilla(data.plantilla);
        setApplicants(data.applicants);
        setTrainingTitles(data.training_titles);
        setSpeakers(data.speakers);
        setSchedules(data.training_schedules);
        setIpcr(data.ipcr);
        setOpcr(data.opcr);
        setRewards(data.rewards);
        setHolidays(data.holidays);
        setUsers(data.users);
      })
      .catch(() => {
        // Gracefully keep local seeded state when API server is offline
      });
  }, []);

  const handleLoadEmployeeDetail = async (row: EmployeeRecord): Promise<EmployeeProfileDetail> => {
    try {
      const res = await hrisApi.getEmployee(row.id);
      setLocalProfileCache((prev) => ({ ...prev, [row.id]: res.data }));
      return res.data;
    } catch {
      return localProfileCache[row.id] ?? buildProfileDetailFromRecord(row, positions);
    }
  };

  const handleSaveEmployee = async (profile: EmployeeProfileDetail, isNew: boolean) => {
    try {
      const res = isNew
        ? await hrisApi.createEmployee(profile)
        : await hrisApi.updateEmployee(profile.id, profile);
      const saved = res.data;
      setLocalProfileCache((prev) => ({ ...prev, [saved.id]: saved }));
      setEmployees((prev) =>
        isNew ? [saved, ...prev] : prev.map((e) => (e.id === saved.id ? saved : e)),
      );
    } catch {
      setLocalProfileCache((prev) => ({ ...prev, [profile.id]: profile }));
      setEmployees((prev) =>
        isNew ? [profile, ...prev] : prev.map((e) => (e.id === profile.id ? profile : e)),
      );
    }
  };

  const handleImportEmployees = async (records: Partial<EmployeeProfileDetail>[]) => {
    try {
      const res = await hrisApi.importEmployees(records);
      setEmployees(res.data);
      return { imported_count: res.imported_count, skipped_count: res.skipped_count };
    } catch {
      let imported = 0;
      let skipped = 0;
      const nextList = [...employees];
      records.forEach((r) => {
        if (!r.employee_no || nextList.some((e) => e.employee_no === r.employee_no)) {
          skipped++;
          return;
        }
        const nextId = Math.max(0, ...nextList.map((e) => e.id)) + 1;
        nextList.unshift({
          id: nextId,
          employee_no: r.employee_no,
          surname: r.surname ?? 'UNKNOWN',
          first_name: r.first_name ?? 'UNKNOWN',
          middle_name: r.middle_name ?? '',
          name_extension: '',
          sex: r.sex ?? 'M',
          age: 25,
          birth_date: r.birth_date ?? '1998-01-01',
          birth_place: r.birth_place ?? 'METRO MANILA',
          civil_status: r.civil_status ?? 'SINGLE',
          blood_type: r.blood_type ?? 'O+',
          contact_no: '',
          bir_email: r.bir_email ?? '',
          tin: r.tin ?? '',
          gsis: r.gsis ?? '',
          pagibig: r.pagibig ?? '',
          philhealth: r.philhealth ?? '',
          sss: r.sss ?? '',
          landbank_account: r.landbank_account ?? '',
          position_id: positions[0]?.id ?? 1,
          position_title: positions[0]?.title ?? 'ADMINISTRATIVE ASSISTANT III',
          salary_grade: positions[0]?.salary_grade ?? 'SG-9',
          item_number: positions[0]?.item_number ?? 'BIRB-ADAS3-38-2019',
          office_id: offices[0]?.id ?? 1,
          office_name: offices[0]?.name ?? 'OFFICE OF THE REGIONAL DIRECTOR',
          section_id: 1,
          designation_id: 1,
          designation_title: 'STAFF',
          date_entered_bir: new Date().toISOString().slice(0, 10),
          date_assigned: new Date().toISOString().slice(0, 10),
          date_last_promoted: new Date().toISOString().slice(0, 10),
          education_summary: '',
          eligibility_summary: '',
          residential_address: '',
          permanent_address: '',
          is_separated: false,
        });
        imported++;
      });
      setEmployees(nextList);
      return { imported_count: imported, skipped_count: skipped };
    }
  };

  const handleDeleteEmployee = async (id: number) => {
    try {
      await hrisApi.deleteEmployee(id);
    } catch {
      // Fallback local removal
    }
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  const handleReassignEmployee = async (
    employeeId: number,
    newOfficeId: number,
    newDesignationId: number,
  ) => {
    try {
      const res = await hrisApi.reassignEmployee(employeeId, newOfficeId, newDesignationId);
      setEmployees((prev) => prev.map((e) => (e.id === employeeId ? res.data : e)));
    } catch {
      const off = offices.find((o) => o.id === newOfficeId);
      const des = designations.find((d) => d.id === newDesignationId);
      setEmployees((prev) =>
        prev.map((e) =>
          e.id === employeeId
            ? {
                ...e,
                office_id: newOfficeId,
                office_name: off?.name ?? e.office_name,
                designation_id: newDesignationId,
                designation_title: des?.title ?? e.designation_title,
                date_assigned: new Date().toISOString().slice(0, 10),
              }
            : e,
        ),
      );
    }
  };

  const handlePublishPosition = async (id: number) => {
    try {
      const res = await hrisApi.publishPosition(id);
      setPositions((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                publication_status: res.data.publication_status,
                last_publication_date: res.data.last_publication_date,
              }
            : p,
        ),
      );
    } catch {
      setPositions((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                publication_status: 'PUBLISHED',
                last_publication_date: new Date().toISOString().slice(0, 10),
              }
            : p,
        ),
      );
    }
  };

  const handleAddApplicant = async (payload: Omit<ApplicantRecord, 'id'>) => {
    try {
      const res = await hrisApi.createApplicant(payload);
      setApplicants((prev) => [res.data, ...prev]);
    } catch {
      const nextId = Math.max(0, ...applicants.map((a) => a.id)) + 1;
      setApplicants((prev) => [{ ...payload, id: nextId }, ...prev]);
    }
  };

  const handleAdvanceApplicant = async (id: number, nextStage: ApplicantRecord['stage']) => {
    try {
      await hrisApi.advanceApplicant(id, nextStage);
    } catch {
      // Fallback local stage update
    }
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, stage: nextStage } : a)));
  };

  const handleAddTrainingTitle = async (title: string, objectives: string) => {
    try {
      const res = await hrisApi.createTrainingTitle(title, objectives);
      setTrainingTitles((prev) => [res.data, ...prev]);
    } catch {
      const nextId = Math.max(0, ...trainingTitles.map((t) => t.id)) + 1;
      setTrainingTitles((prev) => [{ id: nextId, title, objectives }, ...prev]);
    }
  };

  const handleAddOffice = async (name: string, acronym: string) => {
    try {
      const res = await hrisApi.createOffice(name, acronym);
      setOffices((prev) => [...prev, res.data]);
    } catch {
      const nextId = Math.max(0, ...offices.map((o) => o.id)) + 1;
      setOffices((prev) => [...prev, { id: nextId, name, acronym }]);
    }
  };

  const handleToggleUserModule = async (userId: number, route: ModuleRouteKey) => {
    try {
      const res = await hrisApi.toggleUserModule(userId, route);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, allowed_modules: res.data.allowed_modules } : u)),
      );
    } catch {
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId) return u;
          const has = u.allowed_modules.includes(route);
          return {
            ...u,
            allowed_modules: has
              ? u.allowed_modules.filter((m) => m !== route)
              : [...u.allowed_modules, route],
          };
        }),
      );
    }
  };

  const renderPage = () => {
    if (activeRoute === 'dashboard') {
      return (
        <Dashboard2View
          employees={employees}
          applicants={applicants}
          holidays={holidays}
          trainings={schedules}
          onNavigate={setActiveRoute}
        />
      );
    }

    if (activeRoute === 'personnel-profile') {
      return (
        <PersonnelModule
          employees={employees}
          offices={offices}
          sections={sections}
          positions={positions}
          designations={designations}
          educations={educations}
          eligibilities={eligibilities}
          workSchedules={workSchedules}
          trainingTitles={trainingTitles}
          onLoadEmployeeDetail={handleLoadEmployeeDetail}
          onSaveEmployee={handleSaveEmployee}
          onImportEmployees={handleImportEmployees}
          onDeleteEmployee={handleDeleteEmployee}
        />
      );
    }

    if (activeRoute.startsWith('org-')) {
      return (
        <OrganizationModule
          route={activeRoute}
          plantilla={plantilla}
          employees={employees}
          offices={offices}
          designations={designations}
          onReassignEmployee={handleReassignEmployee}
        />
      );
    }

    if (activeRoute.startsWith('rsp-')) {
      return (
        <RecruitmentModule
          route={activeRoute}
          positions={positions}
          applicants={applicants}
          employees={employees}
          onPublishPosition={handlePublishPosition}
          onAddApplicant={handleAddApplicant}
          onAdvanceApplicant={handleAdvanceApplicant}
        />
      );
    }

    if (activeRoute.startsWith('lnd-')) {
      return (
        <LearningModule
          route={activeRoute}
          trainingTitles={trainingTitles}
          speakers={speakers}
          schedules={schedules}
          onAddTrainingTitle={handleAddTrainingTitle}
        />
      );
    }

    return (
      <PerformanceRewardsModule
        route={activeRoute}
        ipcr={ipcr}
        opcr={opcr}
        rewards={rewards}
      />
    );
  };

  return (
    <>
      <MainWindow
        params={params}
        userFullName={CURRENT_DESKTOP_USER.full_name}
        userPosition={CURRENT_DESKTOP_USER.position}
        username={CURRENT_DESKTOP_USER.username}
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        onOpenDialog={setActiveDialog}
      >
        {renderPage()}
      </MainWindow>

      <SystemModals
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
        offices={offices}
        sections={sections}
        positions={positions}
        designations={designations}
        educations={educations}
        eligibilities={eligibilities}
        users={users}
        onAddOffice={handleAddOffice}
        onToggleUserModule={handleToggleUserModule}
      />
    </>
  );
};

export default App;
