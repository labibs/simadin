"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { apiBaseUrl, apiFetch } from "./api-client";
import { Icon } from "./icon-component";
import { cleanQuestionText, exportQuestions, exportReports, questionPreviewDocument, reportPreviewDocument, type ExportReport } from "./document-export";

type Field = {
  key: string;
  label: string;
  kind?: "text" | "number" | "date" | "email" | "password" | "boolean" | "textarea" | "select";
  required?: boolean;
  lookup?: { resource: string; labelPaths: string[]; valuePath?: string };
  options?: { value: string; label: string }[];
};

type Resource = { key: string; label: string; fields: Field[] };
type Row = Record<string, unknown> & { id: number };
type SelectOption = { value: string; label: string; context?: { classroomId: string; gradeId: string; academicYearId: string; semesterId: string; subjectId: string; teacherName: string; teacherEmail: string } };
type QuestionChoice = { label: string; text: string };
type HomeroomForm = { spiritualRating: string; spiritualDescription: string; socialRating: string; socialDescription: string; personality: Record<string, string>; sickDays: string; leaveDays: string; unexplainedDays: string };
type PreviewState = { kind: "questions"; questions: Row[]; document: string } | { kind: "reports"; reports: ExportReport[]; document: string };

const emptyHomeroomForm = (): HomeroomForm => ({ spiritualRating: "", spiritualDescription: "", socialRating: "", socialDescription: "", personality: { Sikap: "", Kerajinan: "", Kebersihan: "" }, sickDays: "0", leaveDays: "0", unexplainedDays: "0" });

function lookupValue(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => {
    if (value && typeof value === "object") return (value as Record<string, unknown>)[key];
    return undefined;
  }, source);
}

