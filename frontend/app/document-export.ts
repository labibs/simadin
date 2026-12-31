import Swal from "sweetalert2";

type ExportQuestion = Record<string, unknown> & { id: number };
type ExamGroup = { subject: string; kitab: string; level: string; grade: string; semester: string; year: string; questions: ExportQuestion[] };

export type ExportReport = {
  name: string;
  studentNumber: string;
  classroom: string;
  semester: string;
  year: string;
  homeroomTeacherName: string;
  subjects: { name: string; kitab: string; score: number | null; classAverage: number | null; kkm: number | null; predicate: string | null; description: string }[];
  attitudes: Record<string, unknown>;
  personality: Record<string, unknown>;
  attendance: Record<string, unknown>;
  notes: string;
  total: number;
  average: number | null;
  rank: number;
  totalStudents: number;
};

type ZipFile = { name: string; data: Uint8Array };

const encoder = new TextEncoder();
const xml = (value: unknown) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const textValue = (value: unknown) => value && typeof value === "object" ? JSON.stringify(value) : String(value ?? "").trim();
const dateName = () => new Date().toISOString().slice(0, 10);

export function cleanQuestionText(value: unknown): string {
  return String(value ?? "").replace(/^\s*(?:(?:No\.?\s*)?\d+\s*[.)\-:]\s*)+/i, "").trim();
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zip(files: ZipFile[], mime = "application/zip"): Blob {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (view: DataView, at: number, value: number) => view.setUint16(at, value, true);
  const u32 = (view: DataView, at: number, value: number) => view.setUint32(at, value, true);
  for (const file of files) {
    const name = encoder.encode(file.name);
    const crc = crc32(file.data);
    const head = new Uint8Array(30 + name.length);
    const hv = new DataView(head.buffer);
    u32(hv, 0, 0x04034b50); u16(hv, 4, 20); u16(hv, 6, 0x0800); u16(hv, 8, 0);
    u16(hv, 10, 0); u16(hv, 12, 0); u32(hv, 14, crc); u32(hv, 18, file.data.length); u32(hv, 22, file.data.length);
    u16(hv, 26, name.length); u16(hv, 28, 0); head.set(name, 30);
    local.push(head, file.data);
    const record = new Uint8Array(46 + name.length);
    const cv = new DataView(record.buffer);
    u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x0800); u16(cv, 10, 0);
    u16(cv, 12, 0); u16(cv, 14, 0); u32(cv, 16, crc); u32(cv, 20, file.data.length); u32(cv, 24, file.data.length);
    u16(cv, 28, name.length); u16(cv, 30, 0); u16(cv, 32, 0); u16(cv, 34, 0); u16(cv, 36, 0); u32(cv, 38, 0); u32(cv, 42, offset);
    record.set(name, 46); central.push(record); offset += head.length + file.data.length;
  }
  const centralSize = central.reduce((total, part) => total + part.length, 0);
  const end = new Uint8Array(22); const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  return new Blob([...local, ...central, end].map((part) => part.buffer as ArrayBuffer), { type: mime });
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = url; link.download = filename; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function packageDocx(body: string): Blob {
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="22"/></w:rPr></w:style></w:styles>`;
  const files = [
    { name: "[Content_Types].xml", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`) },
    { name: "_rels/.rels", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`) },
    { name: "word/document.xml", data: encoder.encode(documentXml) },
    { name: "word/styles.xml", data: encoder.encode(styles) },
    { name: "word/_rels/document.xml.rels", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`) },
  ];
  return zip(files, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
}

