import type {
  EmployeeProfileDetail,
  EmployeeRecord,
  PositionItem,
} from '../../types/hris';

export const CIVIL_STATUS_OPTIONS = [
  { value: 'SINGLE', label: 'SINGLE' },
  { value: 'MARRIED', label: 'MARRIED' },
  { value: 'WIDOWED', label: 'WIDOWED' },
  { value: 'SEPARATED', label: 'SEPARATED' },
  { value: 'DIVORCED', label: 'DIVORCED' },
  { value: 'OTHERS', label: 'OTHERS' },
];

export const EDUCATION_LEVEL_OPTIONS = [
  { value: 'ELEMENTARY', label: 'ELEMENTARY' },
  { value: 'SECONDARY', label: 'SECONDARY' },
  { value: 'VOCATIONAL / TRADE COURSE', label: 'VOCATIONAL / TRADE COURSE' },
  { value: 'COLLEGE', label: 'COLLEGE' },
  { value: 'GRADUATE STUDIES', label: 'GRADUATE STUDIES' },
];

export const ELIGIBILITY_LEVEL_OPTIONS = [
  { value: '1st Level', label: '1st Level' },
  { value: '2nd Level', label: '2nd Level' },
  { value: '3rd Level', label: '3rd Level' },
];

export const APPOINTMENT_STATUS_OPTIONS = [
  { value: 'PERMANENT', label: 'PERMANENT' },
  { value: 'CONTRACTUAL', label: 'CONTRACTUAL' },
  { value: 'CO-TERMINOUS OF THE INCUMBENT', label: 'CO-TERMINOUS OF THE INCUMBENT' },
];

export const APPOINTMENT_NATURE_OPTIONS = [
  { value: 'ORIGINAL', label: 'ORIGINAL' },
  { value: 'RE-APPOINTED', label: 'RE-APPOINTED' },
  { value: 'TRANSFER', label: 'TRANSFER' },
  { value: 'TEMPORARY', label: 'TEMPORARY' },
  { value: 'REINSTATEMENT', label: 'REINSTATEMENT' },
  { value: 'DEMOTION', label: 'DEMOTION' },
  { value: 'PROMOTION', label: 'PROMOTION' },
  { value: 'DETAIL', label: 'DETAIL' },
  { value: 'APPOINTMENT THROUGH CERTIFICATION', label: 'APPOINTMENT THROUGH CERTIFICATION' },
  { value: 'RE-EMPLOYMENT', label: 'RE-EMPLOYMENT' },
  { value: 'RE-ASSIGNMENT', label: 'RE-ASSIGNMENT' },
  { value: 'SECONDMENT', label: 'SECONDMENT' },
];

export const GAD_GENDER_OPTIONS = [
  { value: 'MAN', label: 'MAN' },
  { value: 'WOMAN', label: 'WOMAN' },
  { value: 'OTHERS', label: 'OTHERS (Specify)' },
];

export const GAD_PRONOUN_OPTIONS = [
  { value: 'MAN', label: 'MAN (HE/HIM)' },
  { value: 'WOMAN', label: 'WOMAN (SHE/HER)' },
  { value: 'OTHERS', label: 'OTHERS (Specify)' },
];

export const GAD_YEARS_IN_BIR_OPTIONS = [
  { value: '1-10 YRS', label: '1-10 YRS' },
  { value: '11-20 YRS', label: '11-20 YRS' },
  { value: '21-30 YRS', label: '21-30 YRS' },
  { value: '31 AND UP', label: '31 AND UP' },
];

export const GAD_LIVING_OPTIONS = [
  { value: 'OWNED', label: 'OWNED' },
  { value: 'RENT', label: 'RENT' },
  { value: 'FREE BOARD AND LODGING', label: 'FREE BOARD AND LODGING' },
  { value: 'LIVING WITH FAMILY', label: 'LIVING WITH FAMILY' },
];

export const GAD_DISTANCE_OPTIONS = [
  { value: '0-1 KM', label: '0-1 KM' },
  { value: '1-5 KM', label: '1-5 KM' },
  { value: '6-10 KM', label: '6-10 KM' },
  { value: '10-15 KM', label: '10-15 KM' },
  { value: '15-20 KM', label: '15-20 KM' },
  { value: 'OTHERS', label: 'OTHERS' },
];

