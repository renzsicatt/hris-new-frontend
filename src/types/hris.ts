export type ModuleRouteKey =
  | 'dashboard'
  | 'personnel-profile'
  // Organization
  | 'org-plantilla'
  | 'org-succession'
  | 'org-cps'
  | 'org-request-coe'
  | 'org-change-designation'
  | 'org-change-office'
  | 'org-chart'
  // Recruitment, Selection & Placement
  | 'rsp-unfilled-positions'
  | 'rsp-applicant-profile'
  | 'rsp-applicant-exam'
  | 'rsp-applicant-interview'
  | 'rsp-applicant-background'
  | 'rsp-applicants-pool'
  | 'rsp-deliberation'
  | 'rsp-appointment'
  | 'rsp-separation'
  | 'rsp-promotion'
  // Learning & Development
  | 'lnd-training-titles'
  | 'lnd-speakers'
  | 'lnd-training-schedule'
  | 'lnd-employee-training'
  | 'lnd-rrso-batch'
  // Performance Management
  | 'pm-employee-ipcr'
  | 'pm-office-opcr'
  // Standalone Bottom Modules
  | 'rewards-recognition'
  | 'records-report-center';

export type SystemDialogKey =
  | null
  | 'basic-files'
  | 'position-rights'
  | 'users'
  | 'user-rights'
  | 'change-password';

export type BasicFileTabKey =
  | 'office'
  | 'section'
  | 'position'
  | 'designation'
  | 'education'
  | 'eligibility';

export interface SystemParameter {
  id: number;
  company_name: string;
  company_alias: string;
  address: string;
  data_source: string;
  database_name: string;
}

export interface Office {
  id: number;
  name: string;
  acronym: string;
}

export interface Section {
  id: number;
  office_id: number;
  name: string;
  acronym: string;
}

export interface PositionItem {
  id: number;
  office_id: number;
  office_authorized_name?: string;
  title: string;
  item_number: string;
  salary_grade: string;
  eligibility_req: string;
  experience_req: string;
  training_req: string;
  education_req: string;
  publication_status?: 'FILLED' | 'FOR PUBLICATION' | 'PUBLISHED' | 'DELIBERATION';
  last_publication_date?: string;
}

export interface Designation {
  id: number;
  office_id: number;
  section_id: number;
  title: string;
}

export interface LookupItem {
  id: number;
  name: string;
  code?: string;
}

export interface WorkScheduleItem {
  id: number;
  name: string;
  check_in: string;
  break_out: string;
  break_in: string;
  check_out: string;
}

export interface EmployeeRecord {
  id: number;
  employee_no: string;
  surname: string;
  first_name: string;
  middle_name: string;
  name_extension: string;
  sex: 'M' | 'F';
  age: number;
  birth_date: string;
  birth_place: string;
  civil_status: string;
  religion?: string;
  citizenship?: string;
  height_m?: number;
  weight_kg?: number;
  blood_type: string;
  contact_no: string;
  bir_email: string;
  alternate_email?: string;
  tin: string;
  gsis: string;
  pagibig: string;
  philhealth: string;
  sss: string;
  landbank_account: string;
  position_id: number;
  position_title: string;
  salary_grade: string;
  item_number: string;
  office_authorized?: string;
  office_id: number;
  office_name: string;
  section_id: number;
  section_name?: string;
  designation_id: number;
  designation_title: string;
  work_schedule_id?: number;
  date_entered_bir: string;
  date_assigned: string;
  date_last_promoted: string;
  is_from_this_region?: boolean;
  position_remarks?: string;
  comorbidity?: string;
  specify_comorbidity?: string;
  education_summary: string;
  eligibility_summary: string;
  residential_address: string;
  permanent_address: string;
  avatar_path?: string;
  is_separated: boolean;
}

// --- Full C# Personnel Profile 201 Sub-Records ---

