import S from '../data/styles';
import SURAT_LIST from '../data/surat';
import { QUIZ_TYPES } from '../data/quiz';
import { BackBar, Chip, QuizScreenBase, ReviewList } from './Shared';

const JUMLAH = [5, 10, 15, 20];

export function KConfigScreen({ config, setConfig, onBack, onStart }) {
  const toggleType = id => setConfig(c => ({
    ...c, types: c.types.includes(id) ? (c.types.length === 1 ? c.types : c.types.filter(t => t !== id)) : [...c.types, id]
  }));
  const toggleSurat = code => setConfig(c => ({
    ...c, suratCodes: c.suratCodes.includes(code) ? c.suratCodes.filter(s => s !== code) : [...c.suratCodes, code]
  }));
  const toggleAll = () => setConfig(c => ({
    ...c, suratCodes: c.suratCodes.length === SURAT_LIST.length ? [] : SURAT_LIST.map(s => s.kode)
  }));
  const allSel = config.suratCodes.length === SURAT_LIST.length;
  const suratLabel = config.suratCodes.length === 0 ? 'Semua surat (default)'
    : allSel ? 'Semua surat' : `${config.suratCodes.length} surat dipilih`;

  return (
    <div style={S.screen}>
      <BackBar onBack={onBack} title="Kuis Kosakata" />
      <div style={S.section}>
        <div style={S.secLabel}>Tipe Soal <Chip>Pilih 1 atau lebih</Chip></div>
        <div style={S.typeGrid}>
          {QUIZ_TYPES.map(t => (
            <label key={t.id} style={{ ...S.typeChip, ...(config.types.includes(t.id) ? S.typeChipOn : {}) }}>
              <input type="checkbox" style={{ display: 'none' }} checked={config.types.includes(t.id)} onChange={() => toggleType(t.id)} />
              <div style={S.typeLabel}>{t.label}</div>
              <div style={S.typeDesc}>{t.desc}</div>
            </label>
          ))}
        </div>
      </div>
      <div style={S.section}>
        <div style={S.secLabel}>Jumlah Soal</div>
        <div style={S.pillRow}>
          {JUMLAH.map(n => (
            <button key={n} style={{ ...S.pill, ...(config.jumlahSoal === n ? S.pillOn : {}) }}
              onClick={() => setConfig(c => ({ ...c, jumlahSoal: n }))}>
              {n} soal
            </button>
          ))}
        </div>
      </div>
      <div style={S.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={S.secLabel}>Cakupan Surat <Chip>{suratLabel}</Chip></div>
          <button style={S.linkBtn} onClick={toggleAll}>{allSel ? 'Batalkan Semua' : 'Pilih Semua'}</button>
        </div>
        <div style={S.suratGrid}>
          {SURAT_LIST.map(s => {
            const on = config.suratCodes.includes(s.kode);
            return (
              <button key={s.kode} style={{ ...S.suratChip, ...(on ? S.suratChipOn : {}) }} onClick={() => toggleSurat(s.kode)}>
                <span style={S.suratAr}>{s.namaArab}</span>
                <span style={S.suratLa}>{s.namaLatin}</span>
              </button>
            );
          })}
        </div>
      </div>
      <button style={S.primaryBtn} onClick={onStart}>Mulai Kuis</button>
    </div>
  );
}

export function QuizScreen({ q, qi, total, score, selected, confirmed, doubtful, onSelect, onCheck, onDoubt, onNext, onExit }) {
  return <QuizScreenBase q={q} qi={qi} total={total} score={score} selected={selected} confirmed={confirmed}
    doubtful={doubtful} onSelect={onSelect} onCheck={onCheck} onDoubt={onDoubt} onNext={onNext}
    topExtra={null} onExit={onExit} />;
}

export function ResultScreen({ score, total, history, onRetry, onHome }) {
  const pct = Math.round((score / total) * 100);
  return (
    <div style={S.screen}>
      <div style={S.resultHero}>
        <div style={S.resultAr}>{pct >= 80 ? 'أَحْسَنْتَ' : pct >= 50 ? 'جَيِّد' : 'حَاوِلْ مَرَّةً أُخْرَى'}</div>
        <div style={S.resultBig}>{score}<span style={S.resultSub}>/{total}</span></div>
        <div style={S.resultPct}>{pct}% benar</div>
      </div>
      <ReviewList history={history} />
      <div style={S.duo}>
        <button style={S.secondaryBtn} onClick={onHome}>Menu Utama</button>
        <button style={S.primaryBtn} onClick={onRetry}>Coba Lagi</button>
      </div>
    </div>
  );
}