function para(text: unknown, options: { bold?: boolean; center?: boolean; size?: number; pageBreak?: boolean } = {}): string {
  const value = xml(text);
  const isArabic = /[\u0600-\u06ff]/.test(String(text ?? ""));
  const pPr = `${options.center ? "<w:jc w:val=\"center\"/>" : ""}${options.pageBreak ? "<w:pageBreakBefore/>" : ""}`;
  const rPr = `${options.bold ? "<w:b/>" : ""}${options.size ? `<w:sz w:val="${options.size}"/>` : ""}${isArabic ? "<w:rtl/><w:lang w:val=\"ar-SA\"/>" : ""}`;
  return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ""}<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ""}<w:t xml:space="preserve">${value}</w:t></w:r></w:p>`;
}

function table(rows: unknown[][], widths?: number[]): string {
  const grid = widths ?? rows[0]?.map(() => Math.floor(9000 / Math.max(rows[0]?.length ?? 1, 1))) ?? [];
  const gridXml = grid.map((width) => `<w:gridCol w:w="${width}"/>`).join("");
  const rowXml = rows.map((row, rowIndex) => `<w:tr>${row.map((cell, cellIndex) => `<w:tc><w:tcPr><w:tcW w:w="${grid[cellIndex] ?? 1800}" w:type="dxa"/></w:tcPr>${para(cell, { bold: rowIndex === 0 })}</w:tc>`).join("")}</w:tr>`).join("");
  return `<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="5"/><w:left w:val="single" w:sz="5"/><w:bottom w:val="single" w:sz="5"/><w:right w:val="single" w:sz="5"/><w:insideH w:val="single" w:sz="5"/><w:insideV w:val="single" w:sz="5"/></w:tblBorders></w:tblPr><w:tblGrid>${gridXml}</w:tblGrid>${rowXml}</w:tbl>`;
}

function optionList(question: ExportQuestion): { label: string; text: string }[] {
  return Array.isArray(question.options) ? question.options.flatMap((value, index) => {
    if (typeof value === "string") return [{ label: String.fromCharCode(65 + index), text: value }];
    if (value && typeof value === "object") {
      const choice = value as Record<string, unknown>;
      return [{ label: textValue(choice.label) || String.fromCharCode(65 + index), text: textValue(choice.text) }];
    }
    return [];
  }) : [];
}

function examGroups(questions: ExportQuestion[]): ExamGroup[] {
  const groups = new Map<string, ExamGroup>();
  for (const question of questions) {
    const subject = question.subject as Record<string, unknown> | undefined;
    const grade = question.grade as Record<string, unknown> | undefined;
    const level = grade?.level as Record<string, unknown> | undefined;
    const semester = question.semester as Record<string, unknown> | undefined;
    const academicYear = semester?.academicYear as Record<string, unknown> | undefined;
    const group: ExamGroup = {
      subject: textValue(subject?.name) || "Mata Pelajaran",
      kitab: textValue(subject?.kitab),
      level: textValue(level?.name),
      grade: textValue(grade?.name),
      semester: textValue(semester?.name),
      year: textValue(academicYear?.name),
      questions: [],
    };
    const key = [question.subject_id ?? subject?.id ?? group.subject, subject?.kitab ?? "", question.grade_id ?? grade?.id ?? "tanpa-kelas", question.semester_id ?? semester?.id ?? "tanpa-semester"].join("|");
    const existing = groups.get(key) ?? group;
    existing.questions.push(question);
    groups.set(key, existing);
  }
  return [...groups.values()].sort((left, right) => left.subject.localeCompare(right.subject, "id")
    || left.kitab.localeCompare(right.kitab, "id")
    || left.level.localeCompare(right.level, "id")
    || left.grade.localeCompare(right.grade, "id")
    || left.semester.localeCompare(right.semester, "id"));
}

const questionSections = [
  { type: "multiple_choice", label: "A. Pilihan Ganda", instruction: "Pilihlah jawaban yang paling tepat!" },
  { type: "short_answer", label: "B. Isian Singkat", instruction: "Isilah titik-titik atau jawablah dengan singkat dan tepat!" },
  { type: "essay", label: "C. Uraian", instruction: "Jawablah pertanyaan berikut dengan jelas dan benar!" },
] as const;

function questionType(question: ExportQuestion) {
  return question.type === "multiple_choice" ? "Pilihan Ganda" : question.type === "essay" ? "Uraian" : "Isian Singkat";
}

export function exportQuestions(questions: ExportQuestion[], format: "word" | "excel" | "pdf", printWindow?: Window | null) {
  const groups = examGroups(questions);
  const title = "Bank-Soal";
  if (format === "excel") {
    const rows: unknown[][] = [["No.", "Mata Pelajaran", "Kitab", "Tingkatan", "Kelas", "Semester", "Bagian", "Jenis", "Topik", "Soal", "Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D", "Kunci Jawaban"]];
    groups.forEach((group) => {
      rows.push(["", group.subject, group.kitab, group.level, group.grade, group.semester, "", "", "", "", "", "", "", "", ""]);
      questionSections.forEach((section) => {
        const subset = group.questions.filter((question) => question.type === section.type);
        if (!subset.length) return;
        rows.push(["", "", "", "", "", "", section.label, "", "", "", "", "", "", "", ""]);
        subset.forEach((question, index) => {
          const choices = optionList(question);
          rows.push([index + 1, group.subject, group.kitab, group.level, group.grade, group.semester, section.label, questionType(question), question.topic ?? "", cleanQuestionText(question.content), ...["A", "B", "C", "D"].map((label) => choices.find((choice) => choice.label === label)?.text ?? ""), question.answer_key ?? ""]);
        });
      });
    });
    download(packageXlsx(rows), `${title}-${dateName()}.xlsx`);
    return;
  }
  if (format === "pdf") {
    printHtml(`${title} ${dateName()}`, examHtml(groups), "", printWindow);
    return;
  }
  let body = "";
  groups.forEach((group, groupIndex) => {
    body += para("MADRASAH DINIYAH AWALIYAH HIDAYATUSH SHIBYAN", { bold: true, center: true, size: 26 });
    body += para("SOAL UJIAN SEMESTER", { bold: true, center: true, size: 25 });
    body += para(`TAHUN PELAJARAN ${group.year}`, { center: true, size: 21 });
    body += para("Nama: ................................................     No. Peserta: ........................");
    body += para(`Tingkatan: ${group.level || "................"}     Kelas: ${group.grade || "................"}     Semester: ${group.semester || "................"}`);
    body += para(`Mata Pelajaran: ${group.subject}${group.kitab ? `     Kitab: ${group.kitab}` : ""}`, { bold: true });
    questionSections.forEach((section) => {
      const subset = group.questions.filter((question) => question.type === section.type);
      if (!subset.length) return;
      body += para(section.label, { bold: true });
      body += para(section.instruction);
      subset.forEach((question, index) => {
        body += para(`${index + 1}. ${cleanQuestionText(question.content)}`);
        if (section.type === "multiple_choice") optionList(question).forEach((choice) => { body += para(`${choice.label}. ${choice.text}`); });
        body += para("");
      });
    });
    if (groupIndex < groups.length - 1) body += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
  });
  download(packageDocx(body), `${title}-${dateName()}.docx`);
}

function packageXlsx(rows: unknown[][]): Blob {
  const column = (index: number) => { let value = ""; for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) value = String.fromCharCode(65 + ((n - 1) % 26)) + value; return value; };
  const sheetRows = rows.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map((value, colIndex) => typeof value === "number" && Number.isFinite(value) ? `<c r="${column(colIndex)}${rowIndex + 1}"><v>${value}</v></c>` : `<c r="${column(colIndex)}${rowIndex + 1}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`).join("")}</row>`).join("");
  const files = [
    { name: "[Content_Types].xml", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`) },
    { name: "_rels/.rels", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`) },
    { name: "xl/workbook.xml", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`) },
    { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`) },
    { name: "xl/worksheets/sheet1.xml", data: encoder.encode(`<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`) },
  ];
  return zip(files, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}