export interface EmployeeAddressDetail {
  residential_lot_no: string;
  residential_street: string;
  residential_subdivision: string;
  residential_barangay: string;
  residential_city: string;
  residential_province: string;
  residential_zip_code: string;
  permanent_lot_no: string;
  permanent_street: string;
  permanent_subdivision: string;
  permanent_barangay: string;
  permanent_city: string;
  permanent_province: string;
  permanent_zip_code: string;
}

export interface EmployeeFamilyDetail {
  spouse_first_name: string;
  spouse_middle_name: string;
  spouse_surname: string;
  spouse_occupation: string;
  spouse_employer: string;
  spouse_business_address: string;
  spouse_contact_no: string;
  father_surname: string;
  father_middle_name: string;
  father_first_name: string;
  mother_maiden_surname: string;
  mother_surname: string;
  mother_first_name: string;
  mother_middle_name: string;
  emergency_contact_name: string;
  emergency_relationship: string;
  emergency_contact_no: string;
}

export interface EmployeeChildRow {
  id: number;
  full_name: string;
  birth_date: string;
}

export interface EmployeeEducationRow {
  id: number;
  level_name: string;
  school_name: string;
  education_course_id: number | null;
  degree_course: string;
  period_from: string;
  period_to: string;
  units_earned: string;
  year_graduated: string;
  honors_received: string;
}

export interface EmployeeEligibilityRow {
  id: number;
  level: string;
  eligibility_type_id: number | null;
  eligibility_name?: string;
  rating: string;
  exam_date: string;
  exam_place: string;
  license_number: string;
  valid_until: string;
}

export interface EmployeeAssignmentRow {
  id: number;
  date_from: string;
  date_to: string;
  position_title: string;
  department_name: string;
  place_assigned: string;
  monthly_salary: string;
  salary_grade: string;
  appointment_status: string;
  is_govt_service: boolean;
  item_authorized: string;
  rtao_rso_no: string;
  appointment_nature: string;
  remarks: string;
}

export interface EmployeeVoluntaryWorkRow {
  id: number;
  organization_name: string;
  date_from: string;
  date_to: string;
  number_of_hours: string;
  nature_of_work: string;
}

export interface EmployeeTrainingRow {
  id: number;
  training_title_id: number | null;
  title: string;
  date_from: string;
  date_to: string;
  number_of_hours: string;
  ld_type: string;
  sponsored_by: string;
}

export interface EmployeeGadGroupSector {
  sector: string;
  is_checked: boolean;
  sector_id_no: string;
}

export interface EmployeeGadDetail {
  gad_sex: string;
  gender_identity: string;
  specify_gender: string;
  pronouns: string;
  specify_pronouns: string;
  years_in_bir: string;
  member_of_lgbt: string;
  specify_member_of_lgbt: string;
  living_structure: string;
  distance_from_work: string;
  transportation_mode: string;
  specify_transportation: string;
  estimated_travel_time: string;
  area_of_residence: string;
  financial_responsibility: string;
  monthly_salary_bracket: string;
  other_source_income: string;
  income_classification: string;
  group_sectors: EmployeeGadGroupSector[];
}

export interface SimpleDescriptionRow {
  id: number;
  description: string;
}

export interface EmployeeVaccineRow {
  id: number;
  description: string;
  recorded_date: string;
}

export interface EmployeePerformanceRatingRow {
  id: number;
  year: string;
  period: string;
  numerical_rating: number;
  adjectival_rating: string;
  remarks: string;
}

export interface EmployeeCaseRow {
  id: number;
  date_from: string;
  date_to: string;
  description: string;
  status: string;
}

export interface EmployeeExperienceRow {
  id: number;
  date_from: string;
  date_to: string;
  position_title: string;
  company_name: string;
  monthly_salary: string;
  salary_grade: string;
  appointment_status: string;
  govt_service: string;
}

export interface EmployeeDocumentRow {
  id: number;
  document_name: string;
  original_file_name: string;
  file_path: string;
  mime_type: string;
  file_data: string;
}

export interface EmployeeQualifiedPositionRow {
  position_id: number;
  position_title: string;
  item_number: string;
  salary_grade: string;
  is_qualified: boolean;
}

