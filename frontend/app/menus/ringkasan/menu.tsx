"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../api-client";
import { Icon } from "../../icon-component";

type Section = "ringkasan" | "persiapan" | "data" | "evaluasi";
type AcademicYear = { id: number; name: string; semesters?: { id: number; name: string; is_active: boolean }[] };
type Row = Record<string, unknown> & { id: number };
type Page = { data: Row[]; total: number };
type OverviewData = { students: number; teachers: number; grades: number; reports: number; enrollments: number; subjectGrades: number; assessments: number; questions: number; activities: { label: string; detail: string; icon: "users" | "book" | "file" | "layers" }[] };

const emptyOverview: OverviewData = { students: 0, teachers: 0, grades: 0, reports: 0, enrollments: 0, subjectGrades: 0, assessments: 0, questions: 0, activities: [] };

const setupSteps: { title: string; detail: string; icon: "calendar" | "users" | "book" | "file"; section: Section; resource: string }[] = [
  { title: "Siapkan periode akademik", detail: "Tahun ajaran, semester, dan kelas", icon: "calendar" as const, section: "persiapan", resource: "academic-years" },
  { title: "Lengkapi data santri dan guru", detail: "Data dasar dan penempatan kelas", icon: "users" as const, section: "data", resource: "students" },
  { title: "Atur mata pelajaran", detail: "Susun mapel dan penugasan guru", icon: "book" as const, section: "persiapan", resource: "subjects" },
  { title: "Tinjau nilai dan rapor", detail: "Nilai mapel, sikap, dan rapor", icon: "file" as const, section: "evaluasi", resource: "report-cards" },
];

const quickLinks: { label: string; detail: string; icon: "calendar" | "layers" | "users" | "book" | "file"; section: Section; resource: string }[] = [
  { label: "Tahun ajaran", detail: "Periode akademik", icon: "calendar", section: "persiapan", resource: "academic-years" },
  { label: "Semester", detail: "Periode belajar", icon: "calendar", section: "persiapan", resource: "semesters" },
  { label: "Tingkatan", detail: "Jenjang pendidikan", icon: "layers", section: "persiapan", resource: "levels" },
  { label: "Kelas", detail: "Tingkatan dan kelas", icon: "layers", section: "persiapan", resource: "grades" },
  { label: "Santri", detail: "Data santri", icon: "users", section: "data", resource: "students" },
  { label: "Guru", detail: "Data guru", icon: "users", section: "data", resource: "teachers" },
  { label: "Penempatan", detail: "Santri per kelas", icon: "layers", section: "data", resource: "enrollments" },
  { label: "Mata pelajaran", detail: "Mapel dan kitab", icon: "book", section: "persiapan", resource: "subjects" },
  { label: "Mapel per kelas", detail: "Tawarkan mata pelajaran", icon: "book", section: "persiapan", resource: "subject-offerings" },
  { label: "Penugasan guru", detail: "Guru dan mapel", icon: "book", section: "data", resource: "teacher-assignments" },
  { label: "Wali kelas", detail: "Guru per kelas", icon: "users", section: "data", resource: "homeroom-assignments" },
  { label: "Bank soal", detail: "Soal ujian", icon: "file", section: "evaluasi", resource: "questions" },
  { label: "Nilai mapel", detail: "Nilai mata pelajaran", icon: "book", section: "evaluasi", resource: "subject-grades" },
  { label: "Nilai lain", detail: "Capaian selain mapel", icon: "book", section: "evaluasi", resource: "student-assessments" },
  { label: "Sikap & kehadiran", detail: "Catatan wali kelas", icon: "users", section: "evaluasi", resource: "homeroom-records" },
  { label: "Rapor", detail: "Pratinjau dan ekspor", icon: "file", section: "evaluasi", resource: "report-cards" },
];

