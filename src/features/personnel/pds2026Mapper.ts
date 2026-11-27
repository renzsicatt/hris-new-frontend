import type {
  EmployeeEducationRow,
  EmployeeEligibilityRow,
  EmployeeProfileDetail,
  EmployeeTrainingRow,
  EmployeeVoluntaryWorkRow,
} from '../../types/hris';

export interface PdsWorkRow {
  from: string;
  to: string;
  position_title: string;
  department_company: string;
  monthly_salary: string;
  salary_grade_step: string;
  appointment_status: string;
  govt_service: string;
}

export interface PdsReferenceRow {
  name: string;
  address: string;
  contact: string;
}

export interface PdsPage4Answers {
  q34a: boolean;
  q34b: boolean;
  q34_details: string;
  q35a: boolean;
  q35a_details: string;
  q35b: boolean;
  q35b_details: string;
  q35b_date_filed: string;
  q35b_status: string;
  q36: boolean;
  q36_details: string;
  q37: boolean;
  q37_details: string;
  q38a: boolean;
  q38a_details: string;
  q38b: boolean;
  q38b_details: string;
  q39: boolean;
  q39_country: string;
  q40a: boolean;
  q40a_details: string;
  q40b: boolean;
  q40b_id: string;
  q40c: boolean;
  q40c_id: string;
  references: [PdsReferenceRow, PdsReferenceRow, PdsReferenceRow];
  gov_id_type: string;
  gov_id_no: string;
  gov_id_issuance: string;
  date_accomplished: string;
}

export interface PdsEducationSlot {
  level_label: string;
  school_name: string;
  degree_course: string;
  period_from: string;
  period_to: string;
  units_earned: string;
  year_graduated: string;
  honors_received: string;
}

export interface PdsOtherInfoRow {
  skill_hobby: string;
  recognition: string;
  membership: string;
}

export interface Pds2026Document {
  // Page 1 — I. Personal Information
  surname: string;
  first_name: string;
  middle_name: string;
  name_extension: string;
  birth_date_dmy: string;
  birth_place: string;
  sex: 'M' | 'F';
  civil_status: 'SINGLE' | 'MARRIED' | 'WIDOWED' | 'SEPARATED' | 'SOLO PARENT' | 'OTHERS';
  civil_status_other: string;
  height_m: string;
  weight_kg: string;
  blood_type: string;
  umid_id_no: string;
  pagibig_no: string;
  philhealth_no: string;
  philsys_pcn: string;
  tin_no: string;
  agency_employee_no: string;
  citizenship_filipino: boolean;
  citizenship_dual: boolean;
  dual_by_birth: boolean;
  dual_by_naturalization: boolean;
  dual_country: string;
  residential: {
    house_lot: string;
    street: string;
    subdivision: string;
    barangay: string;
    city: string;
    province: string;
    zip_code: string;
  };
  permanent: {
    house_lot: string;
    street: string;
    subdivision: string;
    barangay: string;
    city: string;
    province: string;
    zip_code: string;
  };
  telephone_no: string;
  mobile_no: string;
  email_address: string;

  // Page 1 — II. Family Background
  spouse: {
    surname: string;
    first_name: string;
    name_extension: string;
    middle_name: string;
    occupation: string;
    employer: string;
    business_address: string;
    telephone_no: string;
  };
  father: {
    surname: string;
    first_name: string;
    name_extension: string;
    middle_name: string;
  };
  mother: {
    maiden_name: string;
    surname: string;
    first_name: string;
    middle_name: string;
  };
  children_page1: { full_name: string; birth_date_dmy: string }[];
  children_c7: { full_name: string; birth_date_dmy: string }[];

  // Page 1 — III. Educational Background
  education_page1: PdsEducationSlot[];
  education_c8: PdsEducationSlot[];

