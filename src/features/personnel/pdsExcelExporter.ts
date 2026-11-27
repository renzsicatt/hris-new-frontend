import type { Pds2026Document } from './pds2026Mapper';

const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

// =========================================================================
// CRC32 + ZERO-DEPENDENCY ZIP READER & WRITER (BROWSER NATIVE STREAMS)
// =========================================================================

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressed as unknown as BufferSource);
  writer.close();
  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.length;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

async function unzipArchive(buffer: ArrayBuffer): Promise<Map<string, Uint8Array>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdPos = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) {
    throw new Error('Invalid XLSX archive: EOCD not found');
  }

  const totalEntries = view.getUint16(eocdPos + 10, true);
  let cdOffset = view.getUint32(eocdPos + 16, true);
  const entries = new Map<string, Uint8Array>();

  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) {
      throw new Error('Invalid Central Directory entry');
    }
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);

    const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) {
      entries.set(name, new Uint8Array(rawSlice));
    } else if (method === 8) {
      entries.set(name, await inflateRaw(rawSlice));
    } else {
      throw new Error(`Unsupported ZIP compression method: ${method}`);
    }

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

function createBinaryZipArchive(files: { path: string; data: Uint8Array }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  files.forEach((f) => {
    const nameBytes = encoder.encode(f.path);
    const dataBytes = f.data;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

// =========================================================================
// OFFICIAL CSC REVISED 2026 TEMPLATE PATCHER (EXACT CELL COORDINATES)
// =========================================================================

function colLettersToIndex(letters: string): number {
  let n = 0;
  for (let i = 0; i < letters.length; i++) {
    n = n * 26 + (letters.charCodeAt(i) - 64);
  }
  return n;
}

function parseRef(cellRef: string): { col: string; colIdx: number; row: number } {
  const m = /^([A-Z]+)(\d+)$/.exec(cellRef);
  if (!m) throw new Error(`Invalid cell ref: ${cellRef}`);
  return { col: m[1], colIdx: colLettersToIndex(m[1]), row: Number(m[2]) };
}

function setWorksheetCell(
  xmlDoc: XMLDocument,
  cellRef: string,
  value: string | number,
  asNumeric = false,
): void {
  const { colIdx, row } = parseRef(cellRef);
  const sheetData = xmlDoc.getElementsByTagNameNS(MAIN_NS, 'sheetData')[0];
  if (!sheetData) return;

  let rowEl: Element | null = null;
  const rows = Array.from(sheetData.getElementsByTagNameNS(MAIN_NS, 'row'));
  for (const r of rows) {
    const rNum = Number(r.getAttribute('r'));
    if (rNum === row) {
      rowEl = r;
      break;
    }
    if (rNum > row) {
      rowEl = xmlDoc.createElementNS(MAIN_NS, 'row');
      rowEl.setAttribute('r', String(row));
      sheetData.insertBefore(rowEl, r);
      break;
    }
  }
  if (!rowEl) {
    rowEl = xmlDoc.createElementNS(MAIN_NS, 'row');
    rowEl.setAttribute('r', String(row));
    sheetData.appendChild(rowEl);
  }

  let cellEl: Element | null = null;
  const cells = Array.from(rowEl.getElementsByTagNameNS(MAIN_NS, 'c'));
  for (const c of cells) {
    const ref = c.getAttribute('r') || '';
    const parsed = parseRef(ref);
    if (parsed.colIdx === colIdx) {
      cellEl = c;
      break;
    }
    if (parsed.colIdx > colIdx) {
      cellEl = xmlDoc.createElementNS(MAIN_NS, 'c');
      cellEl.setAttribute('r', cellRef);
      rowEl.insertBefore(cellEl, c);
      break;
    }
  }
  if (!cellEl) {
    cellEl = xmlDoc.createElementNS(MAIN_NS, 'c');
    cellEl.setAttribute('r', cellRef);
    rowEl.appendChild(cellEl);
  }

  // Clear existing value/formula/inlineStr children while preserving style `s`
  while (cellEl.firstChild) {
    cellEl.removeChild(cellEl.firstChild);
  }
  cellEl.removeAttribute('t');

  const strVal = String(value);
  if (strVal === '') {
    return;
  }

  if (asNumeric) {
    const vEl = xmlDoc.createElementNS(MAIN_NS, 'v');
    vEl.textContent = strVal;
    cellEl.appendChild(vEl);
  } else {
    cellEl.setAttribute('t', 'inlineStr');
    const isEl = xmlDoc.createElementNS(MAIN_NS, 'is');
    const tEl = xmlDoc.createElementNS(MAIN_NS, 't');
    tEl.setAttribute('xml:space', 'preserve');
    tEl.textContent = strVal;
    isEl.appendChild(tEl);
    cellEl.appendChild(isEl);
  }
}

function patchSheetXml(
  entries: Map<string, Uint8Array>,
  sheetPath: string,
  mutator: (xmlDoc: XMLDocument) => void,
): void {
  const raw = entries.get(sheetPath);
  if (!raw) return;
  const decoder = new TextDecoder('utf-8');
  const encoder = new TextEncoder();
  const parser = new DOMParser();
  const serializer = new XMLSerializer();

  const xmlDoc = parser.parseFromString(decoder.decode(raw), 'application/xml');
  mutator(xmlDoc);
  entries.set(sheetPath, encoder.encode(serializer.serializeToString(xmlDoc)));
}

function patchVmlCheckboxes(
  entries: Map<string, Uint8Array>,
  vmlPath: string,
  checkedByLink: Record<string, boolean>,
): void {
  const raw = entries.get(vmlPath);
  if (!raw) return;
  const decoder = new TextDecoder('utf-8');
  const encoder = new TextEncoder();
  let vml = decoder.decode(raw);

  vml = vml.replace(
    /(<x:ClientData\b[^>]*ObjectType="Checkbox"[^>]*>)([\s\S]*?)(<\/x:ClientData>)/g,
    (full, openTag: string, inner: string, closeTag: string) => {
      const m = /<x:FmlaLink>\s*([A-Z0-9$]+)\s*<\/x:FmlaLink>/.exec(inner);
      if (!m) return full;
      const cellRef = m[1].replace(/\$/g, '');
      if (!(cellRef in checkedByLink)) return full;
      const cleaned = inner.replace(/\s*<x:Checked>[\s\S]*?<\/x:Checked>/g, '').replace(/\s*<x:Checked\/>/g, '');
      if (checkedByLink[cellRef]) {
        return `${openTag}${cleaned}\n   <x:Checked>1</x:Checked>${closeTag}`;
      }
      return `${openTag}${cleaned}${closeTag}`;
    },
  );

  entries.set(vmlPath, encoder.encode(vml));
}

function patchSheetCtrlProps(
  entries: Map<string, Uint8Array>,
  relsPath: string,
  checkedByLink: Record<string, boolean>,
): void {
  const relsRaw = entries.get(relsPath);
  if (!relsRaw) return;
  const decoder = new TextDecoder('utf-8');
  const encoder = new TextEncoder();
  const relsXml = decoder.decode(relsRaw);

  const matches = relsXml.matchAll(/Target="\.\.\/ctrlProps\/(ctrlProp\d+\.xml)"/g);
  for (const m of matches) {
    const ctrlPath = `xl/ctrlProps/${m[1]}`;
    const ctrlRaw = entries.get(ctrlPath);
    if (!ctrlRaw) continue;
    let ctrlXml = decoder.decode(ctrlRaw);
    const linkMatch = /fmlaLink="\$?([A-Z]+\d+)"/.exec(ctrlXml);
    if (!linkMatch) continue;
    const ref = linkMatch[1].replace(/\$/g, '');
    if (!(ref in checkedByLink)) continue;

    ctrlXml = ctrlXml.replace(/\s+checked="[^"]*"/g, '');
    if (checkedByLink[ref]) {
      ctrlXml = ctrlXml.replace(/objectType="CheckBox"/, 'objectType="CheckBox" checked="Checked"');
    }
    entries.set(ctrlPath, encoder.encode(ctrlXml));
  }
}

async function fillOfficialCscTemplate(
  templateBuffer: ArrayBuffer,
  doc: Pds2026Document,
): Promise<Uint8Array> {
  const entries = await unzipArchive(templateBuffer);
  const p4 = doc.page4;

  // 1. SHEET 1 (C1 — Personal Info, Family, Education)
  const s1Checks: Record<string, boolean> = {
    J13: doc.citizenship_filipino,
    K13: doc.citizenship_dual,
    L14: doc.citizenship_dual && doc.dual_by_birth,
    M14: doc.citizenship_dual && doc.dual_by_naturalization,
    D16: doc.sex === 'M',
    E16: doc.sex === 'F',
    D17: doc.civil_status === 'SINGLE',
    E17: doc.civil_status === 'MARRIED',
    D18: doc.civil_status === 'WIDOWED',
    E18: doc.civil_status === 'SOLO PARENT',
    E19: doc.civil_status === 'SEPARATED',
    D20: doc.civil_status === 'OTHERS',
  };

  patchSheetXml(entries, 'xl/worksheets/sheet1.xml', (x) => {
    setWorksheetCell(x, 'D10', doc.surname);
    setWorksheetCell(x, 'D11', doc.first_name);
    setWorksheetCell(x, 'N11', doc.name_extension);
    setWorksheetCell(x, 'D12', doc.middle_name);
    setWorksheetCell(x, 'D13', doc.birth_date_dmy);
    setWorksheetCell(x, 'D15', doc.birth_place);

    Object.entries(s1Checks).forEach(([ref, val]) => {
      setWorksheetCell(x, ref, val ? 1 : 0, true);
    });
    if (doc.civil_status === 'OTHERS' && doc.civil_status_other) {
      setWorksheetCell(x, 'E20', doc.civil_status_other);
    }

    setWorksheetCell(x, 'D22', doc.height_m);
    setWorksheetCell(x, 'D24', doc.weight_kg);
    setWorksheetCell(x, 'D25', doc.blood_type);
    setWorksheetCell(x, 'D27', doc.umid_id_no);
    setWorksheetCell(x, 'D29', doc.pagibig_no);
    setWorksheetCell(x, 'D31', doc.philhealth_no);
    setWorksheetCell(x, 'D32', doc.philsys_pcn);
    setWorksheetCell(x, 'D33', doc.tin_no);
    setWorksheetCell(x, 'D34', doc.agency_employee_no);

    // 17. Residential Address
    setWorksheetCell(x, 'I17', doc.residential.house_lot);
    setWorksheetCell(x, 'L17', doc.residential.street);
    setWorksheetCell(x, 'I19', doc.residential.subdivision);
    setWorksheetCell(x, 'L19', doc.residential.barangay);
    setWorksheetCell(x, 'I22', doc.residential.city);
    setWorksheetCell(x, 'L22', doc.residential.province);
    setWorksheetCell(x, 'I24', doc.residential.zip_code);

    // 18. Permanent Address
    setWorksheetCell(x, 'I25', doc.permanent.house_lot);
    setWorksheetCell(x, 'L25', doc.permanent.street);
    setWorksheetCell(x, 'I27', doc.permanent.subdivision);
    setWorksheetCell(x, 'L27', doc.permanent.barangay);
    setWorksheetCell(x, 'I29', doc.permanent.city);
    setWorksheetCell(x, 'L29', doc.permanent.province);
    setWorksheetCell(x, 'I31', doc.permanent.zip_code);

    // 19..21 Contact
    setWorksheetCell(x, 'I32', doc.telephone_no);
    setWorksheetCell(x, 'I33', doc.mobile_no);
    setWorksheetCell(x, 'I34', doc.email_address);

    // 22..25 Family Background
    setWorksheetCell(x, 'D36', doc.spouse.surname);
    setWorksheetCell(x, 'D37', doc.spouse.first_name);
    setWorksheetCell(x, 'H37', doc.spouse.name_extension);
    setWorksheetCell(x, 'D38', doc.spouse.middle_name);
    setWorksheetCell(x, 'D39', doc.spouse.occupation);
    setWorksheetCell(x, 'D40', doc.spouse.employer);
    setWorksheetCell(x, 'D41', doc.spouse.business_address);
    setWorksheetCell(x, 'D42', doc.spouse.telephone_no);

    for (let i = 0; i < 12; i++) {
      const r = 37 + i;
      const ch = doc.children_page1[i];
      setWorksheetCell(x, `I${r}`, ch ? ch.full_name : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `M${r}`, ch ? ch.birth_date_dmy : i === 0 ? 'N/A' : '');
    }

    setWorksheetCell(x, 'D44', doc.father.surname);
    setWorksheetCell(x, 'D45', doc.father.first_name);
    setWorksheetCell(x, 'H45', doc.father.name_extension);
    setWorksheetCell(x, 'D46', doc.father.middle_name);

    setWorksheetCell(x, 'D48', doc.mother.surname);
    setWorksheetCell(x, 'D49', doc.mother.first_name);
    setWorksheetCell(x, 'D50', doc.mother.middle_name);

    // 26. Educational Background (rows 55..59)
    doc.education_page1.forEach((ed, idx) => {
      const r = 55 + idx;
      setWorksheetCell(x, `D${r}`, ed.school_name);
      setWorksheetCell(x, `G${r}`, ed.degree_course);
      setWorksheetCell(x, `J${r}`, ed.period_from);
      setWorksheetCell(x, `K${r}`, ed.period_to);
      setWorksheetCell(x, `L${r}`, ed.units_earned);
      setWorksheetCell(x, `M${r}`, ed.year_graduated);
      setWorksheetCell(x, `N${r}`, ed.honors_received);
    });

    setWorksheetCell(x, 'L61', p4.date_accomplished);
  });
  patchVmlCheckboxes(entries, 'xl/drawings/vmlDrawing1.vml', s1Checks);
  patchSheetCtrlProps(entries, 'xl/worksheets/_rels/sheet1.xml.rels', s1Checks);

  // 2. SHEET 2 (C2 — Civil Service Eligibility & Work Experience)
  patchSheetXml(entries, 'xl/worksheets/sheet2.xml', (x) => {
    for (let i = 0; i < 7; i++) {
      const r = 5 + i;
      const el = doc.eligibilities_page2[i];
      setWorksheetCell(x, `A${r}`, el ? el.title : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `F${r}`, el ? el.rating : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `G${r}`, el ? el.exam_date : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `I${r}`, el ? el.exam_place : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `L${r}`, el ? el.license_no : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `M${r}`, el ? el.valid_until : i === 0 ? 'N/A' : '');
    }

    for (let i = 0; i < 24; i++) {
      const r = 18 + i;
      const w = doc.work_page2[i];
      setWorksheetCell(x, `A${r}`, w ? w.from : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `C${r}`, w ? w.to : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `D${r}`, w ? w.position_title : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `G${r}`, w ? w.department_company : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `J${r}`, w ? w.monthly_salary : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `K${r}`, w ? w.salary_grade_step : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `L${r}`, w ? w.appointment_status : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `M${r}`, w ? w.govt_service : i === 0 ? 'N/A' : '');
    }

    setWorksheetCell(x, 'J43', p4.date_accomplished);
  });

  // 3. SHEET 3 (C3 — L&D, Voluntary Work, Other Information)
  patchSheetXml(entries, 'xl/worksheets/sheet3.xml', (x) => {
    for (let i = 0; i < 17; i++) {
      const r = 5 + i;
      const tr = doc.trainings_page3[i];
      setWorksheetCell(x, `A${r}`, tr ? tr.title : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `E${r}`, tr ? tr.date_from : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `F${r}`, tr ? tr.date_to : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `G${r}`, tr ? tr.hours : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `H${r}`, tr ? tr.ld_type : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `I${r}`, tr ? tr.sponsored_by : i === 0 ? 'N/A' : '');
    }

    for (let i = 0; i < 9; i++) {
      const r = 27 + i;
      const vw = doc.voluntary_page3[i];
      setWorksheetCell(x, `A${r}`, vw ? vw.organization : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `E${r}`, vw ? vw.date_from : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `F${r}`, vw ? vw.date_to : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `G${r}`, vw ? vw.hours : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `H${r}`, vw ? vw.nature_of_work : i === 0 ? 'N/A' : '');
    }

    for (let i = 0; i < 7; i++) {
      const r = 39 + i;
      const ot = doc.other_page3[i];
      setWorksheetCell(x, `A${r}`, ot ? ot.skill_hobby : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `C${r}`, ot ? ot.recognition : i === 0 ? 'N/A' : '');
      setWorksheetCell(x, `I${r}`, ot ? ot.membership : i === 0 ? 'N/A' : '');
    }

    setWorksheetCell(x, 'I47', p4.date_accomplished);
  });

  // 4. SHEET 4 (C4 — Questions 34..40, References 41, Gov ID & Date Accomplished)
  const s4Checks: Record<string, boolean> = {
    H3: p4.q34a,
    J3: !p4.q34a,
    H8: p4.q34b,
    J8: !p4.q34b,
    H13: p4.q35a,
    J13: !p4.q35a,
    H18: p4.q35b,
    J18: !p4.q35b,
    H23: p4.q36,
    J23: !p4.q36,
    H27: p4.q37,
    J27: !p4.q37,
    H31: p4.q38a,
    J31: !p4.q38a,
    H34: p4.q38b,
    J34: !p4.q38b,
    H37: p4.q39,
    J37: !p4.q39,
    H43: p4.q40a,
    J43: !p4.q40a,
    H45: p4.q40b,
    J45: !p4.q40b,
    H47: p4.q40c,
    J47: !p4.q40c,
  };

  patchSheetXml(entries, 'xl/worksheets/sheet4.xml', (x) => {
    Object.entries(s4Checks).forEach(([ref, val]) => {
      setWorksheetCell(x, ref, val ? 1 : 0, true);
    });
    setWorksheetCell(x, 'H6', p4.q34a ? 1 : 0, true);

    setWorksheetCell(x, 'I11', p4.q34a || p4.q34b ? p4.q34_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'I15', p4.q35a ? p4.q35a_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'L19', p4.q35b ? p4.q35b_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'L20', p4.q35b ? p4.q35b_date_filed || 'N/A' : 'N/A');
    setWorksheetCell(x, 'L21', p4.q35b ? p4.q35b_status || 'N/A' : 'N/A');
    setWorksheetCell(x, 'I25', p4.q36 ? p4.q36_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'I29', p4.q37 ? p4.q37_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'L32', p4.q38a ? p4.q38a_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'L35', p4.q38b ? p4.q38b_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'I39', p4.q39 ? p4.q39_country || 'N/A' : 'N/A');
    setWorksheetCell(x, 'J44', p4.q40a ? p4.q40a_details || 'N/A' : 'N/A');
    setWorksheetCell(x, 'J46', p4.q40b ? p4.q40b_id || 'N/A' : 'N/A');
    setWorksheetCell(x, 'J48', p4.q40c ? p4.q40c_id || 'N/A' : 'N/A');

    // 41. References (rows 52..54)
    p4.references.forEach((ref, idx) => {
      const r = 52 + idx;
      setWorksheetCell(x, `A${r}`, ref.name || 'N/A');
      setWorksheetCell(x, `G${r}`, ref.address || 'N/A');
      setWorksheetCell(x, `H${r}`, ref.contact || 'N/A');
    });

    // Gov Issued ID & Date Accomplished
    setWorksheetCell(x, 'D61', p4.gov_id_type || 'N/A');
    setWorksheetCell(x, 'D62', p4.gov_id_no || 'N/A');
    setWorksheetCell(x, 'D64', p4.gov_id_issuance || 'N/A');
    setWorksheetCell(x, 'G64', p4.date_accomplished);
  });
  patchVmlCheckboxes(entries, 'xl/drawings/vmlDrawing2.vml', s4Checks);
  patchSheetCtrlProps(entries, 'xl/worksheets/_rels/sheet4.xml.rels', s4Checks);

  // 5..11 CONTINUATION SHEETS (C5..C11)
  patchSheetXml(entries, 'xl/worksheets/sheet5.xml', (x) => {
    doc.trainings_c5.forEach((tr, i) => {
      const r = 6 + i;
      setWorksheetCell(x, `A${r}`, tr.title);
      setWorksheetCell(x, `E${r}`, tr.date_from);
      setWorksheetCell(x, `F${r}`, tr.date_to);
      setWorksheetCell(x, `G${r}`, tr.hours);
      setWorksheetCell(x, `H${r}`, tr.ld_type);
      setWorksheetCell(x, `I${r}`, tr.sponsored_by);
    });
    setWorksheetCell(x, 'H50', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet6.xml', (x) => {
    doc.work_c6.forEach((w, i) => {
      const r = 7 + i;
      setWorksheetCell(x, `A${r}`, w.from);
      setWorksheetCell(x, `C${r}`, w.to);
      setWorksheetCell(x, `D${r}`, w.position_title);
      setWorksheetCell(x, `G${r}`, w.department_company);
      setWorksheetCell(x, `J${r}`, w.monthly_salary);
      setWorksheetCell(x, `K${r}`, w.salary_grade_step);
      setWorksheetCell(x, `L${r}`, w.appointment_status);
      setWorksheetCell(x, `M${r}`, w.govt_service);
    });
    setWorksheetCell(x, 'I40', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet7.xml', (x) => {
    doc.children_c7.forEach((ch, i) => {
      const r = 4 + i;
      setWorksheetCell(x, `I${r}`, ch.full_name);
      setWorksheetCell(x, `L${r}`, ch.birth_date_dmy);
    });
    setWorksheetCell(x, 'I24', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet8.xml', (x) => {
    doc.education_c8.forEach((ed, i) => {
      const r = 6 + i;
      setWorksheetCell(x, `A${r}`, ed.level_label);
      setWorksheetCell(x, `D${r}`, ed.school_name);
      setWorksheetCell(x, `G${r}`, ed.degree_course);
      setWorksheetCell(x, `J${r}`, ed.period_from);
      setWorksheetCell(x, `K${r}`, ed.period_to);
      setWorksheetCell(x, `L${r}`, ed.units_earned);
      setWorksheetCell(x, `M${r}`, ed.year_graduated);
      setWorksheetCell(x, `N${r}`, ed.honors_received);
    });
    setWorksheetCell(x, 'L43', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet9.xml', (x) => {
    doc.eligibilities_c9.forEach((el, i) => {
      const r = 5 + i;
      setWorksheetCell(x, `A${r}`, el.title);
      setWorksheetCell(x, `F${r}`, el.rating);
      setWorksheetCell(x, `G${r}`, el.exam_date);
      setWorksheetCell(x, `I${r}`, el.exam_place);
      setWorksheetCell(x, `J${r}`, el.license_no);
      setWorksheetCell(x, `K${r}`, el.valid_until);
    });
    setWorksheetCell(x, 'I29', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet10.xml', (x) => {
    doc.voluntary_c10.forEach((vw, i) => {
      const r = 6 + i;
      setWorksheetCell(x, `A${r}`, vw.organization);
      setWorksheetCell(x, `E${r}`, vw.date_from);
      setWorksheetCell(x, `F${r}`, vw.date_to);
      setWorksheetCell(x, `G${r}`, vw.hours);
      setWorksheetCell(x, `H${r}`, vw.nature_of_work);
    });
    setWorksheetCell(x, 'I35', p4.date_accomplished);
  });

  patchSheetXml(entries, 'xl/worksheets/sheet11.xml', (x) => {
    doc.other_c11.forEach((ot, i) => {
      const r = 4 + i;
      setWorksheetCell(x, `A${r}`, ot.skill_hobby);
      setWorksheetCell(x, `C${r}`, ot.recognition);
      setWorksheetCell(x, `I${r}`, ot.membership);
    });
    setWorksheetCell(x, 'H35', p4.date_accomplished);
  });

  const archiveFiles: { path: string; data: Uint8Array }[] = [];
  entries.forEach((data, path) => {
    archiveFiles.push({ path, data });
  });

  return createBinaryZipArchive(archiveFiles);
}

// =========================================================================
// STANDALONE FALLBACK GENERATOR (USED IF STATIC TEMPLATE IS UNREACHABLE)
// =========================================================================

type StyleIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

interface CellDef {
  r: number;
  c: number;
  v: string;
  s: StyleIndex;
}

interface MergeDef {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

interface SheetModel {
  name: string;
  colWidths: number[];
  rowHeights: Record<number, number>;
  cells: Map<string, CellDef>;
  merges: MergeDef[];
}

function colLetter(col: number): string {
  let n = col;
  let res = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    res = String.fromCharCode(65 + rem) + res;
    n = Math.floor((n - 1) / 26);
  }
  return res;
}

function xmlEscape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

class SheetBuilder {
  public sheet: SheetModel;

  constructor(name: string, colWidths: number[]) {
    this.sheet = {
      name,
      colWidths,
      rowHeights: {},
      cells: new Map(),
      merges: [],
    };
  }

  setRowHeight(r: number, height: number): void {
    this.sheet.rowHeights[r] = height;
  }

  cell(r: number, c: number, v: string, s: StyleIndex = 7): void {
    this.sheet.cells.set(`${r}:${c}`, { r, c, v, s });
  }

  box(
    r1: number,
    c1: number,
    r2: number,
    c2: number,
    v: string,
    s: StyleIndex,
    rowHeight?: number,
  ): void {
    if (rowHeight && r1 === r2) {
      this.setRowHeight(r1, rowHeight);
    }
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        this.cell(r, c, r === r1 && c === c1 ? v : '', s);
      }
    }
    if (r2 > r1 || c2 > c1) {
      this.sheet.merges.push({ r1, c1, r2, c2 });
    }
  }
}

function sheetToXml(sheet: SheetModel): string {
  const colsXml = sheet.colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  let maxRow = 1;
  sheet.cells.forEach((c) => {
    if (c.r > maxRow) maxRow = c.r;
  });

  const rowsByNum = new Map<number, CellDef[]>();
  sheet.cells.forEach((c) => {
    const arr = rowsByNum.get(c.r) ?? [];
    arr.push(c);
    rowsByNum.set(c.r, arr);
  });

  const rowStrings: string[] = [];
  for (let r = 1; r <= maxRow; r++) {
    const rowCells = (rowsByNum.get(r) ?? []).sort((a, b) => a.c - b.c);
    if (rowCells.length === 0 && !sheet.rowHeights[r]) continue;
    const htAttr = sheet.rowHeights[r] ? ` ht="${sheet.rowHeights[r]}" customHeight="1"` : '';
    const cellsXml = rowCells
      .map((cell) => {
        const ref = `${colLetter(cell.c)}${cell.r}`;
        if (cell.v === '') {
          return `<c r="${ref}" s="${cell.s}"/>`;
        }
        return `<c r="${ref}" s="${cell.s}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(cell.v)}</t></is></c>`;
      })
      .join('');
    rowStrings.push(`<row r="${r}"${htAttr}>${cellsXml}</row>`);
  }

  const mergesXml =
    sheet.merges.length > 0
      ? `<mergeCells count="${sheet.merges.length}">${sheet.merges
          .map((m) => `<mergeCell ref="${colLetter(m.c1)}${m.r1}:${colLetter(m.c2)}${m.r2}"/>`)
          .join('')}</mergeCells>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0" showGridLines="1"/></sheetViews>
  <cols>${colsXml}</cols>
  <sheetData>${rowStrings.join('')}</sheetData>
  ${mergesXml}
  <pageMargins left="0.25" right="0.25" top="0.3" bottom="0.3" header="0.15" footer="0.15"/>
  <pageSetup paperSize="5" orientation="portrait" fitToWidth="1" fitToHeight="1"/>
</worksheet>`;
}

function buildFallbackWorkbook(doc: Pds2026Document): Uint8Array {
  const encoder = new TextEncoder();
  const c1 = new SheetBuilder('C1', [16, 20, 20, 16, 16, 18]);
  c1.box(1, 1, 1, 6, 'CS Form No. 212 (Revised 2026) — PERSONAL DATA SHEET', 2, 24);
  c1.box(2, 1, 2, 6, 'I. PERSONAL INFORMATION', 4, 20);
  c1.box(3, 1, 3, 2, 'SURNAME', 5, 18);
  c1.box(3, 3, 3, 6, doc.surname, 7, 18);
  c1.box(4, 1, 4, 2, 'FIRST NAME', 5, 18);
  c1.box(4, 3, 4, 4, doc.first_name, 7, 18);
  c1.box(4, 5, 4, 5, 'NAME EXT.', 6, 18);
  c1.box(4, 6, 4, 6, doc.name_extension, 8, 18);
  c1.box(5, 1, 5, 2, 'MIDDLE NAME', 5, 18);
  c1.box(5, 3, 5, 6, doc.middle_name, 7, 18);

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="9"/><name val="Arial Narrow"/></font>
    <font><b/><sz val="10"/><name val="Arial Narrow"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="12">
    ${Array.from({ length: 12 })
      .map(() => '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/>')
      .join('')}
  </cellXfs>
</styleSheet>`;

  const files = [
    {
      path: '[Content_Types].xml',
      data: encoder.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`),
    },
    {
      path: '_rels/.rels',
      data: encoder.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    },
    {
      path: 'xl/workbook.xml',
      data: encoder.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="C1" sheetId="1" r:id="rId1"/></sheets>
</workbook>`),
    },
    {
      path: 'xl/_rels/workbook.xml.rels',
      data: encoder.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),
    },
    { path: 'xl/styles.xml', data: encoder.encode(stylesXml) },
    { path: 'xl/worksheets/sheet1.xml', data: encoder.encode(sheetToXml(c1.sheet)) },
  ];

  return createBinaryZipArchive(files);
}

function triggerXlsxDownload(zipBytes: Uint8Array, doc: Pds2026Document): void {
  const blob = new Blob([zipBytes as unknown as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeSurname = doc.surname.replace(/[^A-Z0-9_-]+/gi, '_');
  const safeFirst = doc.first_name.replace(/[^A-Z0-9_-]+/gi, '_');
  a.href = url;
  a.download = `CS_Form_No._212_Revised_2026_${safeSurname}_${safeFirst}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportPds2026ToExcel(doc: Pds2026Document): Promise<void> {
  try {
    const res = await fetch('/templates/CS_Form_No._212_Revised_2026_PDS.xlsx');
    if (res.ok && typeof DecompressionStream !== 'undefined') {
      const templateBuffer = await res.arrayBuffer();
      const filledBytes = await fillOfficialCscTemplate(templateBuffer, doc);
      triggerXlsxDownload(filledBytes, doc);
      return;
    }
  } catch {
    // Fall back to standalone generator if template fetch fails
  }

  const fallbackBytes = buildFallbackWorkbook(doc);
  triggerXlsxDownload(fallbackBytes, doc);
}
