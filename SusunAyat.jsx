import { useState } from 'react';
import C from '../data/colors';
import S from '../data/styles';
import SURAT_LIST from '../data/surat';
import AYAT from '../data/ayat';
import { BackBar, Chip } from './Shared';
import { shuffle, rnd } from '../data/quiz';

const MODES = [
  { id: 'all',     icon: '🌐', label: 'Semua Surat',    desc: 'Ayat dari seluruh Juz 30' },
  { id: 'random1', icon: '🎲', label: 'Random 1 Surat', desc: 'Sistem memilihkan 1 surat secara acak' },
  { id: 'manual',  icon: '✏️', label: 'Pilih Manual',   desc: 'Kamu yang memilih surat-suratnya' },
];

// ── Config Screen ─────────────────────────────────────────────────────────────
export function SConfigScreen({ config, setConfig, onBack, onStart }) {
  const available = SURAT_LIST.filter(s => AYAT.some(a => a.s === s.kode));
  const mode = config.mode || 'all';
  const toggleSurat = code => setConfig(c => ({
    ...c,
    suratCodes: c.suratCodes.includes(code)
      ? c.suratCodes.filter(s => s !== code)
      : [...c.suratCodes, code],
  }));
  const setMode = m => setConfig(c => ({ ...c, mode: m, suratCodes: [] }));
  const canStart = mode === 'all' || mode === 'random1' || (mode === 'manual' && config.suratCodes.length > 0);

  return (
    <div style={S.screen}>
      <BackBar onBack={onBack} title="Kuis Susun Ayat" />
      <p style={S.heroSub}>Ayat akan diacak urutan katanya untuk disusun kembali.</p>
      <div style={S.section}>
        <div style={S.secLabel}>Cakupan Surat</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          {MODES.map(m => (
            <button key={m.id}
              style={{ ...S.modeSelCard, ...(mode === m.id ? S.modeSelCardOn : {}) }}
              onClick={() => setMode(m.id)}>
              <span style={S.modeSelIcon}>{m.icon}</span>
              <span style={S.modeSelLabel}>{m.label}</span>
              <span style={S.modeSelDesc}>{m.desc}</span>
            </button>
          ))}
        </div>
      </div>
      {mode === 'manual' && (
        <div style={S.section}>
          <div style={S.secLabel}>Pilih Surat <Chip>{config.suratCodes.length} dipilih</Chip></div>
          <div style={S.suratGrid}>
            {available.map(s => {
              const on = config.suratCodes.includes(s.kode);
              return (
                <button key={s.kode}
                  style={{ ...S.suratChip, ...(on ? S.suratChipOn : {}) }}
                  onClick={() => toggleSurat(s.kode)}>
                  <span style={S.suratAr}>{s.namaArab}</span>
                  <span style={S.suratLa}>{s.namaLatin}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <button
        style={{ ...S.primaryBtn, opacity: canStart ? 1 : 0.45 }}
        onClick={onStart}
        disabled={!canStart}>
        {mode === 'random1' ? '🎲 Pilihkan Surat & Mulai' : 'Mulai Kuis'}
      </button>
    </div>
  );
}

// ── Susun Screen ──────────────────────────────────────────────────────────────
export function SusunScreen({ q, placed, bank, checked, correct, onPlace, onRemove, onCheck, onNext, round, total, score, onExit }) {
  const { ayat } = q;
  return (
    <div style={S.screen}>
      <div style={S.topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {onExit && <button style={S.exitBtn} onClick={onExit} title="Keluar">✕</button>}
          <span style={S.prog}>Babak {round + 1} / {total}</span>
        </div>
        <span style={S.scoreChip}>Skor {score}</span>
      </div>
      <div style={S.track}>
        <div style={{ ...S.fill, width: (round / total * 100) + '%' }} />
      </div>

      {/* Info ayat */}
      <div style={S.ayatInfo}>
        <span style={S.ayatSurat}>{ayat.n}</span>
        <span style={S.ayatNo}>Ayat {ayat.a}</span>
      </div>

      <div style={S.susunHint}>Susun kata-kata berikut menjadi ayat yang benar:</div>

      {/* Drop zone */}
      <div style={{ ...S.dropZone, ...(checked ? (correct ? S.dropGreen : S.dropRed) : {}) }}>
        {placed.length === 0
          ? <span style={S.placeholder}>Ketuk kata di bawah untuk menyusun</span>
          : placed.map((w, i) => (
            <button key={i} style={S.placedWord} onClick={() => onRemove(w, i)}>{w}</button>
          ))
        }
      </div>

      {/* Word bank */}
      <div style={S.wordBank}>
        {bank.map((w, i) => (
          <button key={i} style={S.bankWord} onClick={() => onPlace(w, i)}>{w}</button>
        ))}
      </div>

      {/* Feedback */}
      {checked && (
        <div style={{ ...S.susunFb, ...(correct ? S.feedGreen : S.feedRed) }}>
          {correct
            ? '✓ Susunan benar!'
            : <div>
                <div>✗ Urutan yang benar:</div>
                <div style={S.correctAyat}>{ayat.w.join('  ')}</div>
              </div>
          }
        </div>
      )}

      {!checked
        ? <button style={{ ...S.primaryBtn, opacity: bank.length === 0 ? 1 : 0.45 }} onClick={onCheck} disabled={bank.length > 0}>
            Cek Jawaban
          </button>
        : <button style={S.primaryBtn} onClick={onNext}>
            {round + 1 >= total ? 'Lihat Hasil' : 'Ayat Berikutnya →'}
          </button>
      }
    </div>
  );
}

// ── Result Screen ─────────────────────────────────────────────────────────────
export function SusunResultScreen({ score, total, history, onRetry, onHome }) {
  const pct = Math.round((score / total) * 100);
  return (
    <div style={S.screen}>
      <div style={S.resultHero}>
        <div style={S.resultAr}>{pct >= 80 ? 'أَحْسَنْتَ' : pct >= 50 ? 'جَيِّد' : 'حَاوِلْ مَرَّةً أُخْرَى'}</div>
        <div style={S.resultBig}>{score}<span style={S.resultSub}>/{total}</span></div>
        <div style={S.resultPct}>{pct}% benar</div>
      </div>
      <div style={S.reviewList}>
        {history.map((h, i) => (
          <div key={i} style={S.reviewRow}>
            <span style={{ ...S.reviewDot, background: h.correct ? C.green : C.red }} />
            <span style={S.reviewAns}>{h.n} – Ayat {h.a}</span>
            <span style={{
              ...S.reviewTag,
              background: h.correct ? C.greenSoft : C.redSoft,
              color: h.correct ? C.green : C.red,
            }}>
              {h.correct ? 'Benar' : 'Salah'}
            </span>
          </div>
        ))}
      </div>
      <div style={S.duo}>
        <button style={S.secondaryBtn} onClick={onHome}>Menu Utama</button>
        <button style={S.primaryBtn} onClick={onRetry}>Coba Lagi</button>
      </div>
    </div>
  );
}

// ── Hook logika susun ayat ────────────────────────────────────────────────────
export function useSusunAyat() {
  const TOTAL_BABAK = 7;
  const [sConfig, setSConfig] = useState({ mode: 'all', suratCodes: [], _resolvedCodes: [] });
  const [susunQ, setSusunQ] = useState(null);
  const [placed, setPlaced] = useState([]);
  const [bank, setBank] = useState([]);
  const [susunChecked, setSusunChecked] = useState(false);
  const [susunCorrect, setSusunCorrect] = useState(null);
  const [susunScore, setSusunScore] = useState(0);
  const [susunRound, setSusunRound] = useState(0);
  const [susunHistory, setSusunHistory] = useState([]);

  function pickAyat(codes) {
    const pool = codes.length ? AYAT.filter(a => codes.includes(a.s)) : AYAT;
    const good = pool.filter(a => a.w.length >= 3 && a.w.length <= 7);
    return rnd(good.length ? good : pool);
  }

  function loadRound(codes) {
    const ayat = pickAyat(codes);
    const sh = shuffle([...ayat.w]);
    setSusunQ({ ayat, shuffled: sh });
    setPlaced([]);
    setBank(sh);
    setSusunChecked(false);
    setSusunCorrect(null);
  }

  function startSusun(setScreen) {
    let codes = sConfig.suratCodes;
    if (sConfig.mode === 'all') {
      codes = [...new Set(AYAT.map(a => a.s))];
    } else if (sConfig.mode === 'random1') {
      const av = [...new Set(AYAT.map(a => a.s))];
      codes = [av[Math.floor(Math.random() * av.length)]];
    }
    if (!codes.length) { alert('Tidak ada data ayat.'); return; }
    setSConfig(c => ({ ...c, _resolvedCodes: codes }));
    setSusunScore(0);
    setSusunRound(0);
    setSusunHistory([]);
    loadRound(codes);
    setScreen('susun');
  }

  function placeWord(w, i) {
    if (susunChecked) return;
    setPlaced(p => [...p, w]);
    setBank(b => b.filter((_, j) => j !== i));
  }

  function removeWord(w, i) {
    if (susunChecked) return;
    setBank(b => [...b, w]);
    setPlaced(p => p.filter((_, j) => j !== i));
  }

  function checkSusun() {
    if (bank.length > 0) return;
    const correct = JSON.stringify(placed) === JSON.stringify(susunQ.ayat.w);
    setSusunCorrect(correct);
    setSusunChecked(true);
    if (correct) setSusunScore(s => s + 1);
    setSusunHistory(h => [...h, { ...susunQ.ayat, correct }]);
  }

  function nextSusun(setScreen) {
    const nr = susunRound + 1;
    setSusunRound(nr);
    if (nr >= TOTAL_BABAK) { setScreen('susunResult'); return; }
    loadRound(sConfig._resolvedCodes || sConfig.suratCodes);
  }

  return {
    sConfig, setSConfig,
    susunQ, placed, bank,
    susunChecked, susunCorrect,
    susunScore, susunRound, susunTotal: TOTAL_BABAK,
    susunHistory,
    startSusun, placeWord, removeWord, checkSusun, nextSusun,
  };
}
