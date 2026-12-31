"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "./icon-component";
import { apiFetch } from "./api-client";
import { AuthScreen } from "./auth-screen";
import { AkademikMenu } from "./menus/akademik/menu";
import { DataMenu } from "./menus/data/menu";
import { NilaiMenu } from "./menus/nilai/menu";
import { RingkasanMenu } from "./menus/ringkasan/menu";
import { CrudWorkspace } from "./crud-workspace";

const navigation: { key: string; label: string; icon: Parameters<typeof Icon>[0]["name"] }[] = [
  { key: "ringkasan", label: "Ringkasan", icon: "grid" },
  { key: "persiapan", label: "Akademik", icon: "folder" },
  { key: "data", label: "Santri & guru", icon: "users" },
  { key: "evaluasi", label: "Ujian & penilaian", icon: "book" },
];

const moduleGroups: Record<string, { title: string; items: { label: string; resource?: string }[] }[]> = {
  ringkasan: [{ title: "Ruang kerja", items: [{ label: "Ringkasan" }] }],
  persiapan: [{ title: "Persiapan akademik", items: [{ label: "Kelola tahun ajaran", resource: "academic-years" }, { label: "Semester", resource: "semesters" }, { label: "Kelas", resource: "grades" }, { label: "Mata pelajaran & kitab", resource: "subjects" }, { label: "Mapel per kelas", resource: "subject-offerings" }] }],
  data: [{ title: "Data induk", items: [{ label: "Santri", resource: "students" }, { label: "Guru", resource: "teachers" }, { label: "Penempatan santri", resource: "enrollments" }, { label: "Penugasan guru mapel", resource: "teacher-assignments" }, { label: "Wali kelas", resource: "homeroom-assignments" }] }],
  evaluasi: [
    { title: "Ujian", items: [{ label: "Bank soal", resource: "questions" }] },
    { title: "Penilaian", items: [{ label: "Nilai mata pelajaran", resource: "subject-grades" }, { label: "Nilai selain mapel", resource: "student-assessments" }, { label: "Sikap, kepribadian & kehadiran", resource: "homeroom-records" }] },
    { title: "Rapor", items: [{ label: "Rapor kelas", resource: "report-cards" }] },
  ],
  pengaturan: [{ title: "Pengaturan", items: [{ label: "Pengaturan sistem" }] }],
};