  // Page 2 — IV. Civil Service Eligibility & V. Work Experience
  eligibilities_page2: {
    title: string;
    rating: string;
    exam_date: string;
    exam_place: string;
    license_no: string;
    valid_until: string;
  }[];
  eligibilities_c9: {
    title: string;
    rating: string;
    exam_date: string;
    exam_place: string;
    license_no: string;
    valid_until: string;
  }[];
  work_page2: PdsWorkRow[];
  work_c6: PdsWorkRow[];

  // Page 3 — VI. L&D, VII. Voluntary Work, VIII. Other Information
  trainings_page3: {
    title: string;
    date_from: string;
    date_to: string;
    hours: string;
    ld_type: string;
    sponsored_by: string;
  }[];
  trainings_c5: {
    title: string;
    date_from: string;
    date_to: string;
    hours: string;
    ld_type: string;
    sponsored_by: string;
  }[];
  voluntary_page3: {
    organization: string;
    date_from: string;
    date_to: string;
    hours: string;
    nature_of_work: string;
  }[];
  voluntary_c10: {
    organization: string;
    date_from: string;
    date_to: string;
    hours: string;
    nature_of_work: string;
  }[];
  other_page3: PdsOtherInfoRow[];
  other_c11: PdsOtherInfoRow[];

  // Page 4 — Questionnaire, References, ID & Photo
  page4: PdsPage4Answers;
  avatar_path: string;
}

export function formatDmy(isoOrText: string | undefined | null): string {
  if (!isoOrText) return '';
  const raw = isoOrText.trim();
  if (!raw) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (m) {
    return `${m[3]}/${m[2]}/${m[1]}`;
  }
  return raw;
}

export function formatYearOnly(isoOrText: string | undefined | null): string {
  if (!isoOrText) return '';
  const raw = isoOrText.trim();
  if (!raw) return '';
  const m = /^(\d{4})/.exec(raw);
  return m ? m[1] : raw;
}

function na(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return 'N/A';
  const s = String(value).trim();
  return s === '' ? 'N/A' : s;
}

function formatMoney(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return '';
  const raw = String(val).replace(/,/g, '').trim();
  if (!raw) return '';
  const num = Number(raw);
  if (Number.isFinite(num) && num > 0) {
    return num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return raw;
}

function formatSgStep(sg: string | undefined | null): string {
  if (!sg) return 'N/A';
  const raw = sg.trim().toUpperCase();
  if (!raw || raw === 'N/A') return 'N/A';
  const digits = raw.replace(/\D+/g, '');
  if (digits) {
    return `${digits.padStart(2, '0')}-1`;
  }
  return raw;
}

function parseFallbackAddress(summary: string): {
  house_lot: string;
  street: string;
  subdivision: string;
  barangay: string;
  city: string;
  province: string;
  zip_code: string;
} {
  if (!summary.trim()) {
    return {
      house_lot: 'N/A',
      street: 'N/A',
      subdivision: 'N/A',
      barangay: 'N/A',
      city: 'N/A',
      province: 'N/A',
      zip_code: 'N/A',
    };
  }
  const zipMatch = /\b(\d{4})\b\s*$/.exec(summary.trim());
  const zip = zipMatch ? zipMatch[1] : 'N/A';
  const cleaned = zipMatch ? summary.replace(zipMatch[0], '').trim() : summary.trim();
  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    house_lot: parts.length >= 4 ? parts[0] : 'N/A',
    street: parts.length >= 3 ? parts[parts.length >= 4 ? 1 : 0] : 'N/A',
    subdivision: 'N/A',
    barangay: parts.length >= 2 ? parts[parts.length - 2] : 'N/A',
    city: parts.length >= 1 ? parts[parts.length - 1] : cleaned,
    province: parts.some((p) => p.includes('RIZAL')) ? 'RIZAL' : 'METRO MANILA',
    zip_code: zip,
  };
}

