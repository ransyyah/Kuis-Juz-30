import { useState } from 'react';
import C from './data/colors';
import S from './data/styles';
import KOSAKATA from './data/kosakata';
import { shuffle, rnd, buildQuestion } from './data/quiz';
import HomeScreen from './components/HomeScreen';
import { KConfigScreen, QuizScreen, ResultScreen } from './components/KuisKosakata';
import { TuntasSelectScreen, TuntasScreen, TuntasResultScreen, useTuntas } from './components/TuntasSurat';
import { SConfigScreen, SusunScreen, SusunResultScreen, useSusunAyat } from './components/SusunAyat';

export default function App() {
  const [screen, setScreen] = useState('home');

  // ── Kuis Kosakata state ───────────────────────────────────────────────────
  const [kConfig, setKConfig] = useState({ suratCodes: [], types: ['ar2id'], jumlahSoal: 10 });
  const [questions, setQuestions] = useState([]);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [doubtful, setDoubtful] = useState(false);
  const [history, setHistory] = useState([]);

  // ── Tuntas Surat hook ─────────────────────────────────────────────────────
  const tuntas = useTuntas();

  // ── Susun Ayat hook ───────────────────────────────────────────────────────
  const susun = useSusunAyat();

  // ── Helpers ───────────────────────────────────────────────────────────────
  function confirmExit(target) {
    if (window.confirm('Yakin ingin keluar? Progress soal sesi ini tidak tersimpan.')) {
      setScreen(target);
    }
  }

  function buildPool(codes) {
    if (!codes.length) return KOSAKATA;
    return KOSAKATA.filter(k => codes.includes(k.noSurat));
  }

  // ── Kuis Kosakata handlers ────────────────────────────────────────────────
  function startKosakata() {
    const pool = buildPool(kConfig.suratCodes);
    if (pool.length < 8) {
      alert('Kosakata terlalu sedikit. Pilih lebih banyak surat.');
      return;
    }
    const n = Math.min(kConfig.jumlahSoal, pool.length);
    const uniqueItems = shuffle(pool).slice(0, n);
    const qs = uniqueItems.map(item => buildQuestion(rnd(kConfig.types), item, pool));
    setQuestions(qs); setQi(0); setScore(0);
    setSelected(null); setConfirmed(false); setDoubtful(false); setHistory([]);
    setScreen('quiz');
  }

  function handleSelect(opt) { if (!confirmed) setSelected(opt); }
  function handleDoubt() { if (!confirmed) setDoubtful(d => !d); }
  function handleCheck() {
    if (!selected || confirmed) return;
    const correct = selected === questions[qi].answer;
    if (correct) setScore(s => s + 1);
    setConfirmed(true);
    setHistory(h => [...h, { ...questions[qi], picked: selected, correct, wasDoubtful: doubtful }]);
  }
  function nextQ() {
    if (qi + 1 >= questions.length) { setScreen('result'); return; }
    setQi(i => i + 1);
    setSelected(null); setConfirmed(false); setDoubtful(false);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={S.app}>
      <div style={S.bgDecor} />
      <div style={S.wrap}>

        {screen === 'home' && (
          <HomeScreen
            onKosakata={() => setScreen('kConfig')}
            onSusun={() => setScreen('sConfig')}
            onTuntas={() => setScreen('tuntasSelect')}
          />
        )}

        {/* ── Kuis Kosakata ── */}
        {screen === 'kConfig' && (
          <KConfigScreen
            config={kConfig} setConfig={setKConfig}
            onBack={() => setScreen('home')}
            onStart={startKosakata}
          />
        )}
        {screen === 'quiz' && questions[qi] && (
          <QuizScreen
            q={questions[qi]} qi={qi} total={questions.length} score={score}
            selected={selected} confirmed={confirmed} doubtful={doubtful}
            onSelect={handleSelect} onCheck={handleCheck}
            onDoubt={handleDoubt} onNext={nextQ}
            onExit={() => confirmExit('kConfig')}
          />
        )}
        {screen === 'result' && (
          <ResultScreen
            score={score} total={questions.length} history={history}
            onRetry={() => setScreen('kConfig')}
            onHome={() => setScreen('home')}
          />
        )}

        {/* ── Tuntas Surat ── */}
        {screen === 'tuntasSelect' && (
          <TuntasSelectScreen
            onBack={() => setScreen('home')}
            onSelect={code => tuntas.startTuntas(code, setScreen)}
          />
        )}
        {screen === 'tuntas' && tuntas.tQuestions[tuntas.tQi] && (
          <TuntasScreen
            q={tuntas.tQuestions[tuntas.tQi]}
            qi={tuntas.tQi} total={tuntas.tQuestions.length}
            score={tuntas.tScore}
            selected={tuntas.tSelected} confirmed={tuntas.tConfirmed}
            doubtful={tuntas.tDoubtful} progress={tuntas.tProgress}
            suratCode={tuntas.tSurat}
            onSelect={tuntas.handleTSelect}
            onCheck={() => tuntas.handleTCheck(setScreen)}
            onDoubt={tuntas.handleTDoubt}
            onNext={() => tuntas.nextTQ(setScreen)}
            onExit={() => confirmExit('tuntasSelect')}
          />
        )}
        {screen === 'tuntasResult' && (
          <TuntasResultScreen
            score={tuntas.tScore} total={tuntas.tQuestions.length}
            history={tuntas.tHistory} progress={tuntas.tProgress}
            suratCode={tuntas.tSurat}
            onNextSession={() => tuntas.startTuntas(tuntas.tSurat, setScreen)}
            onHome={() => setScreen('home')}
            onReset={() => tuntas.handleReset(setScreen)}
          />
        )}

        {/* ── Susun Ayat ── */}
        {screen === 'sConfig' && (
          <SConfigScreen
            config={susun.sConfig} setConfig={susun.setSConfig}
            onBack={() => setScreen('home')}
            onStart={() => susun.startSusun(setScreen)}
          />
        )}
        {screen === 'susun' && susun.susunQ && (
          <SusunScreen
            q={susun.susunQ}
            placed={susun.placed} bank={susun.bank}
            checked={susun.susunChecked} correct={susun.susunCorrect}
            onPlace={susun.placeWord} onRemove={susun.removeWord}
            onCheck={susun.checkSusun}
            onNext={() => susun.nextSusun(setScreen)}
            round={susun.susunRound} total={susun.susunTotal}
            score={susun.susunScore}
            onExit={() => confirmExit('sConfig')}
          />
        )}
        {screen === 'susunResult' && (
          <SusunResultScreen
            score={susun.susunScore} total={susun.susunTotal}
            history={susun.susunHistory}
            onRetry={() => setScreen('sConfig')}
            onHome={() => setScreen('home')}
          />
        )}

      </div>
    </div>
  );
}