const resources: Record<string, Resource[]> = {
  akademik: [
    { key: "academic-years", label: "Tahun ajaran", fields: [{ key: "name", label: "Nama tahun ajaran", required: true }, { key: "starts_on", label: "Tanggal mulai", kind: "date" }, { key: "ends_on", label: "Tanggal selesai", kind: "date" }, { key: "is_default", label: "Jadikan tahun ajaran default", kind: "boolean" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "semesters", label: "Semester", fields: [{ key: "academic_year_id", label: "Tahun ajaran", kind: "select", required: true, lookup: { resource: "academic-years", labelPaths: ["name"] } }, { key: "name", label: "Nama semester", required: true }, { key: "starts_on", label: "Tanggal mulai", kind: "date" }, { key: "ends_on", label: "Tanggal selesai", kind: "date" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "levels", label: "Tingkatan", fields: [{ key: "name", label: "Nama tingkatan", required: true }, { key: "sort_order", label: "Urutan", kind: "number" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "grades", label: "Kelas/tingkat", fields: [{ key: "level_id", label: "Jenjang", kind: "select", required: true, lookup: { resource: "levels", labelPaths: ["name"] } }, { key: "name", label: "Nama kelas", required: true }, { key: "sort_order", label: "Urutan", kind: "number" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "subjects", label: "Mata pelajaran dan kitab", fields: [{ key: "code", label: "Kode" }, { key: "name", label: "Nama mata pelajaran", required: true }, { key: "kitab", label: "Kitab" }, { key: "kkm", label: "KKM", kind: "number" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "subject-offerings", label: "Mata pelajaran per kelas", fields: [{ key: "grade_id", label: "Kelas/tingkat", kind: "select", required: true, lookup: { resource: "grades", labelPaths: ["level.name", "name"] } }, { key: "subject_id", label: "Mata pelajaran/kitab", kind: "select", required: true, lookup: { resource: "subjects", labelPaths: ["name", "kitab"] } }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
  ],
  data: [
    { key: "students", label: "Santri", fields: [{ key: "student_number", label: "NIS" }, { key: "name", label: "Nama santri", required: true }, { key: "date_of_birth", label: "Tanggal lahir", kind: "date" }, { key: "status", label: "Status", kind: "select", required: true, options: [{ value: "active", label: "Aktif" }, { value: "inactive", label: "Nonaktif" }] }] },
    { key: "teachers", label: "Guru", fields: [{ key: "teacher_number", label: "NIG" }, { key: "name", label: "Nama guru", required: true }, { key: "email", label: "Email", kind: "email" }, { key: "phone", label: "Telepon" }, { key: "status", label: "Status", kind: "select", required: true, options: [{ value: "active", label: "Aktif" }, { value: "inactive", label: "Nonaktif" }] }] },
    { key: "enrollments", label: "Penempatan santri", fields: [{ key: "student_id", label: "Santri", kind: "select", required: true, lookup: { resource: "students", labelPaths: ["student_number", "name"] } }, { key: "grade_id", label: "Kelas", kind: "select", required: true, lookup: { resource: "grades", labelPaths: ["level.name", "name"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "status", label: "Status", kind: "select", required: true, options: [{ value: "active", label: "Aktif" }, { value: "inactive", label: "Tidak aktif" }] }] },
    { key: "teacher-assignments", label: "Penugasan guru mapel", fields: [{ key: "teacher_id", label: "Guru", kind: "select", required: true, lookup: { resource: "teachers", labelPaths: ["teacher_number", "name"] } }, { key: "grade_id", label: "Kelas", kind: "select", required: true, lookup: { resource: "grades", labelPaths: ["level.name", "name"] } }, { key: "subject_id", label: "Mata pelajaran/kitab", kind: "select", required: true, lookup: { resource: "subjects", labelPaths: ["name", "kitab"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "homeroom-assignments", label: "Wali kelas", fields: [{ key: "teacher_id", label: "Guru", kind: "select", required: true, lookup: { resource: "teachers", labelPaths: ["teacher_number", "name"] } }, { key: "grade_id", label: "Kelas", kind: "select", required: true, lookup: { resource: "grades", labelPaths: ["level.name", "name"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
  ],
  nilai: [
    { key: "subject-grades", label: "Nilai mata pelajaran", fields: [{ key: "teacher_assignment_id", label: "Mapel, kelas, guru, semester", kind: "select", required: true, lookup: { resource: "teacher-assignments", labelPaths: ["subject.name", "subject.kitab", "classroom.grade.level.name", "classroom.grade.name", "teacher.name", "semester.name"] } }, { key: "student_enrollment_id", label: "Santri di kelas mapel", kind: "select", required: true, lookup: { resource: "enrollments", labelPaths: ["student.student_number", "student.name"] } }, { key: "raw_score", label: "Nilai", kind: "number", required: true }, { key: "predicate", label: "Predikat", kind: "select", required: true, options: [{ value: "A", label: "A" }, { value: "B", label: "B" }, { value: "C+", label: "C+" }, { value: "C", label: "C" }, { value: "D", label: "D" }] }, { key: "note", label: "Deskripsi", kind: "textarea" }] },
    { key: "student-assessments", label: "Nilai selain mapel", fields: [{ key: "student_enrollment_id", label: "Santri dan kelas", kind: "select", required: true, lookup: { resource: "enrollments", labelPaths: ["student.student_number", "student.name", "classroom.grade.level.name", "classroom.grade.name", "academicYear.name"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "category", label: "Jenis capaian", kind: "select", required: true, options: [{ value: "local_content", label: "Muatan lokal" }, { value: "other", label: "Penilaian lain" }] }, { key: "name", label: "Nama capaian (contoh: Praktik Ibadah)", required: true }, { key: "raw_score", label: "Nilai", kind: "number" }, { key: "predicate", label: "Predikat", kind: "select", options: [{ value: "A", label: "A" }, { value: "B", label: "B" }, { value: "C+", label: "C+" }, { value: "C", label: "C" }, { value: "D", label: "D" }] }, { key: "kkm", label: "KKM", kind: "number" }, { key: "note", label: "Deskripsi", kind: "textarea" }] },
    { key: "homeroom-records", label: "Sikap, kepribadian dan kehadiran", fields: [{ key: "student_enrollment_id", label: "Santri dan kelas", kind: "select", required: true, lookup: { resource: "enrollments", labelPaths: ["student.student_number", "student.name", "classroom.grade.level.name", "classroom.grade.name", "academicYear.name"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "development_notes", label: "Catatan pengembangan diri", kind: "textarea" }] },
  ],
  rapor: [
    { key: "report-cards", label: "Rapor kelas", fields: [{ key: "grade_id", label: "Kelas", kind: "select", required: true, lookup: { resource: "grades", labelPaths: ["level.name", "name"] } }, { key: "semester_id", label: "Semester", kind: "select", required: true, lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "status", label: "Status rapor", kind: "select", required: true, options: [{ value: "draft", label: "Draft" }] }, { key: "review_note", label: "Catatan", kind: "textarea" }] },
  ],
  ujian: [
    { key: "questions", label: "Bank soal", fields: [{ key: "subject_id", label: "Mata pelajaran/kitab", kind: "select", required: true, lookup: { resource: "subjects", labelPaths: ["name", "kitab"] } }, { key: "type", label: "Jenis soal", kind: "select", required: true, options: [{ value: "multiple_choice", label: "Pilihan ganda" }, { value: "short_answer", label: "Isian singkat" }, { value: "essay", label: "Uraian" }] }, { key: "content", label: "Isi soal", kind: "textarea", required: true }, { key: "grade_id", label: "Kelas/tingkat", kind: "select", required: true, lookup: { resource: "subject-offerings", labelPaths: ["grade.level.name", "grade.name"], valuePath: "grade_id" } }, { key: "semester_id", label: "Semester", kind: "select", lookup: { resource: "semesters", labelPaths: ["academicYear.name", "name"] } }, { key: "topic", label: "Topik" }] },
  ],
  pengaturan: [
    { key: "users", label: "Akun pengguna dan peran", fields: [{ key: "teacher_id", label: "Data guru", kind: "select", lookup: { resource: "teachers", labelPaths: ["teacher_number", "name", "email"] } }, { key: "name", label: "Nama pengguna", required: true }, { key: "email", label: "Email login", kind: "email", required: true }, { key: "role_admin", label: "Admin yayasan", kind: "boolean" }, { key: "is_active", label: "Akun aktif", kind: "boolean" }, { key: "password", label: "Kata sandi (kosongkan saat tidak ingin mengubah)", kind: "password" }] },
  ],
};

const emptyValue = (field: Field) => field.kind === "boolean" ? false : "";

function dateValueToInput(value: unknown): string {
  if (!value) return "";
  const rawDate = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function CrudWorkspace({ section, title, selectedResource, onResourceChange, userRoles = ["admin_yayasan"], academicYearId = "" }: { section: "akademik" | "data" | "nilai" | "rapor" | "ujian" | "evaluasi" | "pengaturan"; title: string; selectedResource?: string; onResourceChange?: (resource: string) => void; userRoles?: string[]; academicYearId?: string }) {
  const items = useMemo(() => section === "evaluasi" ? [...resources.ujian, ...resources.nilai, ...resources.rapor] : resources[section], [section]);
  const [resourceKey, setResourceKey] = useState(items[0].key);
  useEffect(() => {
    const next = items.find((item) => item.key === selectedResource)?.key ?? items[0].key;
    setResourceKey(next);
    setSelectedIds([]);
    setMoreMenuOpen(false);
  }, [items, selectedResource]);
  const resource = items.find((item) => item.key === resourceKey) ?? items[0];
  const canWrite = userRoles.includes("admin_yayasan")
    || (["questions", "subject-grades"].includes(resource.key) && userRoles.includes("guru_mapel"))
    || (["homeroom-records", "student-assessments"].includes(resource.key) && userRoles.includes("wali_kelas"));
  const [rows, setRows] = useState<Row[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [favoriteResources, setFavoriteResources] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lookupOptions, setLookupOptions] = useState<Record<string, SelectOption[]>>({});
  const [search, setSearch] = useState("");
  const [questionSubjectFilter, setQuestionSubjectFilter] = useState("");
  const [questionLevelFilter, setQuestionLevelFilter] = useState("");
  const [questionGradeFilter, setQuestionGradeFilter] = useState("");
  const [questionSemesterFilter, setQuestionSemesterFilter] = useState("");
  const [questionLevels, setQuestionLevels] = useState<SelectOption[]>([]);
  const [questionGrades, setQuestionGrades] = useState<SelectOption[]>([]);
  const [reportLevelFilter, setReportLevelFilter] = useState("");
  const [reportGradeFilter, setReportGradeFilter] = useState("");
  const [reportStudentFilter, setReportStudentFilter] = useState("");
  const [reportLevels, setReportLevels] = useState<SelectOption[]>([]);
  const [reportGrades, setReportGrades] = useState<SelectOption[]>([]);
  const [reportStudents, setReportStudents] = useState<SelectOption[]>([]);
  const [reportStudentClasses, setReportStudentClasses] = useState<Record<string, number[]>>({});
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [questionChoices, setQuestionChoices] = useState<QuestionChoice[]>([]);
  const [homeroomForm, setHomeroomForm] = useState<HomeroomForm>(emptyHomeroomForm);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const formOpen = Object.keys(form).length > 0;

  const loadRows = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const url = new URL(`${apiBaseUrl()}/${resource.key}`);
      url.searchParams.set("per_page", "100");
      if (search.trim()) url.searchParams.set("q", search.trim());
      if (resource.key === "questions" && questionSubjectFilter) url.searchParams.set("subject_id", questionSubjectFilter);
      if (resource.key === "questions" && questionLevelFilter) url.searchParams.set("level_id", questionLevelFilter);
      if (resource.key === "questions" && questionGradeFilter) url.searchParams.set("grade_id", questionGradeFilter);
      if (resource.key === "questions" && questionSemesterFilter) url.searchParams.set("semester_id", questionSemesterFilter);
      if (resource.key === "questions" && academicYearId) url.searchParams.set("academic_year_id", academicYearId);
      const response = await apiFetch(`/${resource.key}${url.search}`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Data gagal dimuat.");
      setRows(Array.isArray(body.data) ? body.data : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "API tidak dapat dihubungi.");
    } finally {
      setBusy(false);
    }
  }, [resource.key, search, questionSubjectFilter, questionLevelFilter, questionGradeFilter, questionSemesterFilter, academicYearId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRows(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRows]);

  useEffect(() => setSelectedIds([]), [resource.key, search, questionSubjectFilter, questionLevelFilter, questionGradeFilter, questionSemesterFilter, reportLevelFilter, reportGradeFilter, reportStudentFilter]);

  useEffect(() => {
    let active = true;
    if (resource.key !== "questions") return () => { active = false; };
    void apiFetch("/levels?per_page=100").then((response) => response.json()).then((body) => {
      if (active) setQuestionLevels((Array.isArray(body.data) ? body.data : []).map((row: Row) => ({ value: String(row.id), label: String(row.name) })));
    }).catch(() => { if (active) setError("Daftar tingkatan bank soal gagal dimuat."); });
    return () => { active = false; };
  }, [resource.key]);

  useEffect(() => {
    let active = true;
    setQuestionGrades([]);
    if (resource.key !== "questions" || !questionLevelFilter) return () => { active = false; };
    void apiFetch(`/grades?level_id=${questionLevelFilter}&per_page=100`).then((response) => response.json()).then((body) => {
      if (active) setQuestionGrades((Array.isArray(body.data) ? body.data : []).map((row: Row) => ({ value: String(row.id), label: String(row.name) })));
    }).catch(() => { if (active) setError("Daftar kelas bank soal gagal dimuat."); });
    return () => { active = false; };
  }, [resource.key, questionLevelFilter]);

  useEffect(() => {
    let active = true;
    const lookupFields = resource.fields.filter((field) => field.lookup);
    setLookupOptions({});
    if (lookupFields.length === 0) return;

    void Promise.all(lookupFields.map(async (field) => {
      const response = await apiFetch(`/${field.lookup!.resource}?per_page=100`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || `Pilihan untuk ${field.label} gagal dimuat.`);
      const options = (Array.isArray(body.data) ? body.data : []).map((row: Row): SelectOption => {
        const label = field.lookup!.labelPaths
          .map((path) => lookupValue(row, path))
          .filter((value) => value !== undefined && value !== null && String(value).trim() !== "")
          .map(String)
          .join(" · ");
        const classroomId = lookupValue(row, "classroom_id") ?? lookupValue(row, "classroom.id");
        const gradeId = lookupValue(row, "grade_id") ?? lookupValue(row, "classroom.grade_id");
        const academicYearId = lookupValue(row, "academic_year_id") ?? lookupValue(row, "classroom.academic_year_id") ?? lookupValue(row, "semester.academic_year_id");
        const subjectId = lookupValue(row, "subject_id");
        const semesterId = lookupValue(row, "semester_id") ?? lookupValue(row, "semester.id");
        return { value: String(field.lookup!.valuePath ? lookupValue(row, field.lookup!.valuePath) : row.id), label: label || `${field.label} #${row.id}`, context: { classroomId: String(classroomId ?? ""), gradeId: String(gradeId ?? ""), academicYearId: String(academicYearId ?? ""), semesterId: String(semesterId ?? ""), subjectId: String(subjectId ?? ""), teacherName: String(row.name ?? ""), teacherEmail: String(row.email ?? "") } };
      });
      return [field.key, options] as const;
    })).then((entries) => {
      if (active) setLookupOptions(Object.fromEntries(entries));
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "Pilihan relasi gagal dimuat.");
    });

    return () => { active = false; };
  }, [resource]);

  useEffect(() => {
    let active = true;
    if (resource.key !== "report-cards") return () => { active = false; };
    void apiFetch("/levels?per_page=100").then((response) => response.json()).then((body) => {
      if (active) setReportLevels((Array.isArray(body.data) ? body.data : []).map((row: Row) => ({ value: String(row.id), label: String(row.name) })));
    }).catch(() => { if (active) setError("Daftar tingkatan gagal dimuat."); });
    return () => { active = false; };
  }, [resource.key]);

  useEffect(() => {
    let active = true;
    setReportGrades([]);
    if (resource.key !== "report-cards" || !reportLevelFilter) return () => { active = false; };
    void apiFetch(`/grades?level_id=${reportLevelFilter}&per_page=100`).then((response) => response.json()).then((body) => {
      if (active) setReportGrades((Array.isArray(body.data) ? body.data : []).map((row: Row) => ({ value: String(row.id), label: String(row.name) })));
    }).catch(() => { if (active) setError("Daftar kelas gagal dimuat."); });
    return () => { active = false; };
  }, [resource.key, reportLevelFilter]);

  useEffect(() => {
    let active = true;
    setReportStudents([]);
    setReportStudentClasses({});
    if (resource.key !== "report-cards" || !reportGradeFilter) return () => { active = false; };
    const matchingReports = rows.filter((row) => Number((row.classroom as Record<string, unknown> | undefined)?.grade_id) === Number(reportGradeFilter));
    const classes = [...new Map(matchingReports.map((row) => {
      const classroom = row.classroom as Record<string, unknown>;
      return [`${classroom.grade_id}-${classroom.academic_year_id}`, { gradeId: classroom.grade_id, academicYearId: classroom.academic_year_id }] as const;
    })).values()];
    void Promise.all(classes.map(async ({ gradeId, academicYearId }) => {
      const response = await apiFetch(`/enrollments?grade_id=${gradeId}&academic_year_id=${academicYearId}&per_page=100`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Daftar santri gagal dimuat.");
      return (Array.isArray(body.data) ? body.data : []) as Row[];
    })).then((enrollmentSets) => {
      if (!active) return;
      const byStudent = new Map<string, SelectOption>();
      const classIds = new Map<string, Set<number>>();
      for (const enrollment of enrollmentSets.flat()) {
        if (enrollment.status !== "active") continue;
        const student = enrollment.student as Record<string, unknown> | undefined;
        if (!student) continue;
        const id = String(student.id);
        byStudent.set(id, { value: id, label: [student.student_number, student.name].filter(Boolean).join(" · ") });
        const ids = classIds.get(id) ?? new Set<number>();
        ids.add(Number((enrollment.classroom as Record<string, unknown> | undefined)?.grade_id));
        classIds.set(id, ids);
      }
      setReportStudents([...byStudent.values()].sort((a, b) => a.label.localeCompare(b.label, "id")));
      setReportStudentClasses(Object.fromEntries([...classIds.entries()].map(([id, ids]) => [id, [...ids]])));
    }).catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Daftar santri gagal dimuat."); });
    return () => { active = false; };
  }, [resource.key, rows, reportGradeFilter]);

  useEffect(() => {
    if (!formOpen && !preview) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        if (preview) setPreview(null);
        else { setEditing(null); setForm({}); }
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [formOpen, busy, preview]);

  const openForm = (row?: Row) => {
    setEditing(row ?? null);
    if (resource.key === "homeroom-records") {
      const assessments = (row?.personality_assessments as Record<string, unknown> | undefined) ?? {};
      const spiritual = (assessments.spiritual ?? assessments["Sikap Spiritual"]) as Record<string, unknown> | string | undefined;
      const social = (assessments.social ?? assessments["Sikap Sosial"]) as Record<string, unknown> | string | undefined;
      const personality = (assessments.personality ?? assessments.kepribadian ?? assessments) as Record<string, unknown>;
      const attendance = (row?.attendance_summary as Record<string, unknown> | undefined) ?? {};
      const readRating = (value: Record<string, unknown> | string | undefined) => typeof value === "object" && value ? String(value.rating ?? "") : String(value ?? "");
      const readDescription = (value: Record<string, unknown> | string | undefined) => typeof value === "object" && value ? String(value.description ?? "") : "";
      const count = (...values: unknown[]) => {
        const value = values.find((item) => item !== undefined && item !== null);
        const parsed = Number.parseInt(String(value ?? 0), 10);
        return Number.isFinite(parsed) ? String(Math.max(0, parsed)) : "0";
      };
      setHomeroomForm({
        spiritualRating: readRating(spiritual),
        spiritualDescription: readDescription(spiritual),
        socialRating: readRating(social),
        socialDescription: readDescription(social),
        personality: { Sikap: String(personality.Sikap ?? ""), Kerajinan: String(personality.Kerajinan ?? ""), Kebersihan: String(personality.Kebersihan ?? "") },
        sickDays: count(attendance.sakit, attendance.Sakit),
        leaveDays: count(attendance.izin, attendance.Izin),
        unexplainedDays: count(attendance.tanpa_keterangan, attendance["Tanpa Keterangan"]),
      });
    } else {
      setHomeroomForm(emptyHomeroomForm());
    }
    if (resource.key === "questions") {
      const existing = Array.isArray(row?.options) ? row.options : [];
      const choices = existing.map((choice, index): QuestionChoice => {
        if (choice && typeof choice === "object") {
          const item = choice as Record<string, unknown>;
          return { label: String(item.label ?? String.fromCharCode(65 + index)), text: String(item.text ?? "") };
        }
        return { label: String.fromCharCode(65 + index), text: String(choice ?? "") };
      });
      setQuestionChoices(choices.length > 0 ? choices : ["A", "B", "C", "D"].map((label) => ({ label, text: "" })));
    } else {
      setQuestionChoices([]);
    }
    setForm(Object.fromEntries(resource.fields.map((field) => {
      if (resource.key === "questions" && field.key === "grade_id" && !row?.grade_id) {
        const subjectId = String(row?.subject_id ?? questionSubjectFilter);
        const availableGrades = (lookupOptions.grade_id ?? []).filter((option) => option.context?.subjectId === subjectId);
        if (availableGrades.length === 1) return [field.key, availableGrades[0].value];
      }
      const assignedRoles = Array.isArray(row?.roles) ? row.roles as string[] : [];
      if (resource.key === "users" && field.key === "role_admin") return [field.key, assignedRoles.includes("admin_yayasan")];
      const value = row?.[field.key] ?? (field.key === "grade_id" ? lookupValue(row, "classroom.grade_id") : undefined) ?? (resource.key === "questions" && field.key === "subject_id" ? questionSubjectFilter : emptyValue(field));
      const normalizedValue = resource.key === "questions" && field.key === "content" ? cleanQuestionText(value) : value;
      return [field.key, field.kind === "date" ? dateValueToInput(normalizedValue) : field.kind === "textarea" && normalizedValue !== "" && typeof normalizedValue !== "string" ? JSON.stringify(normalizedValue, null, 2) : normalizedValue];
    })));
    if (resource.key === "questions") setForm((current) => ({ ...current, answer_key: row?.answer_key ?? "" }));
    setError("");
    setNotice("");
  };

  const closeForm = () => {
    if (busy) return;
    setEditing(null);
    setForm({});
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = Object.fromEntries(resource.fields.map((field) => {
        const value = form[field.key];
        if (field.kind === "number" || (field.kind === "select" && field.lookup)) return [field.key, value === "" ? null : Number(value)];
        if (field.kind === "textarea" && ["personality_assessments", "attendance_summary", "options"].includes(field.key) && typeof value === "string" && value.trim()) {
          try {
            return [field.key, JSON.parse(value)];
          } catch {
            throw new Error(`${field.label} harus berupa JSON yang valid.`);
          }
        }
        return [field.key, value === "" ? null : value];
      }));
      if (resource.key === "users") {
        payload.is_admin = Boolean(payload.role_admin);
        delete payload.role_admin;
        if (!String(payload.password ?? "").trim()) delete payload.password;
        if (!payload.teacher_id && !payload.is_admin) throw new Error("Pilih data guru untuk membuat akun guru.");
      }
      if (resource.key === "questions") {
        payload.content = cleanQuestionText(payload.content);
        const isMultipleChoice = form.type === "multiple_choice";
        const choices = isMultipleChoice
          ? questionChoices.filter((choice) => choice.text.trim()).map((choice) => ({ label: choice.label, text: choice.text.trim() }))
          : [];
        if (isMultipleChoice && choices.length < 2) throw new Error("Soal pilihan ganda harus memiliki minimal dua pilihan jawaban.");
        Object.assign(payload, {
          options: isMultipleChoice ? choices : null,
          answer_key: isMultipleChoice ? form.answer_key || null : form.answer_key || null,
        });
      }
      if (resource.key === "homeroom-records") {
        Object.assign(payload, {
          personality_assessments: {
            spiritual: { rating: homeroomForm.spiritualRating || null, description: homeroomForm.spiritualDescription.trim() || null },
            social: { rating: homeroomForm.socialRating || null, description: homeroomForm.socialDescription.trim() || null },
            personality: homeroomForm.personality,
          },
          attendance_summary: {
            sakit: Number(homeroomForm.sickDays || 0),
            izin: Number(homeroomForm.leaveDays || 0),
            tanpa_keterangan: Number(homeroomForm.unexplainedDays || 0),
          },
        });
      }
      if (resource.key === "subject-grades") {
        Object.assign(payload, { component_name: String(editing?.component_name ?? "Nilai Akhir") });
      }
      if (["enrollments", "teacher-assignments", "homeroom-assignments", "report-cards"].includes(resource.key)) {
        const gradeId = Number(payload.grade_id);
        const semester = lookupOptions.semester_id?.find((option) => option.value === String(form.semester_id ?? ""));
        const academicYearId = Number(semester?.context?.academicYearId);
        if (!gradeId || !academicYearId) throw new Error("Pilih kelas dan tahun ajaran/semester yang sesuai.");
        const classroomResponse = await apiFetch("/classrooms/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ grade_id: gradeId, academic_year_id: academicYearId }),
        });
        const classroomBody = await classroomResponse.json();
        if (!classroomResponse.ok) throw new Error(classroomBody.message || "Kelas gagal disiapkan.");
        payload.classroom_id = Number(classroomBody.data.id);
        delete payload.grade_id;
      }
      const response = await apiFetch(`/${resource.key}${editing ? `/${editing.id}` : ""}`, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) {
        const validationMessages = Object.entries(body.errors ?? {})
          .flatMap(([field, messages]) => (Array.isArray(messages) ? messages : [messages]).map((message) => `${field}: ${String(message)}`))
          .join(" ");
        throw new Error(validationMessages || body.message || "Data gagal disimpan.");
      }
      setEditing(null);
      setForm({});
      setNotice("Data berhasil disimpan.");
      if (resource.key === "academic-years") window.dispatchEvent(new Event("academic-years-updated"));
      await loadRows();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data gagal disimpan.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row: Row) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Hapus data ini?",
      text: "Data akan dihapus atau diarsipkan sesuai aturan sistem.",
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#287a4f",
      cancelButtonColor: "#eef3ef",
      customClass: { popup: "simadin-swal-popup", title: "simadin-swal-title", htmlContainer: "simadin-swal-copy", confirmButton: "simadin-swal-confirm", cancelButton: "simadin-swal-cancel" },
    });
    if (!confirmation.isConfirmed) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/${resource.key}/${row.id}`, { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Data gagal dihapus.");
      setNotice(body.message || "Data berhasil dihapus.");
      await loadRows();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data gagal dihapus.");
    } finally {
      setBusy(false);
    }
  };

  const removeSelected = async () => {
    const selectedRows = orderedRows.filter((row) => selectedIds.includes(row.id));
    if (selectedRows.length === 0) return;
    const confirmation = await Swal.fire({
      icon: "warning",
      title: `Hapus ${selectedRows.length} data terpilih?`,
      text: "Data akan dihapus atau diarsipkan sesuai aturan sistem.",
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#287a4f",
      cancelButtonColor: "#eef3ef",
      customClass: { popup: "simadin-swal-popup", title: "simadin-swal-title", htmlContainer: "simadin-swal-copy", confirmButton: "simadin-swal-confirm", cancelButton: "simadin-swal-cancel" },
    });
    if (!confirmation.isConfirmed) return;
    setBusy(true);
    setError("");
    setNotice("");
    const failedIds: number[] = [];
    let deletedCount = 0;
    try {
      for (const row of selectedRows) {
        const response = await apiFetch(`/${resource.key}/${row.id}`, { method: "DELETE" });
        if (response.ok) deletedCount += 1;
        else failedIds.push(row.id);
      }
      setSelectedIds(failedIds);
      setNotice(`${deletedCount} data berhasil dihapus/diarsipkan${failedIds.length ? `; ${failedIds.length} gagal` : "."}`);
      await loadRows();
      if (failedIds.length > 0) setError("Sebagian data tidak dapat dihapus. Periksa data terpilih yang tersisa.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data terpilih gagal dihapus.");
    } finally {
      setBusy(false);
    }
  };

  const previewReport = async (row: Row) => {
    setBusy(true);
    setError("");
    try {
      const classroom = row.classroom as Record<string, unknown>;
      const semester = row.semester as Record<string, unknown>;
      const academicYearId = Number(classroom.academic_year_id);
      const gradeId = Number(classroom.grade_id);
      const semesterId = Number(row.semester_id);
      const fetchData = async (path: string): Promise<Row[]> => {
        const response = await apiFetch(path);
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || "Data rapor gagal dimuat.");
        return Array.isArray(body.data) ? body.data as Row[] : [];
      };
      const [enrollments, assignments, homeroomRecords, homeroomAssignments] = await Promise.all([
        fetchData(`/enrollments?grade_id=${gradeId}&academic_year_id=${academicYearId}&per_page=100`),
        fetchData(`/teacher-assignments?grade_id=${gradeId}&semester_id=${semesterId}&per_page=100`),
        fetchData(`/homeroom-records?semester_id=${semesterId}&per_page=100`),
        fetchData(`/homeroom-assignments?classroom_id=${Number(row.classroom_id)}&semester_id=${semesterId}&per_page=100`),
      ]);
      const homeroomTeacher = homeroomAssignments[0]?.teacher as Record<string, unknown> | undefined;
      const grades = (await Promise.all(assignments.map((assignment) => fetchData(`/subject-grades?teacher_assignment_id=${assignment.id}&per_page=100`)))).flat();
      const activeEnrollments = enrollments.filter((enrollment) => enrollment.status === "active");
      if (activeEnrollments.length === 0) throw new Error("Tidak ada penempatan santri aktif untuk kelas dan semester ini.");
      const extraAssessments = (await Promise.all(activeEnrollments.map((enrollment) => fetchData(`/student-assessments?student_enrollment_id=${enrollment.id}&semester_id=${semesterId}&per_page=100`)))).flat();
      const enrollmentIds = new Set(activeEnrollments.map((enrollment) => Number(enrollment.id)));
      const scopedGrades = grades.filter((grade) => enrollmentIds.has(Number(grade.student_enrollment_id)) && Number((grade.assignment as Record<string, unknown> | undefined)?.semester_id) === semesterId);
      const scopedRecords = homeroomRecords.filter((record) => enrollmentIds.has(Number(record.student_enrollment_id)));
      const reportSource = activeEnrollments.map((enrollment) => {
        const student = enrollment.student as Record<string, unknown> | undefined;
        const records = scopedGrades.filter((grade) => Number(grade.student_enrollment_id) === Number(enrollment.id));
        const subjectAssignments = assignments.map((assignment) => ({ assignment, subject: assignment.subject as Record<string, unknown> | undefined }));
        const extraSubjects = records.map((grade) => ({ assignment: grade.assignment as Record<string, unknown>, subject: ((grade.assignment as Record<string, unknown> | undefined)?.subject as Record<string, unknown> | undefined) }));
        const subjectMap = new Map<string, { name: string; kitab: string; score: number | null; classAverage: number | null; kkm: number | null; predicate: string | null; description: string }>();
        for (const item of [...subjectAssignments, ...extraSubjects]) {
          const subjectId = String(item.subject?.id ?? item.assignment.subject_id ?? "");
          if (!subjectId) continue;
          const subjectGradeRows = records.filter((grade) => String(((grade.assignment as Record<string, unknown> | undefined)?.subject as Record<string, unknown> | undefined)?.id ?? "") === subjectId);
          const subjectGrades = subjectGradeRows.map((grade) => Number(grade.raw_score)).filter(Number.isFinite);
          const descriptions = [...new Set(subjectGradeRows.map((grade) => String(grade.note ?? "").trim()).filter(Boolean))];
          subjectMap.set(subjectId, { name: String(item.subject?.name ?? "Mata Pelajaran"), kitab: String(item.subject?.kitab ?? ""), score: subjectGrades.length ? subjectGrades.reduce((sum, score) => sum + score, 0) / subjectGrades.length : null, classAverage: null, kkm: item.subject?.kkm === null || item.subject?.kkm === undefined ? null : Number(item.subject.kkm), predicate: String(subjectGradeRows.find((grade) => grade.predicate)?.predicate ?? "") || null, description: descriptions.join("; ") });
        }
        for (const assessment of extraAssessments.filter((item) => Number(item.student_enrollment_id) === Number(enrollment.id))) {
          const prefix = assessment.category === "local_content" ? "Muatan Lokal" : "Penilaian Lain";
          const name = `${prefix}: ${assessment.name}`;
          const score = assessment.raw_score === null || assessment.raw_score === undefined ? null : Number(assessment.raw_score);
          const kkm = assessment.kkm === null || assessment.kkm === undefined ? null : Number(assessment.kkm);
          subjectMap.set(`extra-${assessment.category}-${assessment.name}`, { name, kitab: "", score, classAverage: null, kkm, predicate: String(assessment.predicate ?? "") || null, description: String(assessment.note ?? "") });
        }
        const homeroom = scopedRecords.find((record) => Number(record.student_enrollment_id) === Number(enrollment.id));
        const assessments = (homeroom?.personality_assessments as Record<string, unknown> | undefined) ?? {};
        const spiritual = assessments.spiritual ?? assessments["Sikap Spiritual"];
        const social = assessments.social ?? assessments["Sikap Sosial"];
        const description = (value: unknown) => {
          if (value && typeof value === "object") {
            const item = value as Record<string, unknown>;
            return [item.rating, item.description].filter(Boolean).join(" — ");
          }
          return String(value ?? "");
        };
        const attitudes = spiritual !== undefined || social !== undefined
          ? { "Sikap Spiritual": description(spiritual), "Sikap Sosial": description(social) }
          : Object.fromEntries(Object.entries(assessments).filter(([key]) => /spiritual|sosial|social/i.test(key)));
        const personality = assessments.personality && typeof assessments.personality === "object"
          ? assessments.personality as Record<string, unknown>
          : Object.fromEntries(Object.entries(assessments).filter(([key]) => !/spiritual|sosial|social/i.test(key)));
        const attendanceSource = (homeroom?.attendance_summary as Record<string, unknown> | undefined) ?? {};
        const days = (...values: unknown[]) => {
          const value = values.find((item) => item !== undefined && item !== null);
          const number = Number.parseInt(String(value ?? 0), 10);
          return `${Number.isFinite(number) ? Math.max(0, number) : 0} HARI`;
        };
        const attendance = { Sakit: days(attendanceSource.sakit, attendanceSource.Sakit), Izin: days(attendanceSource.izin, attendanceSource.Izin), "Tanpa Keterangan": days(attendanceSource.tanpa_keterangan, attendanceSource["Tanpa Keterangan"]) };
        return { enrollment, student, subjects: [...subjectMap.values()], attitudes, personality, attendance, notes: String(homeroom?.development_notes ?? "") };
      });
      const subjectNames = [...new Set(reportSource.flatMap((report) => report.subjects.map((subject) => subject.name)))];
      for (const subjectName of subjectNames) {
        const scores = reportSource.flatMap((report) => report.subjects.filter((subject) => subject.name === subjectName && subject.score !== null).map((subject) => subject.score as number));
        const classAverage = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
        reportSource.forEach((report) => report.subjects.forEach((subject) => { if (subject.name === subjectName) subject.classAverage = classAverage; }));
      }
      const averages = reportSource.map((report) => {
        const scores = report.subjects.map((subject) => subject.score).filter((score): score is number => score !== null);
        return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
      });
      const grade = classroom.grade as Record<string, unknown> | undefined;
      const level = grade?.level as Record<string, unknown> | undefined;
      const academicYear = semester.academicYear as Record<string, unknown> | undefined;
      const reports = reportSource.map((report, index) => {
        const rank = averages[index] === null ? reportSource.length : averages.filter((average) => average !== null && average > (averages[index] ?? -1)).length + 1;
        const scores = report.subjects.map((subject) => subject.score).filter((score): score is number => score !== null);
        return { name: String(report.student?.name ?? ""), studentNumber: String(report.student?.student_number ?? ""), classroom: [level?.name, grade?.name].filter(Boolean).join(" / "), semester: String(semester.name ?? ""), year: String(academicYear?.name ?? ""), homeroomTeacherName: String(homeroomTeacher?.name ?? ""), subjects: report.subjects, attitudes: report.attitudes, personality: report.personality, attendance: report.attendance, notes: report.notes, total: scores.reduce((sum, score) => sum + score, 0), average: averages[index], rank: rank || 0, totalStudents: reportSource.length };
      });
      const selectedReports = reportStudentFilter ? reports.filter((_, index) => Number(reportSource[index].enrollment.student_id) === Number(reportStudentFilter)) : reports;
      if (selectedReports.length === 0) throw new Error("Santri yang dipilih tidak memiliki penempatan aktif pada kelas ini.");
      setPreview({ kind: "reports", reports: selectedReports, document: reportPreviewDocument(selectedReports) });
      setNotice("Pratinjau rapor siap. Periksa isi sebelum memilih format ekspor.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ekspor rapor gagal.");
    } finally {
      setBusy(false);
    }
  };

  const previewQuestionBank = async () => {
    setBusy(true);
    setError("");
    try {
      const allQuestions: Row[] = [];
      let page = 1;
      let lastPage = 1;
      do {
        const url = new URL(`${apiBaseUrl()}/questions`);
        url.searchParams.set("per_page", "100");
        url.searchParams.set("page", String(page));
        if (search.trim()) url.searchParams.set("q", search.trim());
        if (questionSubjectFilter) url.searchParams.set("subject_id", questionSubjectFilter);
        if (questionLevelFilter) url.searchParams.set("level_id", questionLevelFilter);
        if (questionGradeFilter) url.searchParams.set("grade_id", questionGradeFilter);
        if (questionSemesterFilter) url.searchParams.set("semester_id", questionSemesterFilter);
        if (academicYearId) url.searchParams.set("academic_year_id", academicYearId);
        const response = await apiFetch(`/questions${url.search}`);
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || "Data bank soal gagal dimuat.");
        allQuestions.push(...(Array.isArray(body.data) ? body.data : []));
        lastPage = Number(body.last_page ?? 1);
        page += 1;
      } while (page <= lastPage);
      if (allQuestions.length === 0) throw new Error("Tidak ada soal untuk ditampilkan.");
      setPreview({ kind: "questions", questions: allQuestions, document: questionPreviewDocument(allQuestions) });
      setNotice("Pratinjau bank soal siap. Periksa isi sebelum memilih format ekspor.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ekspor bank soal gagal.");
    } finally {
      setBusy(false);
    }
  };

  const columns = useMemo(() => {
    const visibleFields = resource.key === "subject-grades" ? resource.fields : resource.fields.slice(0, 4);
    return resource.key === "users"
      ? visibleFields.map((field) => field.key === "role_admin" ? { ...field, label: "Peran / Otoritas" } : field)
      : visibleFields;
  }, [resource]);
  const filteredRows = useMemo(() => {
    if (resource.key === "questions") {
      return rows.filter((row) => {
        const subject = row.subject as Record<string, unknown> | undefined;
        const grade = row.grade as Record<string, unknown> | undefined;
        const level = grade?.level as Record<string, unknown> | undefined;
        const semester = row.semester as Record<string, unknown> | undefined;
        return (!questionSubjectFilter || String(row.subject_id ?? subject?.id ?? "") === questionSubjectFilter)
          && (!questionLevelFilter || String(level?.id ?? "") === questionLevelFilter)
          && (!questionGradeFilter || String(row.grade_id ?? grade?.id ?? "") === questionGradeFilter)
          && (!questionSemesterFilter || String(row.semester_id ?? semester?.id ?? "") === questionSemesterFilter);
      });
    }
    if (resource.key !== "report-cards") return rows;
    return rows.filter((row) => {
    const classroom = row.classroom as Record<string, unknown> | undefined;
    const grade = classroom?.grade as Record<string, unknown> | undefined;
    const level = grade?.level as Record<string, unknown> | undefined;
    if (reportLevelFilter && String(level?.id ?? "") !== reportLevelFilter) return false;
    if (reportGradeFilter && String(grade?.id ?? "") !== reportGradeFilter) return false;
    if (reportStudentFilter && !(reportStudentClasses[reportStudentFilter] ?? []).includes(Number(grade?.id))) return false;
    return true;
    });
  }, [resource.key, rows, questionSubjectFilter, questionLevelFilter, questionGradeFilter, questionSemesterFilter, reportLevelFilter, reportGradeFilter, reportStudentFilter, reportStudentClasses]);
  const orderedRows = useMemo(() => resource.key !== "questions" ? filteredRows : [...filteredRows].sort((a, b) => {
    const subjectA = String((a.subject as Record<string, unknown> | undefined)?.name ?? "Tanpa mapel");
    const subjectB = String((b.subject as Record<string, unknown> | undefined)?.name ?? "Tanpa mapel");
    return subjectA.localeCompare(subjectB, "id") || b.id - a.id;
  }), [resource.key, filteredRows]);
  const primaryField = resource.key === "subject-offerings"
    ? resource.fields.find((field) => field.key === "subject_id") ?? resource.fields[0]
    : resource.fields.find((field) => field.key === "name") ?? resource.fields.find((field) => ["content", "component_name", "student_number"].includes(field.key)) ?? resource.fields[0];
  const detailFields = resource.fields.filter((field) => field.key !== primaryField?.key).slice(0, 3);
  const tableFields = columns.filter((field) => field.key !== primaryField?.key);
  const identityDetailField = tableFields[0];
  const visibleTableFields = tableFields.slice(1);
  const displayValue = (field: Field, value: unknown): string => {
    if (field.kind === "date" && value) {
      const dateOnly = dateValueToInput(value);
      if (dateOnly) return dateOnly.split("-").reverse().join("-");
    }
    if (field.key === "is_default") return value ? "Default" : "—";
    if (field.kind === "boolean") return value ? "Aktif" : "Tidak aktif";
    const options = field.lookup ? lookupOptions[field.key] : field.options;
    if (options) return options.find((option) => option.value === String(value))?.label ?? "—";
    return String(value ?? "—");
  };
  const displayRowValue = (row: Row, field: Field): string => {
    if (resource.key === "questions" && field.key === "content") return `${orderedRows.findIndex((item) => item.id === row.id) + 1}. ${cleanQuestionText(row.content)}`;
    if (resource.key === "users" && field.key === "role_admin") {
      return Array.isArray(row.roles) && (row.roles as string[]).includes("admin_yayasan") ? "Admin yayasan" : "Mengikuti penugasan guru";
    }
    if (resource.key === "report-cards" && field.key === "grade_id") {
      if (reportStudentFilter) return reportStudents.find((student) => student.value === reportStudentFilter)?.label ?? "Santri terpilih";
      return "Semua santri";
    }
    return displayValue(field, row[field.key] ?? (field.key === "grade_id" ? lookupValue(row, "classroom.grade_id") : undefined));
  };
  const questionMetadata = (row: Row): string => {
    const teacher = row.teacher as Record<string, unknown> | undefined;
    const grade = row.grade as Record<string, unknown> | undefined;
    const level = grade?.level as Record<string, unknown> | undefined;
    const semester = row.semester as Record<string, unknown> | undefined;
    const academicYear = semester?.academicYear as Record<string, unknown> | undefined;
    return [`Guru: ${teacher?.name ?? "Belum tercatat"}`, `Tingkatan: ${level?.name ?? "—"}`, `Kelas: ${grade?.name ?? "—"}`, `Semester: ${[academicYear?.name, semester?.name].filter(Boolean).join(" / ") || "—"}`].join(" · ");
  };
  const exportRowsCsv = (sourceRows: Row[]) => {
    if (sourceRows.length === 0) return;
    const csvCell = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csv = [columns.map((field) => csvCell(field.label)).join(","), ...sourceRows.map((row) => columns.map((field) => csvCell(displayRowValue(row, field))).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${resource.key}-${sourceRows.length === selectedIds.length ? "terpilih" : "data"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMoreMenuOpen(false);
  };
  const toggleSelectedRow = (id: number) => setSelectedIds((current) => current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id]);
  const selectAllRows = () => setSelectedIds((current) => orderedRows.length > 0 && orderedRows.every((row) => current.includes(row.id)) ? [] : orderedRows.map((row) => row.id));
  const updateSelectValue = (field: Field, value: string) => {
    if (resource.key === "users" && field.key === "teacher_id") {
      const teacher = lookupOptions.teacher_id?.find((option) => option.value === value);
      setForm({
        ...form,
        teacher_id: value,
        name: teacher?.context?.teacherName || (value ? form.name || "" : ""),
        email: teacher?.context?.teacherEmail || (value ? form.email || "" : ""),
      });
      return;
    }

    if (resource.key === "questions" && field.key === "subject_id") {
      const availableGrades = (lookupOptions.grade_id ?? []).filter((option) => option.context?.subjectId === value);
      setForm({ ...form, subject_id: value, grade_id: availableGrades.length === 1 ? availableGrades[0].value : "" });
      return;
    }

    setForm({
      ...form,
      [field.key]: value,
      ...(resource.key === "subject-grades" && field.key === "teacher_assignment_id" ? { student_enrollment_id: "" } : {}),
      ...(["student-assessments", "homeroom-records"].includes(resource.key) && field.key === "student_enrollment_id" ? { semester_id: "" } : {}),
    });
  };
  const selectOptions = (field: Field): SelectOption[] => {
    const options: SelectOption[] = field.lookup ? lookupOptions[field.key] ?? [] : (field.options ?? []).map((option) => ({ ...option }));
    if (resource.key === "subject-grades" && field.key === "student_enrollment_id") {
      const assignment = lookupOptions.teacher_assignment_id?.find((option) => option.value === String(form.teacher_assignment_id ?? ""));
      if (!assignment) return [];
      return options.filter((option) => option.context?.classroomId === assignment.context?.classroomId && option.context?.semesterId === assignment.context?.semesterId);
    }
    if (resource.key === "questions" && field.key === "grade_id") {
      if (!form.subject_id) return [];
      return options.filter((option) => option.context?.subjectId === String(form.subject_id));
    }
    if (["student-assessments", "homeroom-records"].includes(resource.key) && field.key === "semester_id") {
      const enrollment = lookupOptions.student_enrollment_id?.find((option) => option.value === String(form.student_enrollment_id ?? ""));
      return enrollment ? options.filter((option) => option.context?.academicYearId === enrollment.context?.academicYearId) : [];
    }
    return options;
  };

  return <section className="crud-workspace">
    <div className="page-heading crud-page-heading">
      <div><div className="eyebrow"><span className="eyebrow-dot" /> {title.toLocaleUpperCase("id")}</div><div className="crud-title-line"><h1>{resource.label}</h1><button type="button" className={`crud-favorite${favoriteResources.includes(resource.key) ? " is-active" : ""}`} aria-label={favoriteResources.includes(resource.key) ? "Hapus dari favorit" : "Tambahkan ke favorit"} title={favoriteResources.includes(resource.key) ? "Hapus dari favorit" : "Tambahkan ke favorit"} onClick={() => setFavoriteResources((current) => current.includes(resource.key) ? current.filter((key) => key !== resource.key) : [...current, resource.key])}><Icon name="star" size={17} /></button></div><p>Kelola {resource.label.toLowerCase()} dan pantau pembaruan data.</p></div>
      <div className="crud-heading-actions">
        {resource.key === "questions" && <div className="crud-export-actions"><button type="button" disabled={busy || rows.length === 0} onClick={() => void previewQuestionBank()}>Lihat soal</button></div>}
        <label className="crud-view-choice"><span>Modul</span><select aria-label="Pilih modul" value={resource.key} onChange={(event) => { setResourceKey(event.target.value); onResourceChange?.(event.target.value); setEditing(null); setForm({}); setNotice(""); }}><option value={resource.key}>{resource.label}</option>{items.filter((item) => item.key !== resource.key).map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>
        <span className="crud-row-count">{orderedRows.length} data</span>
        <div className="crud-more-wrap"><button className="crud-more-button" type="button" aria-label="Menu tabel" aria-expanded={moreMenuOpen} onClick={() => setMoreMenuOpen((open) => !open)}><Icon name="more" size={19} /></button>{moreMenuOpen && <div className="crud-more-menu"><button type="button" disabled={orderedRows.length === 0} onClick={() => exportRowsCsv(orderedRows)}>Ekspor CSV</button><button type="button" disabled={selectedIds.length === 0} onClick={() => exportRowsCsv(orderedRows.filter((row) => selectedIds.includes(row.id)))}>Ekspor pilihan</button></div>}</div>
        {canWrite && <button className="crud-add-button" type="button" aria-label={`Tambah ${resource.label}`} title={resource.key === "questions" && !questionSubjectFilter ? "Pilih mapel sebelum menambah soal" : `Tambah ${resource.label}`} disabled={resource.key === "questions" && !questionSubjectFilter} onClick={() => openForm()}><span aria-hidden="true">+</span></button>}
      </div>
    </div>
    <div className="panel crud-panel">
      <div className="crud-toolbar">
        {resource.key === "questions" && <>
          <label className="crud-select-label">Mapel<select value={questionSubjectFilter} onChange={(event) => setQuestionSubjectFilter(event.target.value)}><option value="">Semua mapel</option>{(lookupOptions.subject_id ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="crud-select-label">Tingkatan<select value={questionLevelFilter} onChange={(event) => { setQuestionLevelFilter(event.target.value); setQuestionGradeFilter(""); }}><option value="">Semua tingkatan</option>{questionLevels.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="crud-select-label">Kelas<select value={questionGradeFilter} disabled={!questionLevelFilter} onChange={(event) => setQuestionGradeFilter(event.target.value)}><option value="">{questionLevelFilter ? "Semua kelas" : "Pilih tingkatan dulu"}</option>{questionGrades.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="crud-select-label">Semester<select value={questionSemesterFilter} onChange={(event) => setQuestionSemesterFilter(event.target.value)}><option value="">Semua semester</option>{(lookupOptions.semester_id ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        </>}
        {resource.key === "report-cards" && <>
          <label className="crud-select-label">Tingkatan<select value={reportLevelFilter} onChange={(event) => { setReportLevelFilter(event.target.value); setReportGradeFilter(""); setReportStudentFilter(""); }}><option value="">Semua tingkatan</option>{reportLevels.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="crud-select-label">Kelas<select value={reportGradeFilter} disabled={!reportLevelFilter} onChange={(event) => { setReportGradeFilter(event.target.value); setReportStudentFilter(""); }}><option value="">{reportLevelFilter ? "Semua kelas" : "Pilih tingkatan dulu"}</option>{reportGrades.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="crud-select-label">Nama santri<select value={reportStudentFilter} disabled={!reportGradeFilter} onChange={(event) => setReportStudentFilter(event.target.value)}><option value="">{reportGradeFilter ? "Semua santri" : "Pilih kelas dulu"}</option>{reportStudents.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        </>}
        <label className="crud-search">Cari data<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ketik nama atau kata kunci" /></label>
      </div>
      {error && !formOpen && <div className="crud-message is-error" role="alert">{error}</div>}
      {notice && <div className="crud-message is-success" role="status">{notice}</div>}
      {busy && rows.length === 0 ? <p className="crud-empty">Memuat data…</p> : orderedRows.length === 0 ? <div className="crud-empty"><strong>{rows.length ? "Tidak ada rapor yang sesuai filter." : `Belum ada ${resource.label.toLowerCase()}.`}</strong><span>{rows.length ? "Ubah filter tingkatan, kelas, atau santri." : "Tambahkan data pertama untuk memulai."}</span></div> : <>
        {selectedIds.length > 0 && <div className="crud-selection-bar"><span>{selectedIds.length} item dipilih</span>{canWrite && selectedIds.length === 1 && <button type="button" aria-label="Ubah data terpilih" title="Ubah" onClick={() => { const row = orderedRows.find((item) => item.id === selectedIds[0]); if (row) openForm(row); }}><Icon name="edit" size={16} /></button>}<button type="button" aria-label="Ekspor pilihan" title="Ekspor pilihan" onClick={() => exportRowsCsv(orderedRows.filter((row) => selectedIds.includes(row.id)))}><Icon name="download" size={16} /></button>{canWrite && <button type="button" className="danger" aria-label="Hapus pilihan" title="Hapus pilihan" disabled={busy} onClick={() => void removeSelected()}><Icon name="trash" size={16} /></button>}<button type="button" className="crud-selection-clear" aria-label="Bersihkan pilihan" title="Bersihkan pilihan" onClick={() => setSelectedIds([])}><Icon name="close" size={16} /></button></div>}
        <div className="crud-table-wrap"><table className="crud-table"><thead><tr><th className="crud-check-cell"><input aria-label="Pilih semua baris" type="checkbox" checked={orderedRows.length > 0 && selectedIds.length === orderedRows.length} onChange={selectAllRows} /></th><th>{resource.key === "report-cards" ? "NIK / Nama Santri" : "Nama"} <span>Detail</span></th>{visibleTableFields.map((field) => <th key={field.key}>{field.label}</th>)}<th aria-label="Aksi" /></tr></thead><tbody>{orderedRows.map((row, index) => { const subjectName = String((row.subject as Record<string, unknown> | undefined)?.name ?? "Tanpa mapel"); const previousSubjectName = index > 0 ? String((orderedRows[index - 1].subject as Record<string, unknown> | undefined)?.name ?? "Tanpa mapel") : ""; const classroom = row.classroom as Record<string, unknown> | undefined; const grade = classroom?.grade as Record<string, unknown> | undefined; const level = grade?.level as Record<string, unknown> | undefined; return <Fragment key={row.id}>{resource.key === "questions" && subjectName !== previousSubjectName && <tr className="crud-group-row"><th colSpan={visibleTableFields.length + 3}>{subjectName}</th></tr>}<tr className={selectedIds.includes(row.id) ? "is-selected" : ""}><td className="crud-check-cell"><input aria-label={`Pilih baris ${row.id}`} type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => toggleSelectedRow(row.id)} /></td><td className="crud-identity-cell"><strong>{displayRowValue(row, primaryField)}</strong>{identityDetailField && <small>{displayRowValue(row, identityDetailField)}</small>}{resource.key === "questions" && <small>{questionMetadata(row)}</small>}{resource.key === "report-cards" && <small>{[level?.name, grade?.name].filter(Boolean).join(" / ")}</small>}</td>{visibleTableFields.map((field) => <td key={field.key} className={field.kind === "number" ? "is-number" : ""}>{displayRowValue(row, field)}</td>)}<td><div className="crud-row-actions">{resource.key === "report-cards" && <button type="button" className="crud-icon-action" aria-label="Lihat rapor" title="Lihat rapor" disabled={busy} onClick={() => void previewReport(row)}><Icon name="eye" size={15} /></button>}{canWrite && <><button type="button" className="crud-icon-action" aria-label="Ubah data" title="Ubah" onClick={() => openForm(row)}><Icon name="edit" size={15} /></button><button type="button" className="crud-icon-action danger" aria-label="Hapus data" title="Hapus" onClick={() => void remove(row)}><Icon name="trash" size={15} /></button></>}</div></td></tr></Fragment>; })}</tbody></table></div>
        <div className="crud-mobile-list">{orderedRows.map((row) => <article className={`crud-mobile-card${selectedIds.includes(row.id) ? " is-selected" : ""}`} key={row.id}><div className="crud-mobile-card-head"><label className="crud-mobile-select"><input aria-label={`Pilih baris ${row.id}`} type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => toggleSelectedRow(row.id)} /><strong>{displayRowValue(row, primaryField) || `Data #${row.id}`}</strong></label><div className="crud-row-actions">{resource.key === "report-cards" && <button type="button" className="crud-icon-action" aria-label="Lihat rapor" title="Lihat rapor" disabled={busy} onClick={() => void previewReport(row)}><Icon name="eye" size={15} /></button>}{canWrite && <><button type="button" className="crud-icon-action" aria-label="Ubah data" title="Ubah" onClick={() => openForm(row)}><Icon name="edit" size={15} /></button><button type="button" className="crud-icon-action danger" aria-label="Hapus data" title="Hapus" onClick={() => void remove(row)}><Icon name="trash" size={15} /></button></>}</div></div><div className="crud-mobile-details">{detailFields.map((field) => <div key={field.key}><span>{field.label}</span><strong>{displayRowValue(row, field)}</strong></div>)}{resource.key === "questions" && <div><span>Detail bank soal</span><strong>{questionMetadata(row)}</strong></div>}</div></article>)}</div>      </>}
    </div>
    {preview && <div className="crud-preview-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreview(null); }}><section className="crud-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="crud-preview-title"><header className="crud-preview-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> PRATINJAU DOKUMEN</span><h2 id="crud-preview-title">{preview.kind === "questions" ? "Pratinjau bank soal" : "Pratinjau rapor"}</h2><p>Periksa susunan dokumen sebelum mengunduh atau mencetak.</p></div><button type="button" className="crud-modal-close" aria-label="Tutup pratinjau" onClick={() => setPreview(null)}>×</button></header><div className="crud-preview-actions"><button type="button" onClick={() => preview.kind === "questions" ? exportQuestions(preview.questions, "word") : exportReports(preview.reports, "word")}>Word</button><button type="button" onClick={() => preview.kind === "questions" ? exportQuestions(preview.questions, "excel") : exportReports(preview.reports, "excel")}>Excel</button><button type="button" onClick={() => preview.kind === "questions" ? exportQuestions(preview.questions, "pdf") : exportReports(preview.reports, "pdf")}>PDF</button></div><iframe className="crud-preview-frame" title="Pratinjau dokumen" srcDoc={preview.document} /></section></div>}
    {formOpen && <div className="crud-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}><section className="crud-modal" role="dialog" aria-modal="true" aria-labelledby="crud-modal-title"><form onSubmit={save}><div className="crud-form-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> FORMULIR AKADEMIK</span><h2 id="crud-modal-title">{editing ? "Ubah data" : `Tambah ${resource.label}`}</h2><p>{resource.key === "users" ? "Pilih data guru untuk menyamakan nama dan email akun. Akses guru mapel dan wali kelas mengikuti penugasan aktif." : `Lengkapi informasi ${resource.label.toLowerCase()} di bawah ini.`}</p></div><button type="button" className="crud-modal-close" aria-label="Tutup formulir" onClick={closeForm}>×</button></div>{error && <div className="crud-message is-error" role="alert">{error}</div>}<div className="crud-fields">{resource.fields.map((field) => <label key={field.key} className={field.kind === "boolean" ? "crud-checkbox" : ""}>{field.kind === "boolean" ? <><input type="checkbox" checked={Boolean(form[field.key])} onChange={(event) => setForm({ ...form, [field.key]: event.target.checked })} />{field.label}</> : <>{field.label}{field.kind === "textarea" ? <textarea dir="auto" required={field.required} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} /> : field.kind === "select" ? <select required={field.required} disabled={(resource.key === "subject-grades" && field.key === "student_enrollment_id" && !form.teacher_assignment_id) || (["student-assessments", "homeroom-records"].includes(resource.key) && field.key === "semester_id" && !form.student_enrollment_id)} value={String(form[field.key] ?? "")} onChange={(event) => updateSelectValue(field, event.target.value)}><option value="">{resource.key === "subject-grades" && field.key === "student_enrollment_id" && !form.teacher_assignment_id ? "Pilih mapel/penugasan dulu" : ["student-assessments", "homeroom-records"].includes(resource.key) && field.key === "semester_id" && !form.student_enrollment_id ? "Pilih santri dulu" : `Pilih ${field.label.toLowerCase()}`}</option>{selectOptions(field).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input type={field.kind ?? "text"} readOnly={resource.key === "users" && ["name", "email"].includes(field.key) && Boolean(form.teacher_id)} required={field.required || (resource.key === "users" && field.key === "password" && !editing)} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />}</>}</label>)}{resource.key === "questions" && <>
        {form.type === "multiple_choice" && <fieldset className="question-choice-editor"><legend>Pilihan jawaban</legend><p>Tulis pilihan dalam teks biasa. Huruf A–D diatur otomatis.</p>{questionChoices.map((choice, index) => <label key={choice.label}><span>{choice.label}</span><input dir="auto" value={choice.text} onChange={(event) => setQuestionChoices((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, text: event.target.value } : item))} placeholder={`Pilihan ${choice.label}`} /></label>)}</fieldset>}
        {form.type === "multiple_choice" ? <label>Kunci jawaban<select required value={String(form.answer_key ?? "")} onChange={(event) => setForm({ ...form, answer_key: event.target.value })}><option value="">Pilih jawaban benar</option>{questionChoices.filter((choice) => choice.text.trim()).map((choice) => <option key={choice.label} value={choice.label}>{choice.label}. {choice.text}</option>)}</select></label> : <label>Jawaban / pedoman jawaban<textarea dir="auto" value={String(form.answer_key ?? "")} onChange={(event) => setForm({ ...form, answer_key: event.target.value })} placeholder={form.type === "essay" ? "Isi pokok jawaban atau rubrik penilaian" : "Isi jawaban yang diharapkan"} /></label>}
      </>}{resource.key === "homeroom-records" && <div className="homeroom-form-fields">
        <section className="homeroom-section"><h3>A. Sikap</h3><div className="homeroom-evaluation-grid">
          <label>Nilai sikap spiritual<select required value={homeroomForm.spiritualRating} onChange={(event) => setHomeroomForm({ ...homeroomForm, spiritualRating: event.target.value })}><option value="">Pilih nilai</option>{["A", "B", "C", "D"].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>Deskripsi sikap spiritual<textarea value={homeroomForm.spiritualDescription} onChange={(event) => setHomeroomForm({ ...homeroomForm, spiritualDescription: event.target.value })} placeholder="Contoh: berdoa sebelum belajar dan bersyukur" /></label>
          <label>Nilai sikap sosial<select required value={homeroomForm.socialRating} onChange={(event) => setHomeroomForm({ ...homeroomForm, socialRating: event.target.value })}><option value="">Pilih nilai</option>{["A", "B", "C", "D"].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>Deskripsi sikap sosial<textarea value={homeroomForm.socialDescription} onChange={(event) => setHomeroomForm({ ...homeroomForm, socialDescription: event.target.value })} placeholder="Contoh: santun, peduli, dan disiplin" /></label>
        </div></section>
        <section className="homeroom-section"><h3>C. Penilaian Kepribadian</h3><div className="homeroom-personality-grid">{Object.keys(homeroomForm.personality).map((key) => <label key={key}>{key}<select required value={homeroomForm.personality[key]} onChange={(event) => setHomeroomForm({ ...homeroomForm, personality: { ...homeroomForm.personality, [key]: event.target.value } })}><option value="">Pilih nilai</option>{["A", "B", "C", "D"].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>)}</div></section>
        <section className="homeroom-section"><h3>D. Kehadiran (hari)</h3><div className="homeroom-personality-grid"><label>Sakit<input type="number" min="0" step="1" required value={homeroomForm.sickDays} onChange={(event) => setHomeroomForm({ ...homeroomForm, sickDays: event.target.value })} /></label><label>Izin<input type="number" min="0" step="1" required value={homeroomForm.leaveDays} onChange={(event) => setHomeroomForm({ ...homeroomForm, leaveDays: event.target.value })} /></label><label>Tanpa keterangan<input type="number" min="0" step="1" required value={homeroomForm.unexplainedDays} onChange={(event) => setHomeroomForm({ ...homeroomForm, unexplainedDays: event.target.value })} /></label></div></section>
      </div>}</div><div className="crud-form-actions"><button className="crud-cancel" type="button" onClick={closeForm} disabled={busy}>Batal</button><button className="crud-primary" disabled={busy} type="submit">{busy ? "Menyimpan…" : editing ? "Simpan perubahan" : "Simpan data"}</button></div></form></section></div>}
  </section>;
}