export function DashboardShell() {
  const [activeSection, setActiveSection] = useState("ringkasan");
  const [activeResource, setActiveResource] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<{ id: number; name: string; email: string; roles: string[] } | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [today, setToday] = useState("");
  const [academicYears, setAcademicYears] = useState<{ id: number; name: string; is_default: boolean; semesters?: { id: number; name: string; is_active: boolean }[] }[]>([]);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState("");
  const [savingAcademicYear, setSavingAcademicYear] = useState(false);
  const [academicYearError, setAcademicYearError] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [profilePhotoBusy, setProfilePhotoBusy] = useState(false);
  const [profilePhotoError, setProfilePhotoError] = useState("");
  const profilePhotoUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setToday(new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date()));
    let active = true;
    void apiFetch("/user").then(async (response) => {
      if (response.ok) {
        const body = await response.json();
        if (active) {
          setUser(body.data);
        }
      }
    }).catch(() => undefined).finally(() => {
      if (active) setAuthChecking(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user || !user.roles?.includes("admin_yayasan")) return;
    let active = true;
    const loadAcademicYears = async () => {
      try {
        const response = await apiFetch("/academic-years?per_page=100");
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || "Tahun ajaran gagal dimuat.");
        const years = (Array.isArray(body.data) ? body.data : []) as { id: number; name: string; is_default: boolean; semesters?: { id: number; name: string; is_active: boolean }[] }[];
        if (!active) return;
        setAcademicYears(years);
        const currentDefault = years.find((year) => year.is_default) ?? years.find((year) => year.id === 1) ?? years.at(-1);
        setSelectedAcademicYearId(currentDefault ? String(currentDefault.id) : "");
      } catch {
        if (active) setAcademicYearError("Daftar tahun ajaran gagal dimuat.");
      }
    };
    void loadAcademicYears();
    window.addEventListener("academic-years-updated", loadAcademicYears);
    return () => { active = false; window.removeEventListener("academic-years-updated", loadAcademicYears); };
  }, [user]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest(".topbar-account")) setAccountMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    let active = true;
    if (!user) return () => { active = false; };
    void apiFetch("/user/photo").then(async (response) => {
      if (!response.ok) {
        if (active) {
          if (profilePhotoUrlRef.current) URL.revokeObjectURL(profilePhotoUrlRef.current);
          profilePhotoUrlRef.current = null;
          setProfilePhotoUrl(null);
        }
        return;
      }
      const photoUrl = URL.createObjectURL(await response.blob());
      if (!active) {
        URL.revokeObjectURL(photoUrl);
        return;
      }
      if (profilePhotoUrlRef.current) URL.revokeObjectURL(profilePhotoUrlRef.current);
      profilePhotoUrlRef.current = photoUrl;
      setProfilePhotoUrl(photoUrl);
    }).catch(() => undefined);
    return () => {
      active = false;
      if (profilePhotoUrlRef.current) URL.revokeObjectURL(profilePhotoUrlRef.current);
      profilePhotoUrlRef.current = null;
    };
  }, [user?.id]);

  const replaceProfilePhoto = (photoUrl: string | null) => {
    if (profilePhotoUrlRef.current) URL.revokeObjectURL(profilePhotoUrlRef.current);
    profilePhotoUrlRef.current = photoUrl;
    setProfilePhotoUrl(photoUrl);
  };

  const uploadProfilePhoto = async (file: File) => {
    setProfilePhotoBusy(true);
    setProfilePhotoError("");
    try {
      const payload = new FormData();
      payload.append("photo", file);
      const response = await apiFetch("/user/photo", { method: "POST", body: payload });
      const body = await response.json();
      if (!response.ok) throw new Error(body.errors?.photo?.[0] ?? body.message ?? "Foto profil gagal diunggah.");
      const photoResponse = await apiFetch("/user/photo");
      if (!photoResponse.ok) throw new Error("Foto berhasil diunggah, tetapi gagal dimuat ulang.");
      replaceProfilePhoto(URL.createObjectURL(await photoResponse.blob()));
    } catch (cause) {
      setProfilePhotoError(cause instanceof Error ? cause.message : "Foto profil gagal diunggah.");
    } finally {
      setProfilePhotoBusy(false);
    }
  };

  const removeProfilePhoto = async () => {
    setProfilePhotoBusy(true);
    setProfilePhotoError("");
    try {
      const response = await apiFetch("/user/photo", { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "Foto profil gagal dihapus.");
      replaceProfilePhoto(null);
    } catch (cause) {
      setProfilePhotoError(cause instanceof Error ? cause.message : "Foto profil gagal dihapus.");
    } finally {
      setProfilePhotoBusy(false);
    }
  };

  const setDefaultAcademicYear = async (academicYearId: string) => {
    if (!academicYearId || academicYearId === selectedAcademicYearId) return;
    setSavingAcademicYear(true);
    setAcademicYearError("");
    try {
      const response = await apiFetch(`/academic-years/${academicYearId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_default: true }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Tahun ajaran default gagal disimpan.");
      setAcademicYears((current) => current.map((year) => ({ ...year, is_default: String(year.id) === academicYearId })));
      setSelectedAcademicYearId(academicYearId);
    } catch (cause) {
      setAcademicYearError(cause instanceof Error ? cause.message : "Tahun ajaran default gagal disimpan.");
    } finally {
      setSavingAcademicYear(false);
    }
  };

  const logout = async () => {
    await apiFetch("/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
  };

  if (authChecking) {
    return <main className="auth-loading" role="status">Memeriksa sesi…</main>;
  }
  if (!user) {
    return <AuthScreen onAuthenticated={(authenticatedUser) => { setUser(authenticatedUser); setActiveSection("ringkasan"); setActiveResource(""); }} />;
  }

  const userRoles = user.roles ?? [];
  const isAdmin = userRoles.includes("admin_yayasan");
  const roleLabel = isAdmin ? "Admin yayasan" : [userRoles.includes("guru_mapel") ? "Guru mata pelajaran" : "", userRoles.includes("wali_kelas") ? "Wali kelas" : ""].filter(Boolean).join(" · ") || "Pengguna";
  const visibleNavigation = navigation.filter((item) => isAdmin || item.key === "ringkasan" || item.key === "evaluasi");
  const allowedEvaluationResources = userRoles.includes("guru_mapel") && userRoles.includes("wali_kelas")
    ? new Set(["questions", "subject-grades", "homeroom-records", "student-assessments", "report-cards"])
    : userRoles.includes("guru_mapel")
      ? new Set(["questions", "subject-grades"])
      : new Set(["homeroom-records", "student-assessments", "report-cards"]);
  const activeGroups = (moduleGroups[activeSection] ?? []).map((group) => ({ ...group, items: group.items.filter((item) => isAdmin || activeSection === "ringkasan" || (item.resource && allowedEvaluationResources.has(item.resource))) })).filter((group) => group.items.length > 0);
  const firstResourceForSection = (section: string) => {
    const firstItem = (moduleGroups[section] ?? []).flatMap((group) => group.items).find((item) => isAdmin || (item.resource && allowedEvaluationResources.has(item.resource)));
    return firstItem?.resource ?? "";
  };
  const searchResults = searchQuery.trim()
    ? visibleNavigation.filter((item) => item.label.toLocaleLowerCase("id").includes(searchQuery.trim().toLocaleLowerCase("id")))
    : [];

  return (
    <div className="simadin-app">
      <aside className="simadin-sidebar" aria-label="Navigasi utama">
        <div className="sidebar-rail">
          <a href="#ringkasan" className="rail-logo" aria-label="SIMADIN" onClick={(event) => { event.preventDefault(); setActiveSection("ringkasan"); setActiveResource(""); }}><Image src="/logo-simadin.png" alt="" width={44} height={44} priority /></a>
          <nav className="primary-nav" aria-label="Menu utama">
            {visibleNavigation.map((item) => <button key={item.key} type="button" className={`primary-nav-link${activeSection === item.key ? " is-active" : ""}`} aria-label={item.label} title={item.label} onClick={() => { setActiveSection(item.key); setActiveResource(firstResourceForSection(item.key)); }}><Icon name={item.icon} size={21} /></button>)}
          </nav>
          <div className="rail-spacer" />
          {isAdmin && <button type="button" className={`primary-nav-link${activeSection === "pengaturan" ? " is-active" : ""}`} aria-label="Pengaturan" title="Pengaturan" onClick={() => { setActiveSection("pengaturan"); setActiveResource("users"); }}><Icon name="settings" size={20} /></button>}
        </div>
        <div className="sidebar-module-panel">
          <div className="module-panel-heading"><div><strong>SIMADIN</strong><small>Akademik Madrasah</small></div></div>
          {isAdmin && <label className="sidebar-year-picker"><span>Tahun ajaran</span><select aria-label="Pilih tahun ajaran default" value={selectedAcademicYearId} disabled={academicYears.length === 0 || savingAcademicYear} onChange={(event) => void setDefaultAcademicYear(event.target.value)}><option value="">{academicYears.length ? "Pilih tahun ajaran" : "Belum ada tahun ajaran"}</option>{academicYears.map((year) => <option key={year.id} value={year.id}>{year.name}{year.is_default ? " · Default" : ""}</option>)}</select>{academicYearError && <small role="alert">{academicYearError}</small>}</label>}
          <div className="module-panel-scroll">
            {activeSection !== "ringkasan" && <button type="button" className="module-shortcut" onClick={() => { setActiveSection("ringkasan"); setActiveResource(""); }}><Icon name="star" size={16} />Favorit</button>}
            {activeGroups.map((group) => <section className="module-group" key={group.title}><h2>{group.title}</h2><div>{group.items.map((item) => <button type="button" key={item.label} className={`module-link${item.resource && activeResource === item.resource ? " is-active" : !item.resource && activeSection === "ringkasan" ? " is-active" : ""}`} onClick={() => { if (activeSection === "ringkasan" || activeSection === "pengaturan") setActiveResource(""); else if (item.resource) setActiveResource(item.resource); }}><span>{item.label}</span></button>)}</div></section>)}
          </div>
          <div className="module-panel-footer"><div className="user-avatar">{profilePhotoUrl ? <img src={profilePhotoUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}</div><div><strong>{user.name}</strong><small>{roleLabel}</small></div><button type="button" aria-label="Keluar" title="Keluar" onClick={logout}><Icon name="arrow" size={18} /></button></div>
        </div>
      </aside>
      <div className="simadin-main">
        <header className="simadin-topbar">
          <div className="topbar-left">
            <a className="mobile-topbar-logo" href="#ringkasan" aria-label="SIMADIN" onClick={(event) => { event.preventDefault(); setActiveSection("ringkasan"); }}><Image src="/logo-simadin.png" alt="" width={36} height={36} priority /></a>
            <div className="dashboard-search-wrap">
              <label className="dashboard-search"><Icon name="search" size={16} /><input aria-label="Cari menu" placeholder="Cari menu..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /></label>
              {searchResults.length > 0 && <div className="dashboard-search-results">{searchResults.map((item) => <button key={item.key} type="button" onClick={() => { setActiveSection(item.key); setActiveResource(moduleGroups[item.key]?.[0]?.items[0]?.resource ?? ""); setSearchQuery(""); }}>{item.label}</button>)}</div>}
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date"><Icon name="calendar" size={15} />{today}</span>
            <button className="topbar-icon-button" type="button" aria-label="Notifikasi belum tersedia" title="Notifikasi belum tersedia" disabled><Icon name="bell" size={17} /></button>
            <div className="topbar-account">
              <button className="topbar-avatar" type="button" aria-label="Buka menu akun" title="Menu akun" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen((open) => !open)}>{profilePhotoUrl ? <img src={profilePhotoUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}</button>
              {accountMenuOpen && <div className="account-popover" role="menu" aria-label="Menu akun">
                <div className="account-popover-user"><span className="account-popover-avatar">{profilePhotoUrl ? <img src={profilePhotoUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{roleLabel}</small><small>{user.email}</small></div></div>
                <div className="account-popover-divider" />
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); setProfileOpen(true); }}><Icon name="badge" size={17} /><span>Profil</span></button>
                <button className="account-popover-logout" type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); void logout(); }}><Icon name="arrow" size={17} /><span>Keluar</span></button>
              </div>}
            </div>
          </div>
        </header>

        <main className="simadin-content" id="ringkasan">
          {activeSection === "persiapan" ? <AkademikMenu selectedResource={activeResource} onResourceChange={setActiveResource} /> : null}
          {activeSection === "data" ? <DataMenu selectedResource={activeResource} onResourceChange={setActiveResource} /> : null}
          {activeSection === "evaluasi" ? <NilaiMenu selectedResource={activeResource} onResourceChange={setActiveResource} userRoles={userRoles} academicYearId={selectedAcademicYearId} /> : null}
          {activeSection === "pengaturan" && isAdmin ? <CrudWorkspace section="pengaturan" title="Pengaturan" selectedResource={activeResource} onResourceChange={setActiveResource} userRoles={userRoles} /> : null}
          {activeSection === "ringkasan" ? <RingkasanMenu userName={user.name.split(" ")[0]} userRoles={userRoles} activeAcademicYear={academicYears.find((year) => String(year.id) === selectedAcademicYearId)} onNavigate={(section, resource) => { setActiveSection(section); setActiveResource(resource ?? firstResourceForSection(section)); }} /> : null}
        </main>
      </div>
      {profileOpen && <div className="profile-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileOpen(false); }}><section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title"><button className="profile-dialog-close" type="button" aria-label="Tutup profil" onClick={() => setProfileOpen(false)}>×</button><div className="profile-photo-picker">{profilePhotoUrl ? <img className="profile-dialog-avatar-image" src={profilePhotoUrl} alt={`Foto profil ${user.name}`} /> : <span className="profile-dialog-avatar">{user.name.slice(0, 1).toUpperCase()}</span>}<label className={`profile-photo-upload${profilePhotoBusy ? " is-busy" : ""}`}>{profilePhotoBusy ? "Menyimpan foto..." : profilePhotoUrl ? "Ganti foto" : "Unggah foto"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={profilePhotoBusy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProfilePhoto(file); event.currentTarget.value = ""; }} /></label>{profilePhotoUrl && <button className="profile-photo-remove" type="button" disabled={profilePhotoBusy} onClick={() => void removeProfilePhoto()}>Hapus foto</button>}</div>{profilePhotoError && <p className="profile-photo-error" role="alert">{profilePhotoError}</p>}<h2 id="profile-dialog-title">Profil pengguna</h2><p>Informasi akun SIMADIN Anda.</p><dl><div><dt>Nama</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Otoritas</dt><dd>{roleLabel}</dd></div></dl></section></div>}
      <nav className="mobile-bottom-nav" aria-label="Menu utama">
        {visibleNavigation.map((item) => <button key={item.key} type="button" className={`mobile-bottom-link${activeSection === item.key ? " is-active" : ""}`} aria-label={item.label} title={item.label} aria-current={activeSection === item.key ? "page" : undefined} onClick={() => { setActiveSection(item.key); setActiveResource(firstResourceForSection(item.key)); }}><Icon name={item.icon} size={20} /><span>{item.label}</span></button>)}
        {isAdmin && <button type="button" className={`mobile-bottom-link${activeSection === "pengaturan" ? " is-active" : ""}`} aria-label="Pengaturan" title="Pengaturan" aria-current={activeSection === "pengaturan" ? "page" : undefined} onClick={() => { setActiveSection("pengaturan"); setActiveResource("users"); }}><Icon name="settings" size={20} /><span>Pengaturan</span></button>}
      </nav>
    </div>
  );
}