export const GAD_TRANSPORT_OPTIONS = [
  { value: 'PUBLIC TRANSPORTATION', label: 'PUBLIC TRANSPORTATION' },
  { value: 'PRIVATE VEHICLE', label: 'PRIVATE VEHICLE' },
];

export const GAD_TRAVEL_TIME_OPTIONS = [
  { value: 'LESS THAN 15 MNTS', label: 'LESS THAN 15 MNTS' },
  { value: '15-30 MNTS', label: '15-30 MNTS' },
  { value: '31-45 MNTS', label: '31-45 MNTS' },
  { value: '46-1 HR', label: '46-1 HR' },
  { value: 'MORE THAN 1HR', label: 'MORE THAN 1HR' },
];

export const GAD_FINANCIAL_OPTIONS = [
  { value: 'BREADWINNER/SOLO PROVIDER', label: 'BREADWINNER/SOLO PROVIDER' },
  { value: 'SHARED RESPONSIBILITY', label: 'SHARED RESPONSIBILITY' },
];

export const GAD_SALARY_BRACKET_OPTIONS = [
  { value: '10,000-30,000', label: '10,000-30,000' },
  { value: '31,000-50,000', label: '31,000-50,000' },
  { value: '51,000-70,000', label: '51,000-70,000' },
  { value: '71,000-90,000', label: '71,000-90,000' },
  { value: '100,000 up', label: '100,000 up' },
];

export const GAD_INCOME_CLASS_OPTIONS = [
  { value: 'POVERTY', label: 'POVERTY' },
  { value: 'LOW INCOME', label: 'LOW INCOME' },
  { value: 'LOWER MIDDLE INCOME', label: 'LOWER MIDDLE INCOME' },
  { value: 'MIDDLE INCOME', label: 'MIDDLE INCOME' },
  { value: 'UPPER MIDDLE INCOME', label: 'UPPER MIDDLE INCOME' },
  { value: 'UPPER INCOME', label: 'UPPER INCOME' },
  { value: 'RICH', label: 'RICH' },
];

export const DEFAULT_GROUP_SECTORS = [
  'SOLO PARENT',
  'PWD',
  'SENIOR CITIZEN',
  'SINGLE LIVING W/PARENTS',
  'SINGLE LIVING ALONE',
];

