import { Icon } from "../../icon";

const summary = [
  { icon: "calendar" as const, label: "Periode akademik", value: "Belum diatur", note: "Tahun ajaran & semester", tone: "green" },
  { icon: "users" as const, label: "Data santri", value: "Belum tersedia", note: "Master data belum diisi", tone: "blue" },
  { icon: "book" as const, label: "Penugasan guru", value: "Belum tersedia", note: "Menunggu setup akademik", tone: "amber" },
  { icon: "file" as const, label: "Progres rapor", value: "Belum dimulai", note: "Belum ada periode aktif", tone: "violet" },
];

const setupSteps = [
  { number: "01", title: "Siapkan periode akademik", description: "Tahun ajaran, semester, jenjang, dan kelas.", icon: "calendar" as const, href: "#persiapan" },
  { number: "02", title: "Lengkapi data & penugasan", description: "Santri, guru, wali kelas, dan mata pelajaran.", icon: "users" as const, href: "#data" },
  { number: "03", title: "Tinjau aturan rapor", description: "Konfirmasi rumus nilai dan format rapor.", icon: "file" as const, href: "#rapor" },
];


export function RingkasanMenu() {
  return <>
<section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> RUANG KERJA AKADEMIK</div>
              <h1>Assalamu’alaikum <span className="wave">👋</span></h1>
              <p>Ringkasan persiapan SIMADIN. Data akan muncul setelah periode dan master akademik disiapkan.</p>
            </div>
            <a className="outline-action" href="#persiapan"><Icon name="layers" size={16} /> Lihat tahap awal</a>
          </section>

          <section className="summary-grid" aria-label="Status persiapan">
            {summary.map((item) => (
              <article className="summary-card" key={item.label}>
                <div className={`summary-icon ${item.tone}`}><Icon name={item.icon} size={19} /></div>
                <div className="summary-label">{item.label}</div>
                <div className="summary-value">{item.value}</div>
                <div className="summary-note"><span />{item.note}</div>
              </article>
            ))}
          </section>

          <section className="welcome-banner" id="persiapan">
            <div className="banner-copy">
              <div className="banner-kicker"><span><Icon name="check" size={13} /></span> LANGKAH BERIKUTNYA</div>
              <h2>Mulai dari fondasi<br /><em>akademik yang rapi.</em></h2>
              <p>Siapkan struktur periode, kelas, dan penugasan sebelum guru mulai mengisi nilai.</p>
              <a href="#data" className="banner-action">Lihat alur persiapan <Icon name="arrow" size={15} /></a>
            </div>
            <div className="banner-art" aria-hidden="true">
              <div className="art-ring ring-one" /><div className="art-ring ring-two" />
              <div className="art-card art-card-back"><span /><span /><span /></div>
              <div className="art-card art-card-front"><div className="art-card-icon"><Icon name="book" size={22} /></div><i /><i /><i /></div>
              <div className="art-sparkle">✳</div>
            </div>
          </section>

          <div className="dashboard-columns">
            <section className="panel setup-panel" id="data">
              <div className="panel-heading">
                <div><h2>Persiapan sistem</h2><p>Urutan kerja awal untuk menyiapkan ruang akademik.</p></div>
                <span className="panel-badge">TAHAP MVP</span>
              </div>
              <div className="setup-list">
                {setupSteps.map((step) => (
                  <a className="setup-row" href={step.href} key={step.number}>
                    <span className="step-number">{step.number}</span>
                    <span className="step-icon"><Icon name={step.icon} size={18} /></span>
                    <span className="step-copy"><strong>{step.title}</strong><small>{step.description}</small></span>
                    <span className="step-arrow"><Icon name="chevron" size={17} /></span>
                  </a>
                ))}
              </div>
            </section>

            <section className="panel status-panel" id="monitoring">
              <div className="panel-heading">
                <div><h2>Status ruang kerja</h2><p>Kondisi prototipe saat ini.</p></div>
                <span className="status-live"><i /> AWAL</span>
              </div>
              <div className="status-empty">
                <div className="empty-icon"><Icon name="clock" size={20} /></div>
                <strong>Belum ada aktivitas akademik</strong>
                <p>Monitoring akan terisi setelah periode dibuka dan penugasan dibuat.</p>
              </div>
              <div className="status-footer"><span>Konfigurasi rapor</span><a href="#rapor">Perlu ditinjau <Icon name="chevron" size={14} /></a></div>
            </section>
          </div>

          <section className="note-strip" id="rapor">
            <span className="note-icon"><Icon name="shield" size={17} /></span>
            <div id="catatan"><strong>Aturan akademik menunggu konfirmasi yayasan</strong><p>Rumus nilai, predikat, KKM, peringkat, dan format rapor belum diisi sebagai keputusan sistem.</p></div>
            <span className="note-tag">BELUM DIKONFIGURASI</span>
          </section>

          <section className="exam-menu-panel" id="soal-ujian">
            <span className="exam-menu-icon"><Icon name="book" size={19} /></span>
            <div className="exam-menu-copy">
              <span className="exam-menu-kicker">MODUL UJIAN</span>
              <h2>Buat soal ujian</h2>
              <p>Menu bank soal dan penyusunan paket ujian masuk tahap pengembangan berikutnya.</p>
            </div>
            <span className="exam-menu-status"><Icon name="clock" size={13} /> Tahap berikutnya</span>
          </section>

          <footer className="simadin-footer"><span>SIMADIN <i>·</i> Prototipe pengembangan</span><span>Dirancang untuk HP, tablet, dan desktop</span></footer>
          
  </>;
}