function examHtml(groups: ExamGroup[]) {
  return `<main class="exam">${groups.map((group, groupIndex) => `<section class="exam-page ${groupIndex ? "page-break" : ""}"><header><strong>MADRASAH DINIYAH AWALIYAH HIDAYATUSH SHIBYAN</strong><h1>SOAL UJIAN SEMESTER</h1><p>TAHUN PELAJARAN ${xml(group.year)}</p></header><div class="identity"><span>Nama: ..............................................</span><span>No. Peserta: ........................</span><span>Tingkatan: ${xml(group.level || "................")}</span><span>Kelas: ${xml(group.grade || "................")}</span><span>Semester: ${xml(group.semester || "................")}</span></div><h2>Mata Pelajaran: ${xml(group.subject)}</h2>${group.kitab ? `<p class="kitab">Kitab: ${xml(group.kitab)}</p>` : ""}${questionSections.map((section) => { const list = group.questions.filter((question) => question.type === section.type); if (!list.length) return ""; return `<section class="question-section"><h3>${xml(section.label)}</h3><p class="instruction">${xml(section.instruction)}</p><ol>${list.map((question) => `<li><div dir="auto">${xml(cleanQuestionText(question.content))}</div>${section.type === "multiple_choice" ? `<div class="choices">${optionList(question).map((choice) => `<span dir="auto"><b>${xml(choice.label)}.</b> ${xml(choice.text)}</span>`).join("")}</div>` : ""}</li>`).join("")}</ol></section>`; }).join("")}</section>`).join("")}</main>`;
}

