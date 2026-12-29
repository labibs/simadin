"use client";

import { useState } from "react";
import Image from "next/image";
import { Icon } from "./icon";
import { AkademikMenu } from "./menus/akademik/menu";
import { DataMenu } from "./menus/data/menu";
import { NilaiMenu } from "./menus/nilai/menu";
import { MonitoringMenu } from "./menus/monitoring/menu";
import { PengaturanMenu } from "./menus/pengaturan/menu";
import { RaporMenu } from "./menus/rapor/menu";
import { RingkasanMenu } from "./menus/ringkasan/menu";
import { UjianMenu } from "./menus/ujian/menu";

const navigation: { label: string; href: string; icon: Parameters<typeof Icon>[0]["name"]; section?: string }[] = [
  { label: "Ringkasan", href: "#ringkasan", icon: "home" },
  { label: "Persiapan akademik", href: "#persiapan", icon: "layers", section: "AKADEMIK" },
  { label: "Data santri & guru", href: "#data", icon: "users" },
  { label: "Input nilai", href: "#penilaian", icon: "book", section: "PENILAIAN" },
  { label: "Buat soal ujian", href: "#soal-ujian", icon: "file", section: "UJIAN" },
  { label: "Monitoring", href: "#monitoring", icon: "chart" },
  { label: "Rapor", href: "#rapor", icon: "file" },
];

export function DashboardShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("ringkasan");
  const sectionTitles: Record<string, string> = { ringkasan: "Ringkasan", persiapan: "Persiapan akademik", data: "Data santri & guru", penilaian: "Input nilai", "soal-ujian": "Buat soal ujian", monitoring: "Monitoring", rapor: "Rapor", pengaturan: "Pengaturan" };
  const activeTitle = sectionTitles[activeSection] ?? "Ringkasan";

  return (
    <div className="simadin-app">
      {mobileNavOpen && <button className="nav-scrim" aria-label="Tutup menu navigasi" onClick={() => setMobileNavOpen(false)} />}

      <aside className={`simadin-sidebar${mobileNavOpen ? " is-open" : ""}`} aria-label="Navigasi utama">
        <a href="#ringkasan" className="sidebar-brand" onClick={() => setMobileNavOpen(false)}>
          <Image className="brand-logo" src="/logo-simadin.png" alt="Logo SIMADIN" width={48} height={48} priority />
          <span className="brand-copy"><strong>SIMADIN</strong><small>AKADEMIK MADRASAH</small></span>
          <button className="mobile-nav-close" aria-label="Tutup menu" onClick={(event) => { event.preventDefault(); setMobileNavOpen(false); }}><Icon name="close" size={19} /></button>
        </a>

        <div className="school-chip">
          <span className="school-emblem">م</span>
          <span className="school-copy"><small>RUANG KERJA</small><strong>Madrasah Diniyah</strong></span>
          <span className="school-chevron"><Icon name="chevron" size={15} /></span>
        </div>

        <nav className="side-nav">
          {navigation.map((item) => (
            <div key={item.label}>
              {item.section && <p className="nav-section">{item.section}</p>}
              <a href={item.href} className={`nav-link${activeSection === item.href.slice(1) ? " is-active" : ""}`} onClick={(event) => { event.preventDefault(); setActiveSection(item.href.slice(1)); setMobileNavOpen(false); }}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {activeSection === item.href.slice(1) && <i aria-hidden="true" />}
              </a>
            </div>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <a href="#pengaturan" className={`nav-link settings-link${activeSection === "pengaturan" ? " is-active" : ""}`} onClick={(event) => { event.preventDefault(); setActiveSection("pengaturan"); setMobileNavOpen(false); }}><Icon name="settings" /><span>Pengaturan</span></a>
        <div className="sidebar-foot">
          <span className="foot-shield"><Icon name="shield" size={16} /></span>
          <span className="foot-copy"><strong>Prototipe awal</strong><small>Data akademik belum dimuat</small></span>
        </div>
      </aside>

      <div className="simadin-main">
        <header className="simadin-topbar">
          <div className="topbar-left">
            <button className="mobile-menu-button" aria-label="Buka menu" onClick={() => setMobileNavOpen(true)}><Icon name="menu" size={21} /></button>
            <div className="topbar-title"><strong>{activeTitle}</strong><span>MVP</span></div>
          </div>
          <div className="topbar-right">
            <span className="topbar-org">Sistem Akademik Madrasah Diniyah</span>
            <span className="topbar-avatar" aria-hidden="true">S</span>
          </div>
        </header>

        <main className="simadin-content" id="ringkasan">
          {activeSection === "persiapan" ? <AkademikMenu /> : null}
          {activeSection === "data" ? <DataMenu /> : null}
          {activeSection === "penilaian" ? <NilaiMenu /> : null}
          {activeSection === "rapor" ? <RaporMenu /> : null}
          {activeSection === "soal-ujian" ? <UjianMenu /> : null}
          {activeSection === "monitoring" ? <MonitoringMenu /> : null}
          {activeSection === "pengaturan" ? <PengaturanMenu /> : null}
          {activeSection === "ringkasan" ? <RingkasanMenu /> : null}
        </main>
      </div>
    </div>
  );
}