export function buildDefaultPage4Answers(profile: EmployeeProfileDetail): PdsPage4Answers {
  const adminList = [...profile.admin_cases, ...profile.with_decision_cases];
  const crimList = profile.criminal_cases;
  const pwdSector = profile.gad?.group_sectors?.find(
    (g) => g.sector.toUpperCase().includes('PWD') && g.is_checked,
  );
  const soloSector = profile.gad?.group_sectors?.find(
    (g) => g.sector.toUpperCase().includes('SOLO PARENT') && g.is_checked,
  );

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();

  return {
    q34a: false,
    q34b: false,
    q34_details: '',
    q35a: adminList.length > 0,
    q35a_details: adminList.map((c) => c.description).filter(Boolean).join('; '),
    q35b: crimList.length > 0,
    q35b_details: crimList.map((c) => c.description).filter(Boolean).join('; '),
    q35b_date_filed: crimList[0]?.date_from ? formatDmy(crimList[0].date_from) : '',
    q35b_status: crimList[0]?.status ?? '',
    q36: false,
    q36_details: '',
    q37: Boolean(profile.is_separated),
    q37_details: profile.is_separated ? 'SEPARATED FROM SERVICE' : '',
    q38a: false,
    q38a_details: '',
    q38b: false,
    q38b_details: '',
    q39: false,
    q39_country: '',
    q40a: false,
    q40a_details: '',
    q40b: Boolean(pwdSector),
    q40b_id: pwdSector?.sector_id_no ?? '',
    q40c: Boolean(soloSector),
    q40c_id: soloSector?.sector_id_no ?? '',
    references: [
      {
        name: 'IMELDA S. BONDOY',
        address: 'BIR RR7B EAST NCR, ORTIGAS CENTER, PASIG CITY',
        contact: '0917-821-4547',
      },
      {
        name: 'MARICEL V. SORIANO',
        address: 'BIR RR7B EAST NCR, ORTIGAS CENTER, PASIG CITY',
        contact: '0917-310-7712',
      },
      {
        name: 'N/A',
        address: 'N/A',
        contact: 'N/A',
      },
    ],
    gov_id_type: profile.gsis ? 'GSIS UMID / BP ID' : 'BIR EMPLOYEE ID / TIN',
    gov_id_no: profile.gsis || profile.tin || profile.employee_no,
    gov_id_issuance: `${profile.date_entered_bir ? formatDmy(profile.date_entered_bir) : 'PASIG CITY'} / METRO MANILA`,
    date_accomplished: `${dd}/${mm}/${yyyy}`,
  };
}

