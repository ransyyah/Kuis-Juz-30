import S from '../data/styles';

export default function HomeScreen({ onKosakata, onSusun, onTuntas }) {
  return (
    <div style={S.screen}>
      <div style={S.eyebrow}>جُزْءُ عَمّ — Juz 30</div>
      <h1 style={S.heroTitle}>Kuis Kosakata<br />Al-Qur'an</h1>
      <p style={S.heroSub}>Latih pemahaman kosakata Al-Qur'an Juz 30, dari An-Nās hingga An-Naba'.</p>
      <div style={S.modeGrid}>
        <button style={S.modeCard} onClick={onKosakata}>
          <div style={S.modeIcon}>مُفْرَدَات</div>
          <div style={S.modeTitle}>Kuis Kosakata</div>
          <div style={S.modeDesc}>Pilih surat & tipe soal, jawab tanpa pengulangan</div>
        </button>
        <button style={S.modeCard} onClick={onTuntas}>
          <div style={S.modeIcon}>🏆</div>
          <div style={S.modeTitle}>Tuntas Surat</div>
          <div style={S.modeDesc}>Kuasai semua kosakata 1 surat, progress tersimpan</div>
        </button>
        <button style={{ ...S.modeCard, gridColumn: '1/-1' }} onClick={onSusun}>
          <div style={S.modeIcon}>تَرْتِيب</div>
          <div style={S.modeTitle}>Kuis Susun Ayat</div>
          <div style={S.modeDesc}>Susun kata menjadi ayat yang benar</div>
        </button>
      </div>
      <div style={S.statBar}>
        <span>1271 kata</span><span style={S.dot}>·</span>
        <span>37 surat</span><span style={S.dot}>·</span>
        <span>An-Nās – An-Naba'</span>
      </div>
    </div>
  );
}
