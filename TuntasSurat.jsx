import { useState, useEffect } from 'react';
import C from '../data/colors';
import S from '../data/styles';
import KOSAKATA from '../data/kosakata';
import SURAT_LIST from '../data/surat';
import { BackBar, Chip, QuizScreenBase, ReviewList } from './Shared';
import { getMastery, saveMastery, getSuratProgress, saveSuratProgress, resetSuratProgress } from '../data/storage';
import { shuffle, rnd, buildQuestion } from '../data/quiz';

// ── Layar pilih surat ────────────────────────────────────────────────────────
export function TuntasSelectScreen({ onBack, onSelect }) {
  const [allProgress, setAllProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = () => {
      setLoading(true);
      const result = {};
      for (const s of SURAT_LIST) {
        const suratTotal = KOSAKATA.filter(k => k.noSurat === s.kode).length;
        const sp = getSuratProgress(s.kode);
        result[s.kode] = sp
          ? { ...sp, total: suratTotal }
          : { mastered: 0, seen: 0, total: suratTotal, completions: 0 };
      }
      setAllProgress(result);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div style={S.screen}>
      <BackBar onBack={onBack} title="Tuntas Surat" />
      <p style={S.heroSub}>Pilih surat untuk dikuasai secara tuntas. Progress tersimpan otomatis antar sesi.</p>
      {loading && <div style={S.loadingBox}>⏳ Memuat progress…</div>}
      <div style={S.tuntasSelectGrid}>
        {SURAT_LIST.map(s => {
          const prog = allProgress[s.kode];
          const pct = prog?.total ? Math.round((prog.mastered / prog.total) * 100) : 0;
          const seenPct = prog?.total ? Math.round((prog.seen / prog.total) * 100) : 0;
          const completions = prog?.completions || 0;
          const hasProgress = prog && (prog.seen > 0 || prog.mastered > 0);
          return (
            <button key={s.kode} style={S.tuntasSelectCard} onClick={() => onSelect(s.kode)}>
              <div style={S.tscTop}>
                <span style={S.tscArabic}>{s.namaArab}</span>
                {completions > 0 && <span style={S.tscBadge}>🏆 {completions}×</span>}
              </div>
              <div style={S.tscLatin}>{s.namaLatin}</div>
              <div style={S.tscTrack}>
                <div style={{ ...S.tscFillSeen, width: seenPct + '%' }} />
                <div style={{ ...S.tscFillMaster, width: pct + '%' }} />
              </div>
              <div style={S.tscInfo}>
                {hasProgress
                  ? <><span style={{ color: C.green, fontWeight: 600 }}>{prog.mastered}/{prog.total}</span><span>{pct}% dikuasai</span></>
                  : <><span>{prog?.total || '…'} kata</span><span style={{ color: C.soft }}>Belum dimulai</span></>
                }
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Layar kuis tuntas ────────────────────────────────────────────────────────
export function TuntasScreen({ q, qi, total, score, selected, confirmed, doubtful, progress, suratCode, onSelect, onCheck, onDoubt, onNext, onExit }) {
  const mastPct = progress.total ? Math.round((progress.mastered / progress.total) * 100) : 0;
  const seenPct = progress.total ? Math.round((progress.seen / progress.total) * 100) : 0;
  const suratName = SURAT_LIST.find(s => s.kode === suratCode)?.namaLatin ?? suratCode;

  const topExtra = (
    <div style={S.masteryBadge}>🏆 {mastPct}% dikuasai</div>
  );

  return (
    <div style={S.screen}>
      <div style={S.tuntasHeader}>
        <div style={S.tuntasSurat}>{suratName}</div>
        <div style={S.tuntasStats}>
          <span>✅ {progress.mastered}/{progress.total} dikuasai</span>
          <span style={S.dot}>·</span>
          <span>👁 {progress.seen}/{progress.total} pernah dilihat</span>
          <span style={S.dot}>·</span>
          <span style={{ color: C.gold }}>💾 Progress tersimpan</span>
        </div>
        <div style={S.masterTrack}>
          <div style={{ ...S.masterFillSeen, width: seenPct + '%' }} />
          <div style={{ ...S.masterFillMastered, width: mastPct + '%' }} />
        </div>
        <div style={S.masterLegend}>
          <span><span style={{ ...S.legendDot, background: C.goldSoft, border: `1px solid ${C.gold}` }} />Pernah dilihat</span>
          <span><span style={{ ...S.legendDot, background: C.green }} />Dikuasai (streak ≥2)</span>
        </div>
      </div>
      <QuizScreenBase q={q} qi={qi} total={total} score={score} selected={selected} confirmed={confirmed}
        doubtful={doubtful} onSelect={onSelect} onCheck={onCheck} onDoubt={onDoubt} onNext={onNext}
        topExtra={topExtra} onExit={onExit} />
    </div>
  );
}

// ── Layar hasil tuntas ───────────────────────────────────────────────────────
export function TuntasResultScreen({ score, total, history, progress, suratCode, onNextSession, onHome, onReset }) {
  const pct = Math.round((score / total) * 100);
  const mastPct = progress.total ? Math.round((progress.mastered / progress.total) * 100) : 0;
  const seenPct = progress.total ? Math.round((progress.seen / progress.total) * 100) : 0;
  const suratName = SURAT_LIST.find(s => s.kode === suratCode)?.namaLatin ?? suratCode;
  const suratArab = SURAT_LIST.find(s => s.kode === suratCode)?.namaArab ?? '';
  const allMastered = progress.mastered >= progress.total && progress.total > 0;

  return (
    <div style={S.screen}>
      {allMastered && (
        <div style={S.certificate}>
          <div style={S.certArabic}>{suratArab}</div>
          <div style={S.certTitle}>🎓 Surat {suratName} Tuntas!</div>
          <div style={S.certSub}>Kamu telah menguasai semua {progress.total} kosakata surat ini.</div>
        </div>
      )}
      <div style={S.resultHero}>
        <div style={S.resultAr}>{pct >= 80 ? 'أَحْسَنْتَ' : pct >= 50 ? 'جَيِّد' : 'حَاوِلْ مَرَّةً أُخْرَى'}</div>
        <div style={S.resultBig}>{score}<span style={S.resultSub}>/{total}</span></div>
        <div style={S.resultPct}>Sesi ini: {pct}% benar</div>
      </div>
      <div style={S.tuntasHeader}>
        <div style={S.tuntasStats}>
          <strong>Progress {suratName}:</strong>
          <span>{progress.mastered}/{progress.total} dikuasai ({mastPct}%)</span>
        </div>
        <div style={S.masterTrack}>
          <div style={{ ...S.masterFillSeen, width: seenPct + '%' }} />
          <div style={{ ...S.masterFillMastered, width: mastPct + '%' }} />
        </div>
        <div style={S.masterLegend}>
          <span><span style={{ ...S.legendDot, background: C.goldSoft, border: `1px solid ${C.gold}` }} />Pernah dilihat ({seenPct}%)</span>
          <span><span style={{ ...S.legendDot, background: C.green }} />Dikuasai ({mastPct}%)</span>
        </div>
      </div>
      <ReviewList history={history} />
      <div style={S.duo}>
        <button style={S.secondaryBtn} onClick={onHome}>Menu Utama</button>
        <button style={S.primaryBtn} onClick={onNextSession}>
          {allMastered ? '🔄 Ulang Surat' : 'Sesi Berikutnya →'}
        </button>
      </div>
      <button style={{ ...S.ghostBtn, width: '100%', marginTop: 10, fontSize: 12, color: C.red }} onClick={onReset}>
        🗑 Reset progress surat ini
      </button>
    </div>
  );
}

// ── Hook logika tuntas ───────────────────────────────────────────────────────
export function useTuntas() {
  const [tSurat, setTSurat] = useState(null);
  const [tQuestions, setTQuestions] = useState([]);
  const [tQi, setTQi] = useState(0);
  const [tScore, setTScore] = useState(0);
  const [tSelected, setTSelected] = useState(null);
  const [tConfirmed, setTConfirmed] = useState(false);
  const [tDoubtful, setTDoubtful] = useState(false);
  const [tHistory, setTHistory] = useState([]);
  const [tProgress, setTProgress] = useState({ mastered: 0, seen: 0, total: 0 });
  const [tMasteryMap, setTMasteryMap] = useState({});
  const [tLoading, setTLoading] = useState(false);

  function startTuntas(suratCode, setScreen) {
    setTLoading(true);
    const suratKosakata = KOSAKATA.filter(k => k.noSurat === suratCode);
    const total = suratKosakata.length;

    // Load mastery (sync via localStorage)
    const masteryMap = {};
    for (const item of suratKosakata) {
      masteryMap[item.id] = getMastery(suratCode, item.id);
    }
    setTMasteryMap(masteryMap);

    const mastered = Object.values(masteryMap).filter(m => m.streak >= 2).length;
    const seen = Object.values(masteryMap).filter(m => m.correct + m.wrong > 0).length;
    const prog = { mastered, seen, total, completions: getSuratProgress(suratCode)?.completions || 0 };
    setTProgress(prog);
    saveSuratProgress(suratCode, prog);

    // Prioritas kata
    const unseen    = shuffle(suratKosakata.filter(k => masteryMap[k.id].lastSeen === 0));
    const wrong     = shuffle(suratKosakata.filter(k => masteryMap[k.id].lastSeen > 0 && masteryMap[k.id].wrong > masteryMap[k.id].correct));
    const unmastered= shuffle(suratKosakata.filter(k => masteryMap[k.id].lastSeen > 0 && masteryMap[k.id].streak < 2 && masteryMap[k.id].wrong <= masteryMap[k.id].correct));
    const mastered_items = shuffle(suratKosakata.filter(k => masteryMap[k.id].streak >= 2));

    const seen_ids = new Set();
    const sessionPool = [...unseen, ...wrong, ...unmastered, ...mastered_items]
      .filter(k => { if (seen_ids.has(k.id)) return false; seen_ids.add(k.id); return true; })
      .slice(0, 20);

    const qs = sessionPool.map(item => {
      const m = masteryMap[item.id];
      let types = ['ar2id'];
      if (m.correct >= 1) types = ['ar2id', 'id2ar'];
      if (m.correct >= 2) types = ['ar2id', 'id2ar', 'akar', 'bentuk'];
      return buildQuestion(rnd(types), item, KOSAKATA);
    });

    setTSurat(suratCode);
    setTQuestions(qs);
    setTQi(0); setTScore(0);
    setTSelected(null); setTConfirmed(false); setTDoubtful(false); setTHistory([]);
    setTLoading(false);
    setScreen('tuntas');
  }

  function handleTSelect(opt) { if (!tConfirmed) setTSelected(opt); }
  function handleTDoubt() { if (!tConfirmed) setTDoubtful(d => !d); }

  function handleTCheck(setScreen) {
    if (!tSelected || tConfirmed) return;
    const correct = tSelected === tQuestions[tQi].answer;
    if (correct) setTScore(s => s + 1);
    setTConfirmed(true);

    const item = tQuestions[tQi].item;
    const m = getMastery(tSurat, item.id);
    const updated = {
      correct: m.correct + (correct ? 1 : 0),
      wrong: m.wrong + (correct ? 0 : 1),
      streak: correct ? m.streak + 1 : 0,
      lastSeen: Date.now(),
    };
    saveMastery(tSurat, item.id, updated);

    const newMap = { ...tMasteryMap, [item.id]: updated };
    setTMasteryMap(newMap);

    const suratKosakata = KOSAKATA.filter(k => k.noSurat === tSurat);
    const mastered = Object.values(newMap).filter(m => m.streak >= 2).length;
    const seen = Object.values(newMap).filter(m => m.correct + m.wrong > 0).length;
    const prevSp = getSuratProgress(tSurat) || {};
    const prog = { mastered, seen, total: suratKosakata.length, completions: prevSp.completions || 0 };
    setTProgress(prog);
    saveSuratProgress(tSurat, prog);

    setTHistory(h => [...h, { ...tQuestions[tQi], picked: tSelected, correct, wasDoubtful: tDoubtful }]);
  }

  function nextTQ(setScreen) {
    if (tQi + 1 >= tQuestions.length) {
      // Cek apakah semua kata dikuasai
      const suratKosakata = KOSAKATA.filter(k => k.noSurat === tSurat);
      const newMastered = Object.values(tMasteryMap).filter(m => m.streak >= 2).length;
      if (newMastered >= suratKosakata.length && suratKosakata.length > 0) {
        const prevSp = getSuratProgress(tSurat) || {};
        const prog = { ...tProgress, completions: (prevSp.completions || 0) + 1 };
        setTProgress(prog);
        saveSuratProgress(tSurat, prog);
      }
      setScreen('tuntasResult');
      return;
    }
    setTQi(i => i + 1);
    setTSelected(null); setTConfirmed(false); setTDoubtful(false);
  }

  function handleReset(setScreen) {
    if (!window.confirm('Yakin reset semua progress surat ini?')) return;
    const suratKosakata = KOSAKATA.filter(k => k.noSurat === tSurat);
    resetSuratProgress(tSurat, suratKosakata);
    setTProgress({ mastered: 0, seen: 0, total: suratKosakata.length, completions: 0 });
    setTMasteryMap({});
    alert('Progress berhasil direset.');
    setScreen('tuntasSelect');
  }

  return {
    tSurat, tQuestions, tQi, tScore, tSelected, tConfirmed, tDoubtful,
    tHistory, tProgress, tLoading,
    startTuntas, handleTSelect, handleTDoubt, handleTCheck, nextTQ, handleReset,
  };
}