function printHtml(title: string, content: string, extraStyles = "", target?: Window | null) {
  const win = target ?? window.open("", "_blank");
  if (!win) {
    void Swal.fire({
      icon: "info",
      title: "Pratinjau belum terbuka",
      text: "Izinkan pop-up di browser untuk membuka pratinjau cetak PDF.",
      confirmButtonText: "Mengerti",
      confirmButtonColor: "#287a4f",
      customClass: { popup: "simadin-swal-popup", title: "simadin-swal-title", htmlContainer: "simadin-swal-copy", confirmButton: "simadin-swal-confirm" },
    });
    return;
  }
  win.document.write(previewDocument(title, content, extraStyles));
  win.document.close(); win.focus(); window.setTimeout(() => win.print(), 350);
}

function previewDocument(title: string, content: string, extraStyles = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${xml(title)}</title><style>body{font:12pt "Times New Roman",serif;color:#111}.exam{max-width:190mm;margin:auto}.exam-page{padding:0 5mm}.page-break{break-before:page}.exam header{text-align:center;border-bottom:1px solid #111;margin-bottom:18px;padding-bottom:8px}.exam h1{font-size:15pt;margin:5px}.exam h2{font-size:13pt;margin:12px 0 4px}.exam h3{font-size:12pt;margin-top:20px}.exam .identity{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:14px 0}.exam .kitab{margin:0 0 12px}.exam .instruction{margin:0 0 4px}.exam ol{padding-left:24px}.exam li{margin:12px 0}.choices{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:7px 0 0 16px} @page{size:A4;margin:18mm}${extraStyles}</style></head><body>${content}</body></html>`;
}

export function questionPreviewDocument(questions: ExportQuestion[]) {
  return previewDocument("Pratinjau Bank Soal", examHtml(examGroups(questions)), ".exam-page{min-height:260mm;margin:8mm auto;padding:12mm;border:1px solid #d9dfd9;background:#fff;box-shadow:0 2px 9px #00000010}.exam-page.page-break{break-before:auto}.exam-page .identity{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:14px 0}.exam-page .kitab{margin:0 0 12px}.exam-page .question-section h3{margin:17px 0 4px}.exam-page .instruction{margin:0 0 4px}.exam-page ol{padding-left:24px}.exam-page li{padding-left:3px}");
}

export function reportPreviewDocument(reports: ExportReport[]) {
  return previewDocument("Pratinjau Rapor", `<main class="reports">${reports.map((report, index) => reportHtml(report, index > 0)).join("")}</main>`, `${reportPrintStyles}.report{min-height:250mm;margin:8mm auto;padding:10mm;border:1px solid #d9dfd9;background:#fff;box-shadow:0 2px 9px #00000010}.report.page-break{break-before:auto}`);
}

export function exportReports(reports: ExportReport[], format: "word" | "excel" | "pdf", printWindow?: Window | null) {
  const name = `Rapor-${dateName()}`;
  if (format === "excel") {
    const rows: unknown[][] = [["NIS", "Nama Santri", "Kelas", "Semester", "Mata Pelajaran", "Kitab", "KKM", "Nilai", "Predikat", "Rata-rata Kelas", "Deskripsi", "Sikap", "Kepribadian", "Kehadiran", "Catatan Pengembangan", "Wali Kelas"]];
    for (const report of reports) for (const subject of report.subjects) rows.push([report.studentNumber, report.name, report.classroom, report.semester, subject.name, subject.kitab ?? "", subject.kkm ?? "", subject.score ?? "", subject.predicate ?? "", subject.classAverage ?? "", subject.description, JSON.stringify(report.attitudes), JSON.stringify(report.personality), JSON.stringify(report.attendance), report.notes, report.homeroomTeacherName]);
    download(packageXlsx(rows), `${name}.xlsx`); return;
  }
  const html = `<main class="reports">${reports.map((report, index) => reportHtml(report, index > 0)).join("")}</main>`;
  if (format === "pdf") { printHtml(name, html, reportPrintStyles, printWindow); return; }
  let body = "";
  reports.forEach((report, index) => {
    body += para("MADRASAH DINIYAH AWALIYAH HIDAYATUSH SHIBYAN", { bold: true, center: true, size: 24 });
    body += para("LAPORAN HASIL BELAJAR", { bold: true, center: true, size: 24 });
    body += para(`TAHUN PELAJARAN ${report.year}`, { center: true });
    body += table([["No. Induk", report.studentNumber, "Kelas", report.classroom], ["Nama Santri", report.name, "Semester", report.semester]]);
    body += para("A. Sikap", { bold: true });
    body += table([["No.", "Sikap", "Keterangan"], ...Object.entries(report.attitudes).map(([key, value], i) => [String(i + 1), key, textValue(value)])]);
    body += para("B. Capaian Kompetensi", { bold: true });
    body += table([["No.", "Mata Pelajaran", "Kitab", "KKM", "Nilai", "Predikat", "Nilai rata-rata kelas", "Deskripsi"], ...report.subjects.map((subject, i) => [String(i + 1), subject.name, subject.kitab, subject.kkm === null ? "" : subject.kkm.toFixed(2), subject.score === null ? "" : subject.score.toFixed(2), subject.predicate ?? "", subject.classAverage === null ? "" : subject.classAverage.toFixed(2), subject.description])]);
    body += para(`Jumlah nilai: ${report.total}`); body += para(`Nilai rata-rata: ${report.average === null ? "" : report.average.toFixed(2)}`); body += para(`Peringkat: ${report.rank} dari ${report.totalStudents} santri`);
    body += para("C. Penilaian Kepribadian", { bold: true });
    body += table([["No.", "Kepribadian", "Keterangan"], ...Object.entries(report.personality).map(([key, value], i) => [String(i + 1), key, textValue(value)])]);
    body += para("D. Kehadiran", { bold: true });
    body += table([["No.", "Kehadiran", "Keterangan"], ...Object.entries(report.attendance).map(([key, value], i) => [String(i + 1), key, textValue(value)])]);
    body += para("Catatan Pengembangan Diri", { bold: true }); body += para(report.notes || " ");
    body += para("Wali Santri                                                Mengetahui,"); body += para("                                                         Wali Kelas"); body += para("\n\n\n(................................)                         (" + (report.homeroomTeacherName || "................................") + ")");
    if (index < reports.length - 1) body += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
  });
  download(packageDocx(body), `${name}.docx`);
}

function reportHtml(report: ExportReport, pageBreak: boolean) {
  const rows = report.subjects.map((subject, index) => `<tr><td>${index + 1}</td><td>${xml(subject.name)}</td><td>${xml(subject.kitab)}</td><td>${subject.kkm === null ? "" : subject.kkm.toFixed(2)}</td><td>${subject.score === null ? "" : subject.score.toFixed(2)}</td><td>${xml(subject.predicate)}</td><td>${subject.classAverage === null ? "" : subject.classAverage.toFixed(2)}</td><td>${xml(subject.description)}</td></tr>`).join("");
  const simpleRows = (data: Record<string, unknown>) => Object.entries(data).map(([key, value], index) => `<tr><td>${index + 1}</td><td>${xml(key)}</td><td>${xml(value)}</td></tr>`).join("");
  return `<section class="report ${pageBreak ? "page-break" : ""}"><header><b>MADRASAH DINIYAH AWALIYAH HIDAYATUSH SHIBYAN</b><h1>LAPORAN HASIL BELAJAR</h1><p>TAHUN PELAJARAN ${xml(report.year)}</p></header><div class="identity"><span>No. Induk: ${xml(report.studentNumber)}</span><span>Kelas: ${xml(report.classroom)}</span><span>Nama Santri: ${xml(report.name)}</span><span>Semester: ${xml(report.semester)}</span></div><h2>A. Sikap</h2><table><tr><th>No.</th><th>Sikap</th><th>Keterangan</th></tr>${simpleRows(report.attitudes)}</table><h2>B. Capaian Kompetensi</h2><table><tr><th>No.</th><th>Mata Pelajaran</th><th>Kitab</th><th>KKM</th><th>Nilai</th><th>Predikat</th><th>Nilai rata-rata kelas</th><th>Deskripsi</th></tr>${rows}<tr><th colspan="4">Jumlah nilai: ${report.total}</th><th colspan="4">Rata-rata: ${report.average === null ? "" : report.average.toFixed(2)} &nbsp; Peringkat: ${report.rank} dari ${report.totalStudents}</th></tr></table><h2>C. Penilaian Kepribadian</h2><table><tr><th>No.</th><th>Kepribadian</th><th>Keterangan</th></tr>${simpleRows(report.personality)}</table><h2>D. Kehadiran</h2><table><tr><th>No.</th><th>Kehadiran</th><th>Keterangan</th></tr>${simpleRows(report.attendance)}</table><h2 class="notes-title">Catatan Pengembangan Diri</h2><div class="notes">${xml(report.notes)}</div><footer><span>Wali Santri</span><span>Mengetahui,<br>${xml(report.classroom)}<br>Wali Kelas<br><br><strong>${xml(report.homeroomTeacherName || "................................")}</strong></span></footer></section>`;
}

export const reportPrintStyles = `.reports{font:10pt "Times New Roman",serif;color:#111}.report{max-width:190mm;margin:0 auto;page-break-after:always}.report header{text-align:center;border-bottom:1px solid #111;padding-bottom:5px}.report h1{font-size:13pt;margin:4px}.report h2{font-size:10pt;margin:12px 0 4px}.report table{width:100%;border-collapse:collapse;margin:4px 0}.report td,.report th{border:1px solid #222;padding:4px}.report th{font-weight:bold}.identity{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:14px 0}.notes-title{text-align:center;border:1px solid #222;padding:6px}.notes{min-height:45px;border:1px solid #222;padding:6px}.report footer{display:flex;justify-content:space-between;margin:35px 20px 0}.report footer span{min-width:35%;text-align:center}.report.page-break{break-before:page}@page{size:A4;margin:15mm}`;