export function computeAgeFromBirthDate(birthDate: string): number {
  if (!birthDate) return 0;
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

/**
 * Exact C# dgPerformance_CellEditEnding rule (NewPersonnel_Win.xaml.cs lines 617-626)
 */
export function computeAdjectivalRating(score: number): string {
  if (!Number.isFinite(score) || score <= 0) return 'DID NOT SUBMIT';
  if (score <= 2.99) return 'US';
  if (score <= 3.99) return 'S';
  if (score <= 4.99) return 'VS';
  return 'O';
}

export function validateRequiredPersonnelFields(draft: EmployeeProfileDetail): string[] {
  const missing: string[] = [];
  if (!draft.employee_no.trim()) missing.push('Employee No.');
  if (!draft.surname.trim()) missing.push('Surname');
  if (!draft.first_name.trim()) missing.push('First Name');
  if (!draft.sex) missing.push('Sex');
  if (!draft.birth_date) missing.push('Date of Birth');
  if (!draft.birth_place.trim()) missing.push('Place of Birth');
  if (!draft.civil_status.trim()) missing.push('Civil Status');
  if (!draft.position_id) missing.push('Position & Item Number');
  return missing;
}

export function buildProfileDetailFromRecord(
  record: EmployeeRecord,
  positions: PositionItem[],
): EmployeeProfileDetail {
  const pos = positions.find((p) => p.id === record.position_id);
  const isSicat = record.employee_no === '7B-05102';
  const isBondoy = record.employee_no === '7B-04547';

  return {
    ...record,
    religion: record.religion ?? 'CATHOLIC',
    citizenship: record.citizenship ?? 'Filipino',
    height_m: record.height_m ?? (record.sex === 'F' ? 1.56 : 1.68),
    weight_kg: record.weight_kg ?? (record.sex === 'F' ? 55 : 68),
    alternate_email: record.alternate_email ?? '',
    office_authorized: record.office_authorized ?? pos?.office_authorized_name ?? record.office_name,
    work_schedule_id: record.work_schedule_id ?? 1,
    is_from_this_region: record.is_from_this_region ?? true,
    position_remarks: record.position_remarks ?? '',
    comorbidity: record.comorbidity ?? 'NO',
    specify_comorbidity: record.specify_comorbidity ?? '',
    avatar_path: record.avatar_path ?? '',
    address: isSicat
      ? {
          residential_lot_no: '2898',
          residential_street: 'AGUSTIN ST.',
          residential_subdivision: '',
          residential_barangay: 'KARUHATAN',
          residential_city: 'VALENZUELA CITY',
          residential_province: 'NCR',
          residential_zip_code: '1441',
          permanent_lot_no: '2898',
          permanent_street: 'AGUSTIN ST.',
          permanent_subdivision: '',
          permanent_barangay: 'KARUHATAN',
          permanent_city: 'VALENZUELA CITY',
          permanent_province: 'NCR',
          permanent_zip_code: '1441',
        }
      : isBondoy
        ? {
            residential_lot_no: '20',
            residential_street: 'PALM AVENUE',
            residential_subdivision: 'TCEV',
            residential_barangay: 'MAYAMOT',
            residential_city: 'ANTIPOLO CITY',
            residential_province: 'RIZAL',
            residential_zip_code: '1870',
            permanent_lot_no: '195',
            permanent_street: 'N/A',
            permanent_subdivision: 'PENAFRANCIA',
            permanent_barangay: 'CUPANG',
            permanent_city: 'ANTIPOLO CITY',
            permanent_province: 'RIZAL',
            permanent_zip_code: '1870',
          }
        : {
            residential_lot_no: '',
            residential_street: '',
            residential_subdivision: '',
            residential_barangay: '',
            residential_city: '',
            residential_province: '',
            residential_zip_code: '',
            permanent_lot_no: '',
            permanent_street: '',
            permanent_subdivision: '',
            permanent_barangay: '',
            permanent_city: '',
            permanent_province: '',
            permanent_zip_code: '',
          },
    family: isSicat
      ? {
          spouse_first_name: 'N/A',
          spouse_middle_name: 'N/A',
          spouse_surname: 'N/A',
          spouse_occupation: 'N/A',
          spouse_employer: 'N/A',
          spouse_business_address: 'N/A',
          spouse_contact_no: 'N/A',
          father_surname: 'SICAT',
          father_middle_name: 'BUENAVENTURA',
          father_first_name: 'REYNALDO',
          mother_maiden_surname: 'HERNANDEZ',
          mother_surname: 'SICAT',
          mother_first_name: 'CARMELITA',
          mother_middle_name: 'HERNANDEZ',
          emergency_contact_name: 'CARMELITA H. SICAT',
          emergency_relationship: 'MOTHER',
          emergency_contact_no: '0917-550-2899',
        }
      : {
          spouse_first_name: '',
          spouse_middle_name: '',
          spouse_surname: '',
          spouse_occupation: '',
          spouse_employer: '',
          spouse_business_address: '',
          spouse_contact_no: '',
          father_surname: record.surname,
          father_middle_name: '',
          father_first_name: '',
          mother_maiden_surname: record.middle_name,
          mother_surname: record.surname,
          mother_first_name: '',
          mother_middle_name: '',
          emergency_contact_name: '',
          emergency_relationship: '',
          emergency_contact_no: '',
        },
    children: [],
    educations: record.education_summary
      ? [
          {
            id: 1,
            level_name: 'COLLEGE',
            school_name: isSicat
              ? 'PAMANTASAN NG LUNGSOD NG VALENZUELA'
              : 'POLYTECHNIC UNIVERSITY OF THE PHILIPPINES',
            education_course_id: 1,
            degree_course: record.education_summary,
            period_from: '2019-08-01',
            period_to: '2023-06-30',
            units_earned: 'GRADUATED',
            year_graduated: '2023',
            honors_received: '',
          },
        ]
      : [],
    eligibilities: record.eligibility_summary
      ? [
          {
            id: 1,
            level: '2nd Level',
            eligibility_type_id: 2,
            eligibility_name: record.eligibility_summary,
            rating: '88.50',
            exam_date: '2023-09-05',
            exam_place: 'METRO MANILA',
            license_number: 'CSC-7B-2023',
            valid_until: 'PERPETUAL',
          },
        ]
      : [],
    assignments: record.position_title
      ? [
          {
            id: 1,
            date_from: record.date_assigned || '2023-09-14',
            date_to: '',
            position_title: record.position_title,
            department_name: 'BUREAU OF INTERNAL REVENUE — RR7B EAST NCR',
            place_assigned: record.office_name,
            monthly_salary: '38413',
            salary_grade: record.salary_grade,
            appointment_status: 'PERMANENT',
            is_govt_service: true,
            item_authorized: record.item_number,
            rtao_rso_no: 'RRSO No. 7B-2025-019',
            appointment_nature: 'ORIGINAL',
            remarks: '',
          },
        ]
      : [],
    voluntary_works: [
      {
        id: 1,
        organization_name: 'BIR EMPLOYEES ASSOCIATION — RR7B EAST NCR CHAPTER, PASIG CITY',
        date_from: '2024-01-15',
        date_to: '2025-12-31',
        number_of_hours: '24',
        nature_of_work: 'COMMITTEE VOLUNTEER',
      },
    ],
    trainings: [
      {
        id: 1,
        training_title_id: 1,
        title: 'ORIENTATION SEMINAR ON RA 9165: COMPREHENSIVE DANGEROUS DRUGS ACT OF 2002',
        date_from: '2025-05-12',
        date_to: '2025-05-13',
        number_of_hours: '16',
        ld_type: 'Foundation',
        sponsored_by: 'BUREAU OF INTERNAL REVENUE — RR7B EAST NCR',
      },
      {
        id: 2,
        training_title_id: 2,
        title: 'EOPT ACT & DIGITAL TAX ADMINISTRATION MASTERCLASS',
        date_from: '2026-03-18',
        date_to: '2026-03-20',
        number_of_hours: '24',
        ld_type: 'Technical',
        sponsored_by: 'BIR NATIONAL TRAINING CENTER',
      },
    ],
    gad: {
      gad_sex: record.sex,
      gender_identity: record.sex === 'F' ? 'WOMAN' : 'MAN',
      specify_gender: '',
      pronouns: record.sex === 'F' ? 'WOMAN' : 'MAN',
      specify_pronouns: '',
      years_in_bir: '1-10 YRS',
      member_of_lgbt: 'N',
      specify_member_of_lgbt: '',
      living_structure: 'OWNED',
      distance_from_work: '1-5 KM',
      transportation_mode: 'PUBLIC TRANSPORTATION',
      specify_transportation: '',
      estimated_travel_time: '15-30 MNTS',
      area_of_residence: '',
      financial_responsibility: 'SHARED RESPONSIBILITY',
      monthly_salary_bracket: '31,000-50,000',
      other_source_income: '',
      income_classification: 'MIDDLE INCOME',
      group_sectors: DEFAULT_GROUP_SECTORS.map((sector) => ({
        sector,
        is_checked: false,
        sector_id_no: '',
      })),
    },
    allergies: [],
    vaccines: [],
    medical_history: [],
    medical_prescriptions: [],
    hobbies: [{ id: 1, description: 'SYSTEMS DESIGN & DATA ANALYTICS' }],
    recognitions: [{ id: 1, description: 'PRAISE COMMENDATION — RR7B EAST NCR' }],
    memberships: [{ id: 1, description: 'PHILIPPINE GOVERNMENT EMPLOYEES ASSOCIATION (PGEA)' }],
    performance_ratings: [],
    pending_cases: [],
    admin_cases: [],
    criminal_cases: [],
    preventive_cases: [],
    with_decision_cases: [],
    experiences: [],
    documents: [],
    qualified_positions: positions.map((p) => ({
      position_id: p.id,
      position_title: p.title,
      item_number: p.item_number,
      salary_grade: p.salary_grade,
      is_qualified: false,
    })),
  };
}