const activityTargets: Record<string, { section: Section; resource: string }> = {
  "Penempatan santri": { section: "data", resource: "enrollments" },
  "Penugasan guru": { section: "data", resource: "teacher-assignments" },
  "Mapel saya": { section: "evaluasi", resource: "subject-grades" },
  "Input nilai": { section: "evaluasi", resource: "subject-grades" },
  "Penilaian lain": { section: "evaluasi", resource: "student-assessments" },
  "Sikap & kehadiran": { section: "evaluasi", resource: "homeroom-records" },
  "Bank soal": { section: "evaluasi", resource: "questions" },
  Rapor: { section: "evaluasi", resource: "report-cards" },
};

export function RingkasanMenu({ userName, userRoles = ["admin_yayasan"], activeAcademicYear, onNavigate }: { userName: string; userRoles?: string[]; activeAcademicYear?: AcademicYear; onNavigate: (section: Section, resource?: string) => void }) {
  const [overview, setOverview] = useState<OverviewData>(emptyOverview);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    const fetchPage = async (path: string): Promise<Page> => {
      const response = await apiFetch(path);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Ringkasan gagal dimuat.");
      return { data: Array.isArray(body.data) ? body.data as Row[] : [], total: Number(body.total ?? body.data?.length ?? 0) };
    };
    const params = activeAcademicYear ? `?academic_year_id=${activeAcademicYear.id}&per_page=5` : "?per_page=5";
    const activeSemesterId = activeAcademicYear?.semesters?.find((semester) => semester.is_active)?.id;
    const reportParams = activeSemesterId ? `?semester_id=${activeSemesterId}&per_page=5` : "?per_page=5";
    const isAdmin = userRoles.includes("admin_yayasan");
    if (!isAdmin) {
      const guruMapel = userRoles.includes("guru_mapel");
      const waliKelas = userRoles.includes("wali_kelas");
      const emptyPage: Page = { data: [], total: 0 };
      void Promise.all([
        fetchPage("/enrollments?per_page=100"),
        guruMapel || waliKelas ? fetchPage("/teacher-assignments?per_page=100") : Promise.resolve(emptyPage),
        waliKelas ? fetchPage("/homeroom-assignments?per_page=100") : Promise.resolve(emptyPage),
        guruMapel || waliKelas ? fetchPage("/subject-grades?per_page=5") : Promise.resolve(emptyPage),
        waliKelas ? fetchPage("/student-assessments?per_page=5") : Promise.resolve(emptyPage),
        guruMapel ? fetchPage("/questions?per_page=5") : Promise.resolve(emptyPage),
        waliKelas ? fetchPage("/homeroom-records?per_page=5") : Promise.resolve(emptyPage),
        waliKelas ? fetchPage("/report-cards?per_page=5") : Promise.resolve(emptyPage),
      ]).then(([enrollments, assignments, homeroomAssignments, subjectGrades, assessments, questions, homeroomRecords, reports]) => {
        if (!active) return;
        const activities: OverviewData["activities"] = [];
        const latestAssignment = assignments.data[0];
        if (latestAssignment && guruMapel) {
          const subject = latestAssignment.subject as Record<string, unknown> | undefined;
          const classroom = latestAssignment.classroom as Record<string, unknown> | undefined;
          const grade = classroom?.grade as Record<string, unknown> | undefined;
          activities.push({ label: "Mapel saya", detail: `${String(subject?.name ?? "Mapel")} | ${String(grade?.name ?? "Kelas")}`, icon: "book" });
        }
        const latestSubjectGrade = subjectGrades.data[0];
        if (latestSubjectGrade) {
          const student = ((latestSubjectGrade.enrollment as Record<string, unknown> | undefined)?.student as Record<string, unknown> | undefined);
          const subject = ((latestSubjectGrade.assignment as Record<string, unknown> | undefined)?.subject as Record<string, unknown> | undefined);
          activities.push({ label: "Input nilai", detail: `${String(student?.name ?? "Santri")} | ${String(subject?.name ?? "Mapel")}`, icon: "book" });
        }
        const latestQuestion = questions.data[0];
        if (latestQuestion) {
          const subject = latestQuestion.subject as Record<string, unknown> | undefined;
          activities.push({ label: "Bank soal", detail: `${String(subject?.name ?? "Mapel")} | ${String(latestQuestion.topic ?? "Soal tersimpan")}`, icon: "file" });
        }
        const latestAssessment = assessments.data[0];
        if (latestAssessment) {
          const student = ((latestAssessment.enrollment as Record<string, unknown> | undefined)?.student as Record<string, unknown> | undefined);
          activities.push({ label: "Penilaian lain", detail: `${String(student?.name ?? "Santri")} | ${String(latestAssessment.name ?? "Capaian")}`, icon: "users" });
        }
        if (homeroomRecords.data[0]) {
          const record = homeroomRecords.data[0];
          const student = ((record.enrollment as Record<string, unknown> | undefined)?.student as Record<string, unknown> | undefined);
          activities.push({ label: "Sikap & kehadiran", detail: `${String(student?.name ?? "Santri")} | Penilaian wali kelas tersimpan`, icon: "users" });
        }
        if (reports.data[0]) {
          const report = reports.data[0];
          const grade = ((report.classroom as Record<string, unknown> | undefined)?.grade as Record<string, unknown> | undefined);
          activities.push({ label: "Rapor", detail: `${String(grade?.name ?? "Kelas")} | ${String(report.status ?? "Draft")}`, icon: "layers" });
        }
        const classroomIds = new Set(assignments.data.map((item) => Number(item.classroom_id)).filter(Boolean));
        homeroomAssignments.data.forEach((item) => classroomIds.add(Number(item.classroom_id)));
        setOverview({ students: enrollments.total, teachers: 0, grades: classroomIds.size, reports: reports.total, enrollments: enrollments.total, subjectGrades: subjectGrades.total, assessments: assessments.total, questions: questions.total, activities });
        setLoadError("");
      }).catch((cause: unknown) => {
        if (active) setLoadError(cause instanceof Error ? cause.message : "Ringkasan gagal dimuat.");
      }).finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }
    void Promise.all([
      fetchPage("/students?per_page=5"),
      fetchPage("/teachers?status=active&per_page=5"),
      fetchPage("/grades?per_page=100"),
      fetchPage(`/report-cards${reportParams}`),
      fetchPage(`/enrollments${params}`),
      fetchPage("/subject-grades?per_page=5"),
      fetchPage("/student-assessments?per_page=5"),
      fetchPage("/questions?per_page=5"),
      fetchPage("/teacher-assignments?per_page=5"),
    ]).then(([students, teachers, grades, reports, enrollments, subjectGrades, assessments, questions, assignments]) => {
      if (!active) return;
      const activities: OverviewData["activities"] = [];
      const latestEnrollment = enrollments.data[0];
      if (latestEnrollment) {
        const student = latestEnrollment.student as Record<string, unknown> | undefined;
        const classroom = latestEnrollment.classroom as Record<string, unknown> | undefined;
        const grade = classroom?.grade as Record<string, unknown> | undefined;
        activities.push({ label: "Penempatan santri", detail: `${String(student?.name ?? "Santri")} | ${String(grade?.name ?? "Kelas")}`, icon: "users" });
      }
      const latestAssignment = assignments.data[0];
      if (latestAssignment) {
        const subject = latestAssignment.subject as Record<string, unknown> | undefined;
        const teacher = latestAssignment.teacher as Record<string, unknown> | undefined;
        activities.push({ label: "Penugasan guru", detail: `${String(subject?.name ?? "Mapel")} | ${String(teacher?.name ?? "Guru")}`, icon: "book" });
      }
      const latestSubjectGrade = subjectGrades.data[0];
      if (latestSubjectGrade) {
        const enrollment = latestSubjectGrade.enrollment as Record<string, unknown> | undefined;
        const student = enrollment?.student as Record<string, unknown> | undefined;
        const assignment = latestSubjectGrade.assignment as Record<string, unknown> | undefined;
        const subject = assignment?.subject as Record<string, unknown> | undefined;
          activities.push({ label: "Input nilai", detail: `${String(student?.name ?? "Santri")} | ${String(subject?.name ?? "Mapel")}`, icon: "book" });
      }
      const latestAssessment = assessments.data[0];
      if (latestAssessment) {
        const enrollment = latestAssessment.enrollment as Record<string, unknown> | undefined;
        const student = enrollment?.student as Record<string, unknown> | undefined;
          activities.push({ label: "Penilaian lain", detail: `${String(student?.name ?? "Santri")} | ${String(latestAssessment.name ?? "Capaian")}`, icon: "users" });
      }
      const latestQuestion = questions.data[0];
      if (latestQuestion) {
        const subject = latestQuestion.subject as Record<string, unknown> | undefined;
          activities.push({ label: "Bank soal", detail: `${String(subject?.name ?? "Mapel")} | ${String(latestQuestion.topic ?? "Soal tersimpan")}`, icon: "file" });
      }
      if (reports.data[0]) {
        const report = reports.data[0];
        const classroom = report.classroom as Record<string, unknown> | undefined;
        const grade = classroom?.grade as Record<string, unknown> | undefined;
        activities.push({ label: "Rapor", detail: `${String(grade?.name ?? "Kelas")} | ${String(report.status ?? "Draft")}`, icon: "layers" });
      }
      setOverview({ students: students.total, teachers: teachers.total, grades: grades.total, reports: reports.total, enrollments: enrollments.total, subjectGrades: subjectGrades.total, assessments: assessments.total, questions: questions.total, activities });
      setLoadError("");
    }).catch((cause: unknown) => {
      if (!active) return;
      setLoadError(cause instanceof Error ? cause.message : "Ringkasan gagal dimuat.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [activeAcademicYear?.id, userRoles]);

  const isAdmin = userRoles.includes("admin_yayasan");
  const isGuruMapel = userRoles.includes("guru_mapel");
  const isWaliKelas = userRoles.includes("wali_kelas");
  const allowedResources = new Set([
    ...(isGuruMapel ? ["questions", "subject-grades"] : []),
    ...(isWaliKelas ? ["student-assessments", "homeroom-records", "report-cards"] : []),
  ]);
  const visibleQuickLinks = isAdmin ? quickLinks : quickLinks.filter((link) => allowedResources.has(link.resource));
  const cards = isAdmin
    ? [
      { icon: "users" as const, label: "Total santri", value: overview.students, detail: "Data santri terdaftar", section: "data" as const, resource: "students" },
      { icon: "book" as const, label: "Guru aktif", value: overview.teachers, detail: "Guru berstatus aktif", section: "data" as const, resource: "teachers" },
      { icon: "layers" as const, label: "Kelas", value: overview.grades, detail: "Kelas yang tersedia", section: "persiapan" as const, resource: "grades" },
      { icon: "file" as const, label: "Rapor", value: overview.reports, detail: "Rapor tersimpan", section: "evaluasi" as const, resource: "report-cards" },
    ]
    : isGuruMapel && isWaliKelas
      ? [
        { icon: "file" as const, label: "Bank soal", value: overview.questions, detail: "Soal pada mapel penugasan Anda", section: "evaluasi" as const, resource: "questions" },
        { icon: "book" as const, label: "Nilai mapel", value: overview.subjectGrades, detail: "Nilai pada penugasan Anda", section: "evaluasi" as const, resource: "subject-grades" },
        { icon: "users" as const, label: "Nilai selain mapel", value: overview.assessments, detail: "Penilaian kelas wali Anda", section: "evaluasi" as const, resource: "student-assessments" },
        { icon: "layers" as const, label: "Rapor kelas", value: overview.reports, detail: `${overview.students} santri pada kelas Anda`, section: "evaluasi" as const, resource: "report-cards" },
      ]
      : isGuruMapel
        ? [
          { icon: "file" as const, label: "Bank soal", value: overview.questions, detail: "Soal pada mapel penugasan Anda", section: "evaluasi" as const, resource: "questions" },
          { icon: "book" as const, label: "Nilai mapel", value: overview.subjectGrades, detail: "Nilai pada penugasan Anda", section: "evaluasi" as const, resource: "subject-grades" },
          { icon: "layers" as const, label: "Kelas diajar", value: overview.grades, detail: "Kelas pada penugasan mapel", section: "evaluasi" as const, resource: "subject-grades" },
          { icon: "users" as const, label: "Santri terjangkau", value: overview.students, detail: "Santri pada kelas mapel Anda", section: "evaluasi" as const, resource: "subject-grades" },
        ]
        : [
          { icon: "users" as const, label: "Santri binaan", value: overview.students, detail: "Santri pada kelas wali Anda", section: "evaluasi" as const, resource: "homeroom-records" },
          { icon: "layers" as const, label: "Kelas wali", value: overview.grades, detail: "Kelas dalam penugasan wali", section: "evaluasi" as const, resource: "homeroom-records" },
          { icon: "book" as const, label: "Nilai selain mapel", value: overview.assessments, detail: "Penilaian yang Anda kelola", section: "evaluasi" as const, resource: "student-assessments" },
          { icon: "file" as const, label: "Rapor kelas", value: overview.reports, detail: "Rapor kelas perwalian Anda", section: "evaluasi" as const, resource: "report-cards" },
        ];
  const taskItems = isAdmin ? setupSteps : visibleQuickLinks.map((link) => ({ title: link.label, detail: link.detail, icon: (link.icon === "layers" ? "file" : link.icon) as "calendar" | "users" | "book" | "file", section: link.section, resource: link.resource }));
  const activityBars = isAdmin
    ? [
      { label: "Santri", value: overview.students },
      { label: "Guru", value: overview.teachers },
      { label: "Kelas", value: overview.grades },
      { label: "Penempatan", value: overview.enrollments },
      { label: "Soal", value: overview.questions },
      { label: "Nilai mapel", value: overview.subjectGrades },
      { label: "Nilai lain", value: overview.assessments },
      { label: "Rapor", value: overview.reports },
    ]
    : [
      ...(isGuruMapel ? [{ label: "Bank soal", value: overview.questions }, { label: "Nilai mapel", value: overview.subjectGrades }] : []),
      { label: "Santri", value: overview.students },
      { label: "Kelas", value: overview.grades },
      ...(isWaliKelas ? [{ label: "Nilai lain", value: overview.assessments }, { label: "Rapor", value: overview.reports }] : []),
    ];
  const activityChartMax = Math.max(1, ...activityBars.map((bar) => bar.value));
  return <div className="overview-page">
    <section className="page-heading overview-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-dot" /> RINGKASAN AKADEMIK</div>
        <h1>Assalamu'alaikum, {userName}</h1>
        <p>{isAdmin ? "Ringkasan kondisi akademik dan pekerjaan yang perlu disiapkan." : "Ringkasan kegiatan dan data sesuai penugasan Anda."}</p>
      </div>
      {isAdmin && <button className="overview-primary" type="button" onClick={() => onNavigate("persiapan", "academic-years")}><Icon name="layers" size={16} /> Persiapan akademik</button>}
    </section>

    <section className="overview-kpis" aria-label="Ringkasan data akademik">
      {cards.map((card) => <button className="overview-kpi" key={card.label} type="button" onClick={() => onNavigate(card.section, card.resource)}>
        <span className="overview-kpi-top">
          <span className="overview-kpi-icon"><Icon name={card.icon} size={18} /></span>
          <span className="overview-kpi-arrow"><Icon name="arrow" size={15} /></span>
        </span>
        <span className="overview-kpi-label">{card.label}</span>
        <strong className="overview-kpi-value">{loading ? "..." : card.value.toLocaleString("id-ID")}</strong>
        <span className="overview-kpi-detail"><i />{card.detail}</span>
      </button>)}
    </section>
    {loadError && <div className="overview-load-error" role="alert">{loadError}</div>}

    <section className="overview-main-grid">
      <article className="overview-panel overview-activity-panel">
        <div className="overview-panel-heading">
          <div><h2>Aktivitas akademik</h2><p>Jumlah data dalam lingkup kerja Anda.</p></div>
          <span className="overview-period"><Icon name="calendar" size={14} /> {activeAcademicYear?.name ?? (isAdmin ? "Tahun ajaran belum dipilih" : "Penugasan aktif")}</span>
        </div>
        {loading ? <div className="overview-empty-chart"><div className="overview-chart-mark"><Icon name="chart" size={22} /></div><strong>Memuat aktivitas...</strong></div> : <div className="overview-chart-scroll"><svg className="overview-activity-chart" viewBox="0 0 640 220" role="img" aria-label="Diagram batang jumlah data akademik">
          <defs><linearGradient id="overview-bar-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4d9a69" /><stop offset="100%" stopColor="#86bd91" /></linearGradient></defs>
          {[42, 82, 122, 162].map((y) => <line key={y} x1="26" x2="626" y1={y} y2={y} stroke="#edf1ed" strokeDasharray="3 5" />)}
          {activityBars.map((bar, index) => {
            const slot = 600 / activityBars.length;
            const barWidth = Math.min(36, slot * .55);
            const height = bar.value > 0 ? Math.max(5, (bar.value / activityChartMax) * 112) : 3;
            const x = 26 + (slot * index) + ((slot - barWidth) / 2);
            const y = 163 - height;
            return <g key={bar.label}><rect x={x} y={y} width={barWidth} height={height} rx="6" fill="url(#overview-bar-fill)" /><text x={x + barWidth / 2} y={Math.max(31, y - 8)} textAnchor="middle" className="overview-chart-value">{bar.value.toLocaleString("id-ID")}</text><text x={26 + slot * index + slot / 2} y="190" textAnchor="middle" className="overview-chart-label">{bar.label}</text></g>;
          })}
        </svg></div>}
        {overview.activities.length > 0 && <div className="overview-activity-list">{overview.activities.slice(0, 3).map((activity) => { const target = activityTargets[activity.label]; return <button type="button" className="overview-activity" key={activity.label} onClick={() => target && onNavigate(target.section, target.resource)}><span className="overview-task-icon"><Icon name={activity.icon} size={16} /></span><span><strong>{activity.label}</strong><small>{activity.detail}</small></span><Icon name="chevron" size={14} /></button>; })}</div>}

      </article>
      <article className="overview-panel overview-tasks-panel">
        <div className="overview-panel-heading">
          <div><h2>{isAdmin ? "Persiapan sistem" : "Akses tugas saya"}</h2><p>{isAdmin ? "Langkah awal sebelum pengisian nilai." : "Buka modul sesuai peran dan penugasan Anda."}</p></div>
          <span className="overview-count">{isAdmin ? "LANGKAH AWAL" : `${taskItems.length} MODUL`}</span>
        </div>
        <div className="overview-task-list">
          {taskItems.map((step, index) => <button className="overview-task" key={step.resource} type="button" onClick={() => onNavigate(step.section, step.resource)}>
            <span className="overview-task-icon"><Icon name={step.icon} size={16} /></span>
            <span className="overview-task-copy"><strong>{step.title}</strong><small>{step.detail}</small></span>
            <span className="overview-task-arrow"><Icon name="chevron" size={15} /></span>
            <span className="overview-task-index">0{index + 1}</span>
          </button>)}
        </div>
      </article>
    </section>

    <section className="overview-lower-grid">
      {isAdmin ? <article className="overview-panel overview-period-panel">
        <div className="overview-panel-heading">
          <div><h2>Periode akademik</h2><p>Tahun ajaran dan semester yang sedang digunakan.</p></div>
          <button className="overview-text-action" type="button" onClick={() => onNavigate("persiapan", "academic-years")}>Kelola periode <Icon name="arrow" size={14} /></button>
        </div>
        <div className="overview-period-empty"><span className="overview-period-icon"><Icon name="calendar" size={18} /></span><div><strong>{activeAcademicYear?.name ?? "Belum ada tahun ajaran"}</strong><small>{activeAcademicYear?.semesters?.find((semester) => semester.is_active)?.name ?? (activeAcademicYear ? `${activeAcademicYear.semesters?.length ?? 0} semester tersedia` : "Buat tahun ajaran dan semester untuk memulai.")}</small></div></div>
      </article> : <article className="overview-panel overview-period-panel">
        <div className="overview-panel-heading"><div><h2>Cakupan tugas</h2><p>Data yang dapat Anda kelola.</p></div><span className="overview-note-icon"><Icon name="shield" size={17} /></span></div>
        <div className="overview-period-empty"><span className="overview-period-icon"><Icon name="users" size={18} /></span><div><strong>{overview.students.toLocaleString("id-ID")} santri</strong><small>{overview.grades.toLocaleString("id-ID")} kelas dalam penugasan Anda</small></div></div>
      </article>}

      <article className="overview-panel overview-notice-panel">
        <div className="overview-panel-heading">
          <div><h2>{isAdmin ? "Data akademik" : "Aktivitas saya"}</h2><p>{isAdmin ? "Data yang sudah terhubung ke ruang kerja." : "Jumlah data pada lingkup penugasan Anda."}</p></div>
          <span className="overview-note-icon"><Icon name="shield" size={17} /></span>
        </div>
        <div className="overview-notice">
          {isAdmin ? <><strong>{overview.enrollments.toLocaleString("id-ID")} penempatan santri</strong><p>{overview.questions.toLocaleString("id-ID")} soal, {overview.subjectGrades.toLocaleString("id-ID")} nilai mapel, dan {overview.assessments.toLocaleString("id-ID")} penilaian selain mapel.</p><button className="overview-text-action" type="button" onClick={() => onNavigate("evaluasi", "subject-grades")}>Buka input nilai <Icon name="arrow" size={14} /></button></> : <><strong>{overview.questions.toLocaleString("id-ID")} soal | {overview.subjectGrades.toLocaleString("id-ID")} nilai mapel</strong><p>{overview.assessments.toLocaleString("id-ID")} penilaian lain | {overview.reports.toLocaleString("id-ID")} rapor kelas.</p><button className="overview-text-action" type="button" onClick={() => onNavigate("evaluasi", isGuruMapel ? "subject-grades" : "homeroom-records")}>{isGuruMapel ? "Buka input nilai mapel" : "Buka penilaian wali kelas"} <Icon name="arrow" size={14} /></button></>}
        </div>
      </article>
    </section>

    <section className="overview-quick-panel overview-panel">
      <div className="overview-panel-heading"><div><h2>Akses cepat</h2><p>Buka modul akademik langsung dari Ringkasan.</p></div><span className="overview-count">{visibleQuickLinks.length} MODUL</span></div>
      <div className="overview-quick-links">{visibleQuickLinks.map((link) => <button type="button" className="overview-quick-link" key={link.resource} onClick={() => onNavigate(link.section, link.resource)}><span className="overview-task-icon"><Icon name={link.icon} size={15} /></span><span><strong>{link.label}</strong><small>{link.detail}</small></span><Icon name="chevron" size={14} /></button>)}</div>
    </section>

    <footer className="overview-footer"><span>SIMADIN | Ruang kerja akademik</span><span>Dirancang untuk HP, tablet, dan desktop</span></footer>
  </div>;
}