export function mapProfileToPds2026(
  profile: EmployeeProfileDetail,
  customPage4?: PdsPage4Answers,
): Pds2026Document {
  const addr = profile.address;
  const hasResStruct = Boolean(
    addr?.residential_city || addr?.residential_barangay || addr?.residential_street || addr?.residential_lot_no,
  );
  const hasPermStruct = Boolean(
    addr?.permanent_city || addr?.permanent_barangay || addr?.permanent_street || addr?.permanent_lot_no,
  );

  const residential = hasResStruct
    ? {
        house_lot: na(addr.residential_lot_no),
        street: na(addr.residential_street),
        subdivision: na(addr.residential_subdivision),
        barangay: na(addr.residential_barangay),
        city: na(addr.residential_city),
        province: na(addr.residential_province),
        zip_code: na(addr.residential_zip_code),
      }
    : parseFallbackAddress(profile.residential_address || '');

  const permanent = hasPermStruct
    ? {
        house_lot: na(addr.permanent_lot_no),
        street: na(addr.permanent_street),
        subdivision: na(addr.permanent_subdivision),
        barangay: na(addr.permanent_barangay),
        city: na(addr.permanent_city),
        province: na(addr.permanent_province),
        zip_code: na(addr.permanent_zip_code),
      }
    : parseFallbackAddress(profile.permanent_address || '');

  const rawCs = (profile.civil_status || 'SINGLE').toUpperCase();
  const soloChecked = Boolean(
    profile.gad?.group_sectors?.some(
      (g) => g.sector.toUpperCase().includes('SOLO PARENT') && g.is_checked,
    ),
  );

  let civilStatus: Pds2026Document['civil_status'] = 'SINGLE';
  let civilOther = '';
  if (rawCs === 'SINGLE' && soloChecked) {
    civilStatus = 'SOLO PARENT';
  } else if (rawCs === 'SINGLE') {
    civilStatus = 'SINGLE';
  } else if (rawCs === 'MARRIED') {
    civilStatus = 'MARRIED';
  } else if (rawCs.startsWith('WIDOW')) {
    civilStatus = 'WIDOWED';
  } else if (rawCs === 'SEPARATED') {
    civilStatus = 'SEPARATED';
  } else if (rawCs === 'SOLO PARENT') {
    civilStatus = 'SOLO PARENT';
  } else {
    civilStatus = 'OTHERS';
    civilOther = rawCs;
  }

  const citUpper = (profile.citizenship || 'Filipino').toUpperCase();
  const isDual = citUpper.includes('DUAL') || (citUpper !== 'FILIPINO' && citUpper !== '');

  // Children (12 rows on Page 1, overflow on C7)
  const mappedChildren = (profile.children ?? []).map((c) => ({
    full_name: c.full_name.toUpperCase(),
    birth_date_dmy: formatDmy(c.birth_date),
  }));

  // Education (5 fixed CSC levels on Page 1, extras on C8)
  const levelMatchers: { label: string; match: (lvl: string) => boolean }[] = [
    { label: 'ELEMENTARY', match: (l) => l.includes('ELEM') || l.includes('PRIMARY') },
    { label: 'SECONDARY', match: (l) => l.includes('SECOND') || l.includes('HIGH SCHOOL') },
    { label: 'VOCATIONAL / TRADE COURSE', match: (l) => l.includes('VOC') || l.includes('TRADE') },
    { label: 'COLLEGE', match: (l) => l.includes('COL') || l.includes('BACHELOR') },
    { label: 'GRADUATE STUDIES', match: (l) => l.includes('GRAD') || l.includes('MASTER') || l.includes('DOCTOR') },
  ];

  const usedEduIndexes = new Set<number>();
  const educationPage1: PdsEducationSlot[] = levelMatchers.map(({ label, match }) => {
    const foundIdx = (profile.educations ?? []).findIndex(
      (ed, idx) => !usedEduIndexes.has(idx) && match((ed.level_name || '').toUpperCase()),
    );
    if (foundIdx >= 0) {
      usedEduIndexes.add(foundIdx);
      const ed: EmployeeEducationRow = profile.educations[foundIdx];
      return {
        level_label: label,
        school_name: na(ed.school_name).toUpperCase(),
        degree_course: na(ed.degree_course).toUpperCase(),
        period_from: formatYearOnly(ed.period_from) || 'N/A',
        period_to: formatYearOnly(ed.period_to) || formatYearOnly(ed.year_graduated) || 'N/A',
        units_earned: na(ed.units_earned).toUpperCase(),
        year_graduated: na(ed.year_graduated),
        honors_received: na(ed.honors_received).toUpperCase(),
      };
    }
    return {
      level_label: label,
      school_name: 'N/A',
      degree_course: 'N/A',
      period_from: 'N/A',
      period_to: 'N/A',
      units_earned: 'N/A',
      year_graduated: 'N/A',
      honors_received: 'N/A',
    };
  });

  const educationC8: PdsEducationSlot[] = (profile.educations ?? [])
    .filter((_, idx) => !usedEduIndexes.has(idx))
    .map((ed) => ({
      level_label: (ed.level_name || 'COLLEGE').toUpperCase(),
      school_name: na(ed.school_name).toUpperCase(),
      degree_course: na(ed.degree_course).toUpperCase(),
      period_from: formatYearOnly(ed.period_from) || 'N/A',
      period_to: formatYearOnly(ed.period_to) || 'N/A',
      units_earned: na(ed.units_earned).toUpperCase(),
      year_graduated: na(ed.year_graduated),
      honors_received: na(ed.honors_received).toUpperCase(),
    }));

  // Eligibilities (7 rows on Page 2, overflow on C9)
  const allEligibilities = (profile.eligibilities ?? []).map((el: EmployeeEligibilityRow) => ({
    title: na(el.eligibility_name || el.level).toUpperCase(),
    rating: na(el.rating),
    exam_date: el.exam_date ? formatDmy(el.exam_date) : 'N/A',
    exam_place: na(el.exam_place).toUpperCase(),
    license_no: na(el.license_number),
    valid_until: na(el.valid_until).toUpperCase(),
  }));

  // Work Experience (Assignments + External Experiences sorted descending by date_from; 28 rows on Page 2, overflow on C6)
  const combinedWorkRaw: { sortDate: string; row: PdsWorkRow }[] = [
    ...(profile.assignments ?? []).map((as) => ({
      sortDate: as.date_from || '0000-00-00',
      row: {
        from: formatDmy(as.date_from) || 'N/A',
        to: as.date_to ? formatDmy(as.date_to) : 'PRESENT',
        position_title: na(as.position_title).toUpperCase(),
        department_company: [as.department_name, as.place_assigned]
          .filter(Boolean)
          .join(' — ')
          .toUpperCase() || 'BUREAU OF INTERNAL REVENUE',
        monthly_salary: formatMoney(as.monthly_salary) || 'N/A',
        salary_grade_step: formatSgStep(as.salary_grade),
        appointment_status: na(as.appointment_status).toUpperCase(),
        govt_service: as.is_govt_service ? 'Y' : 'N',
      },
    })),
    ...(profile.experiences ?? []).map((ex) => ({
      sortDate: ex.date_from || '0000-00-00',
      row: {
        from: formatDmy(ex.date_from) || 'N/A',
        to: ex.date_to ? formatDmy(ex.date_to) : 'PRESENT',
        position_title: na(ex.position_title).toUpperCase(),
        department_company: na(ex.company_name).toUpperCase(),
        monthly_salary: formatMoney(ex.monthly_salary) || 'N/A',
        salary_grade_step: formatSgStep(ex.salary_grade),
        appointment_status: na(ex.appointment_status).toUpperCase(),
        govt_service: (ex.govt_service || 'Y').toUpperCase().startsWith('Y') ? 'Y' : 'N',
      },
    })),
  ].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

  const allWork = combinedWorkRaw.map((w) => w.row);

  // Trainings (21 rows on Page 3, overflow on C5)
  const allTrainings = (profile.trainings ?? []).map((tr: EmployeeTrainingRow) => ({
    title: na(tr.title).toUpperCase(),
    date_from: formatDmy(tr.date_from) || 'N/A',
    date_to: formatDmy(tr.date_to) || formatDmy(tr.date_from) || 'N/A',
    hours: na(tr.number_of_hours),
    ld_type: na(tr.ld_type).toUpperCase(),
    sponsored_by: na(tr.sponsored_by).toUpperCase(),
  }));

  // Voluntary Work (7 rows on Page 3, overflow on C10)
  const allVoluntary = (profile.voluntary_works ?? []).map((vw: EmployeeVoluntaryWorkRow) => ({
    organization: na(vw.organization_name).toUpperCase(),
    date_from: formatDmy(vw.date_from) || 'N/A',
    date_to: formatDmy(vw.date_to) || 'N/A',
    hours: na(vw.number_of_hours),
    nature_of_work: na(vw.nature_of_work).toUpperCase(),
  }));

  // Other Info (Skills/Hobbies, Recognitions, Memberships — 7 rows on Page 3, overflow on C11)
  const maxOtherLen = Math.max(
    profile.hobbies?.length ?? 0,
    profile.recognitions?.length ?? 0,
    profile.memberships?.length ?? 0,
  );
  const allOther: PdsOtherInfoRow[] = [];
  for (let i = 0; i < maxOtherLen; i++) {
    allOther.push({
      skill_hobby: profile.hobbies?.[i]?.description?.toUpperCase() || 'N/A',
      recognition: profile.recognitions?.[i]?.description?.toUpperCase() || 'N/A',
      membership: profile.memberships?.[i]?.description?.toUpperCase() || 'N/A',
    });
  }

  const fam = profile.family;

  return {
    surname: na(profile.surname).toUpperCase(),
    first_name: na(profile.first_name).toUpperCase(),
    middle_name: na(profile.middle_name).toUpperCase(),
    name_extension: na(profile.name_extension).toUpperCase(),
    birth_date_dmy: formatDmy(profile.birth_date) || 'N/A',
    birth_place: na(profile.birth_place).toUpperCase(),
    sex: profile.sex === 'F' ? 'F' : 'M',
    civil_status: civilStatus,
    civil_status_other: civilOther,
    height_m: profile.height_m ? Number(profile.height_m).toFixed(2) : 'N/A',
    weight_kg: profile.weight_kg ? String(profile.weight_kg) : 'N/A',
    blood_type: na(profile.blood_type).toUpperCase(),
    umid_id_no: na(profile.gsis),
    pagibig_no: na(profile.pagibig),
    philhealth_no: na(profile.philhealth),
    philsys_pcn: na(profile.sss !== '' ? profile.sss : 'N/A'),
    tin_no: na(profile.tin),
    agency_employee_no: na(profile.employee_no),
    citizenship_filipino: !isDual || citUpper.includes('FILIPINO'),
    citizenship_dual: isDual,
    dual_by_birth: isDual,
    dual_by_naturalization: false,
    dual_country: isDual ? profile.citizenship || '' : '',
    residential,
    permanent,
    telephone_no: 'N/A',
    mobile_no: na(profile.contact_no),
    email_address: profile.bir_email || profile.alternate_email || 'N/A',
    spouse: {
      surname: na(fam?.spouse_surname).toUpperCase(),
      first_name: na(fam?.spouse_first_name).toUpperCase(),
      name_extension: 'N/A',
      middle_name: na(fam?.spouse_middle_name).toUpperCase(),
      occupation: na(fam?.spouse_occupation).toUpperCase(),
      employer: na(fam?.spouse_employer).toUpperCase(),
      business_address: na(fam?.spouse_business_address).toUpperCase(),
      telephone_no: na(fam?.spouse_contact_no),
    },
    father: {
      surname: na(fam?.father_surname).toUpperCase(),
      first_name: na(fam?.father_first_name).toUpperCase(),
      name_extension: 'N/A',
      middle_name: na(fam?.father_middle_name).toUpperCase(),
    },
    mother: {
      maiden_name: na(fam?.mother_maiden_surname).toUpperCase(),
      surname: na(fam?.mother_maiden_surname || fam?.mother_surname).toUpperCase(),
      first_name: na(fam?.mother_first_name).toUpperCase(),
      middle_name: na(fam?.mother_middle_name).toUpperCase(),
    },
    children_page1: mappedChildren.slice(0, 12),
    children_c7: mappedChildren.slice(12),
    education_page1: educationPage1,
    education_c8: educationC8,
    eligibilities_page2: allEligibilities.slice(0, 7),
    eligibilities_c9: allEligibilities.slice(7),
    work_page2: allWork.slice(0, 24),
    work_c6: allWork.slice(24),
    trainings_page3: allTrainings.slice(0, 17),
    trainings_c5: allTrainings.slice(17),
    voluntary_page3: allVoluntary.slice(0, 9),
    voluntary_c10: allVoluntary.slice(9),
    other_page3: allOther.slice(0, 7),
    other_c11: allOther.slice(7),
    page4: customPage4 ?? buildDefaultPage4Answers(profile),
    avatar_path: profile.avatar_path || '',
  };
}