export interface EmployeeProfileDetail extends EmployeeRecord {
  address: EmployeeAddressDetail;
  family: EmployeeFamilyDetail;
  children: EmployeeChildRow[];
  educations: EmployeeEducationRow[];
  eligibilities: EmployeeEligibilityRow[];
  assignments: EmployeeAssignmentRow[];
  voluntary_works: EmployeeVoluntaryWorkRow[];
  trainings: EmployeeTrainingRow[];
  gad: EmployeeGadDetail;
  allergies: SimpleDescriptionRow[];
  vaccines: EmployeeVaccineRow[];
  medical_history: SimpleDescriptionRow[];
  medical_prescriptions: SimpleDescriptionRow[];
  hobbies: SimpleDescriptionRow[];
  recognitions: SimpleDescriptionRow[];
  memberships: SimpleDescriptionRow[];
  performance_ratings: EmployeePerformanceRatingRow[];
  pending_cases: EmployeeCaseRow[];
  admin_cases: EmployeeCaseRow[];
  criminal_cases: EmployeeCaseRow[];
  preventive_cases: EmployeeCaseRow[];
  with_decision_cases: EmployeeCaseRow[];
  experiences: EmployeeExperienceRow[];
  documents: EmployeeDocumentRow[];
  qualified_positions: EmployeeQualifiedPositionRow[];
}

export interface PlantillaRow {
  id: number;
  position_id: number;
  employee_id: number | null;
  office_authorized: string;
  position_title: string;
  salary_grade: string;
  item_number: string;
  incumbent_name: string;
  current_office_assignment: string;
  date_current_assignment: string;
  date_entered: string;
  date_last_promotion: string;
  education: string;
  eligibility: string;
}

export interface ApplicantRecord {
  id: number;
  surname: string;
  first_name: string;
  middle_name: string;
  sex: 'M' | 'F';
  age: number;
  position_applied_id: number;
  position_applied: string;
  date_applied: string;
  email: string;
  contact_no: string;
  stage:
    | 'APPLICANT PROFILE'
    | 'FOR EXAM'
    | 'FOR INTERVIEW'
    | 'FOR BACKGROUND'
    | 'APPLICANTS POOL'
    | 'DELIBERATION'
    | 'APPOINTED';
  exam_date?: string;
  exam_score?: string;
  interview_date?: string;
  interview_gwr?: number;
  background_status?: string;
  deliberation_batch?: string;
}

export interface TrainingTitleItem {
  id: number;
  title: string;
  objectives: string;
}

export interface SpeakerItem {
  id: number;
  employee_id: number | null;
  speaker_name: string;
  affiliation: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface TrainingScheduleItem {
  id: number;
  training_title_id: number;
  title: string;
  venue: string;
  signatory: string;
  date_time: string;
  rrso_no?: string;
  conducting_agency: string;
  attendees_count: number;
}

export interface IpcrRecord {
  id: number;
  employee_id: number;
  employee_name: string;
  office_id: number;
  office_name: string;
  year: number;
  rating_period: '1st Semester' | '2nd Semester';
  numerical_rating: number;
  adjectival_rating: 'Outstanding' | 'Very Satisfactory' | 'Satisfactory';
  remarks: string;
}

export interface OpcrRecord {
  id: number;
  office_id: number;
  office_name: string;
  year: number;
  rating_period: '1st Semester' | '2nd Semester';
  numerical_rating: number;
  adjectival_rating: 'Outstanding' | 'Very Satisfactory' | 'Satisfactory';
  head_of_office: string;
}

export interface RewardRecognitionItem {
  id: number;
  employee_id: number;
  employee_name: string;
  office_name: string;
  type_of_award: string;
  accomplishment: string;
  memento_received: string;
  date_awarded: string;
}

export interface HolidayCalendarItem {
  id: number;
  name: string;
  month_index: number; // 0-11
  day: string;
  weekday: string;
  time_range: string;
}

export interface SystemUserRecord {
  id: number;
  employee_id: number;
  full_name: string;
  username: string;
  position_role: string;
  is_active: boolean;
  allowed_modules: ModuleRouteKey[];
}
