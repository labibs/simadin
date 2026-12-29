"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Field = { key: string; label: string; kind?: "text" | "number" | "date" | "email" | "boolean" | "textarea"; required?: boolean };
type Resource = { key: string; label: string; fields: Field[] };
type Row = Record<string, unknown> & { id: number };

const resources: Record<string, Resource[]> = {
  akademik: [
    { key: "academic-years", label: "Tahun ajaran", fields: [{ key: "name", label: "Nama tahun ajaran", required: true }, { key: "starts_on", label: "Tanggal mulai", kind: "date" }, { key: "ends_on", label: "Tanggal selesai", kind: "date" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "semesters", label: "Semester", fields: [{ key: "academic_year_id", label: "ID tahun ajaran", kind: "number", required: true }, { key: "name", label: "Nama semester", required: true }, { key: "starts_on", label: "Tanggal mulai", kind: "date" }, { key: "ends_on", label: "Tanggal selesai", kind: "date" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "levels", label: "Tingkatan", fields: [{ key: "name", label: "Nama tingkatan", required: true }, { key: "sort_order", label: "Urutan", kind: "number" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "grades", label: "Kelas/tingkat", fields: [{ key: "level_id", label: "ID tingkatan", kind: "number", required: true }, { key: "name", label: "Nama kelas", required: true }, { key: "sort_order", label: "Urutan", kind: "number" }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "classrooms", label: "Rombel", fields: [{ key: "academic_year_id", label: "ID tahun ajaran", kind: "number", required: true }, { key: "grade_id", label: "ID kelas/tingkat", kind: "number", required: true }, { key: "name", label: "Nama rombel", required: true }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
  ],
  data: [
    { key: "students", label: "Santri", fields: [{ key: "student_number", label: "NIS" }, { key: "name", label: "Nama santri", required: true }, { key: "date_of_birth", label: "Tanggal lahir", kind: "date" }, { key: "status", label: "Status" }] },
    { key: "teachers", label: "Guru", fields: [{ key: "teacher_number", label: "NIG" }, { key: "name", label: "Nama guru", required: true }, { key: "email", label: "Email", kind: "email" }, { key: "phone", label: "Telepon" }, { key: "status", label: "Status" }] },
    { key: "subjects", label: "Mata pelajaran", fields: [{ key: "code", label: "Kode" }, { key: "name", label: "Nama mata pelajaran", required: true }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "enrollments", label: "Penempatan santri", fields: [{ key: "student_id", label: "ID santri", kind: "number", required: true }, { key: "classroom_id", label: "ID rombel", kind: "number", required: true }, { key: "academic_year_id", label: "ID tahun ajaran", kind: "number", required: true }, { key: "status", label: "Status", required: true }, { key: "started_on", label: "Mulai", kind: "date" }, { key: "ended_on", label: "Selesai", kind: "date" }] },
    { key: "teacher-assignments", label: "Penugasan guru mapel", fields: [{ key: "teacher_id", label: "ID guru", kind: "number", required: true }, { key: "classroom_id", label: "ID rombel", kind: "number", required: true }, { key: "subject_id", label: "ID mata pelajaran", kind: "number", required: true }, { key: "semester_id", label: "ID semester", kind: "number", required: true }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
    { key: "homeroom-assignments", label: "Wali kelas", fields: [{ key: "teacher_id", label: "ID guru", kind: "number", required: true }, { key: "classroom_id", label: "ID rombel", kind: "number", required: true }, { key: "semester_id", label: "ID semester", kind: "number", required: true }, { key: "is_active", label: "Aktif", kind: "boolean" }] },
  ],
  nilai: [
    { key: "subject-grades", label: "Nilai mata pelajaran", fields: [{ key: "student_enrollment_id", label: "ID penempatan santri", kind: "number", required: true }, { key: "teacher_assignment_id", label: "ID penugasan guru", kind: "number", required: true }, { key: "component_name", label: "Komponen nilai", required: true }, { key: "raw_score", label: "Nilai", kind: "number" }, { key: "note", label: "Catatan", kind: "textarea" }] },
    { key: "homeroom-records", label: "Catatan wali kelas", fields: [{ key: "student_enrollment_id", label: "ID penempatan santri", kind: "number", required: true }, { key: "semester_id", label: "ID semester", kind: "number", required: true }, { key: "personality_assessments", label: "Penilaian kepribadian (JSON)", kind: "textarea" }, { key: "attendance_summary", label: "Ringkasan kehadiran (JSON)", kind: "textarea" }, { key: "development_notes", label: "Catatan perkembangan", kind: "textarea" }] },
  ],
  rapor: [
    { key: "report-cards", label: "Rapor kelas", fields: [{ key: "classroom_id", label: "ID rombel", kind: "number", required: true }, { key: "semester_id", label: "ID semester", kind: "number", required: true }, { key: "status", label: "Status", required: true }, { key: "review_note", label: "Catatan", kind: "textarea" }] },
  ],
  ujian: [
    { key: "questions", label: "Bank soal", fields: [{ key: "type", label: "Jenis (multiple_choice / short_answer / essay)", required: true }, { key: "content", label: "Isi soal", kind: "textarea", required: true }, { key: "subject_id", label: "ID mata pelajaran", kind: "number" }, { key: "grade_id", label: "ID kelas/tingkat", kind: "number" }, { key: "semester_id", label: "ID semester", kind: "number" }, { key: "topic", label: "Topik" }, { key: "options", label: "Pilihan jawaban (JSON array)", kind: "textarea" }, { key: "answer_key", label: "Kunci jawaban", kind: "textarea" }] },
  ],
};

const emptyValue = (field: Field) => field.kind === "boolean" ? false : "";
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export function CrudWorkspace({ section, title }: { section: "akademik" | "data" | "nilai" | "rapor" | "ujian"; title: string }) {
  const items = resources[section];
  const [resourceKey, setResourceKey] = useState(items[0].key);
  const resource = items.find((item) => item.key === resourceKey) ?? items[0];
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});

  const loadRows = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const url = new URL(`${apiBase}/${resource.key}`);
      url.searchParams.set("per_page", "100");
      if (search.trim()) url.searchParams.set("q", search.trim());
      const response = await fetch(url);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Data gagal dimuat.");
      setRows(Array.isArray(body.data) ? body.data : []);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "API tidak dapat dihubungi."); }
    finally { setBusy(false); }
  }, [resource.key, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRows(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRows]);

  const openForm = (row?: Row) => {
    setEditing(row ?? null);
    setForm(Object.fromEntries(resource.fields.map((field) => {
      const value = row?.[field.key] ?? emptyValue(field);
      return [field.key, field.kind === "textarea" && value !== "" && typeof value !== "string" ? JSON.stringify(value, null, 2) : value];
    })));
    setError(""); setNotice("");
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
    const payload = Object.fromEntries(resource.fields.map((field) => {
      const value = form[field.key];
      if (field.kind === "number") return [field.key, value === "" ? null : Number(value)];
      if (field.kind === "textarea" && ["personality_assessments", "attendance_summary", "options"].includes(field.key) && typeof value === "string" && value.trim()) {
        try { return [field.key, JSON.parse(value)]; } catch { throw new Error(`${field.label} harus berupa JSON yang valid.`); }
      }
      return [field.key, value === "" ? null : value];
    }));
      const response = await fetch(`${apiBase}/${resource.key}${editing ? `/${editing.id}` : ""}`, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || Object.values(body.errors ?? {}).flat().join(" ") || "Data gagal disimpan.");
      setEditing(null); setForm({}); setNotice("Data berhasil disimpan."); await loadRows();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Data gagal disimpan."); }
    finally { setBusy(false); }
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`Hapus/arsipkan data #${row.id}?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`${apiBase}/${resource.key}/${row.id}`, { method: "DELETE", headers: { Accept: "application/json" } });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Data gagal dihapus.");
      setNotice(body.message || "Data berhasil dihapus."); await loadRows();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Data gagal dihapus."); }
    finally { setBusy(false); }
  };

  const columns = useMemo(() => resource.fields.slice(0, 4), [resource]);

  return <section className="crud-workspace">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> MODUL AKADEMIK</div><h1>{title}</h1><p>Kelola data dan perubahan melalui API akademik.</p></div><button className="crud-primary" onClick={() => openForm()}>＋ Tambah data</button></div>
    <div className="panel crud-panel">
      <div className="crud-toolbar"><label className="crud-select-label">Modul<select value={resource.key} onChange={(event) => { setResourceKey(event.target.value); setEditing(null); setForm({}); setNotice(""); }}>{items.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label><label className="crud-search">Cari data<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ketik nama atau kata kunci" /></label></div>
      {error && <div className="crud-message is-error" role="alert">{error}</div>}{notice && <div className="crud-message is-success" role="status">{notice}</div>}
      {editing !== null || Object.keys(form).length > 0 ? <form className="crud-form" onSubmit={save}><div className="crud-form-heading"><div><h2>{editing ? "Ubah data" : "Data baru"}</h2><p>{resource.label}</p></div><button type="button" className="crud-cancel" onClick={() => { setEditing(null); setForm({}); }}>Tutup</button></div><div className="crud-fields">{resource.fields.map((field) => <label key={field.key} className={field.kind === "boolean" ? "crud-checkbox" : ""}>{field.kind === "boolean" ? <><input type="checkbox" checked={Boolean(form[field.key])} onChange={(event) => setForm({ ...form, [field.key]: event.target.checked })} />{field.label}</> : <>{field.label}{field.kind === "textarea" ? <textarea required={field.required} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} /> : <input type={field.kind ?? "text"} required={field.required} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />}</>}</label>)}</div><div className="crud-form-actions"><button className="crud-cancel" type="button" onClick={() => { setEditing(null); setForm({}); }}>Batal</button><button className="crud-primary" disabled={busy} type="submit">{busy ? "Menyimpan…" : "Simpan"}</button></div></form> : null}
      {busy && rows.length === 0 ? <p className="crud-empty">Memuat data…</p> : rows.length === 0 ? <div className="crud-empty"><strong>Belum ada {resource.label.toLowerCase()}.</strong><span>Tambahkan data pertama untuk memulai.</span></div> : <div className="crud-table-wrap"><table className="crud-table"><thead><tr>{columns.map((field) => <th key={field.key}>{field.label}</th>)}<th>Aksi</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}>{columns.map((field) => <td key={field.key}>{typeof row[field.key] === "boolean" ? row[field.key] ? "Aktif" : "Tidak aktif" : String(row[field.key] ?? "—")}</td>)}<td><div className="crud-row-actions"><button onClick={() => openForm(row)}>Ubah</button><button className="danger" onClick={() => void remove(row)}>Hapus</button></div></td></tr>)}</tbody></table></div>}
    </div>
  </section>;
}
