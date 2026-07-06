import S from '../data/styles';
import C from '../data/colors';

export function BackBar({ onBack, title }) {
  return (
    <div style={S.backBar}>
      <button style={S.backBtn} onClick={onBack}>←</button>
      <span style={S.backTitle}>{title}</span>
    </div>
  );
}

export function Chip({ children }) {
  return <span style={S.chip}>{children}</span>;
}

export function QuizScreenBase({ q, qi, total, score, selected, confirmed, doubtful, onSelect, onCheck, onDoubt, onNext, topExtra, onExit }) {
  return (
    <div style={S.screen}>
      <div style={S.topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {onExit && <button style={S.exitBtn} onClick={onExit} title="Keluar">✕</button>}
          <span style={S.prog}>{qi + 1} / {total}</span>
        </div>
        {topExtra}
        <span style={S.scoreChip}>Skor {score}</span>
      </div>
      <div style={S.track}><div style={{ ...S.fill, width: (qi / total * 100) + '%' }} /></div>

      <div style={{ ...S.qCard, ...(doubtful && !confirmed ? S.qCardDoubt : {}) }}>
        {doubtful && !confirmed && <div style={S.doubtBanner}>🤔 Ditandai ragu-ragu</div>}
        <div style={S.qHint}>{q.hint}</div>
        <div style={q.isArabicDisplay ? S.qAr : S.qLat}>{q.display}</div>
        {q.item?.namaSurat && <div style={S.qMeta}>Surat {q.item.namaSurat}</div>}
      </div>

      <div style={S.optGrid}>
        {q.options.map((opt, i) => {
          let st = { ...S.opt, ...(q.isArabicOptions ? S.optAr : {}) };
          if (confirmed) {
            if (opt === q.answer) st = { ...st, ...S.optGreen };
            else if (opt === selected) st = { ...st, ...S.optRed };
            else st = { ...st, opacity: 0.38 };
          } else if (opt === selected) {
            st = { ...st, ...S.optSel };
          }
          return <button key={i} style={st} onClick={() => onSelect(opt)} disabled={confirmed}>{opt}</button>;
        })}
      </div>

      {!confirmed ? (
        <div style={S.actionRow}>
          <button style={{ ...S.ghostBtn, ...(doubtful ? S.ghostOn : {}) }} onClick={onDoubt}>
            {doubtful ? '🤔 Ditandai' : '🤔 Ragu-ragu'}
          </button>
          <button style={{ ...S.primaryBtn, flex: 1, opacity: selected ? 1 : 0.45, marginTop: 0 }} onClick={onCheck} disabled={!selected}>
            Cek Jawaban
          </button>
        </div>
      ) : (
        <div style={S.feedCol}>
          <div style={{ ...S.feedBadge, ...(selected === q.answer ? S.feedGreen : S.feedRed) }}>
            {selected === q.answer
              ? '✓ Benar!'
              : <span>✗ Jawaban: <span style={q.isArabicOptions ? { fontFamily: "'Amiri',serif", fontSize: 18 } : {}}>{q.answer}</span></span>
            }
          </div>
          <button style={S.primaryBtn} onClick={onNext}>
            {qi + 1 >= total ? 'Lihat Hasil' : 'Soal Berikutnya →'}
          </button>
        </div>
      )}
    </div>
  );
}

export function ReviewList({ history }) {
  return (
    <div style={S.reviewList}>
      {history.map((h, i) => (
        <div key={i} style={{ ...S.reviewRow, ...(h.wasDoubtful ? S.reviewDoubt : {}) }}>
          <span style={{ ...S.reviewDot, background: h.correct ? C.green : C.red }} />
          <span style={S.reviewAr}>{h.item?.harakat}</span>
          <span style={S.reviewSep}>→</span>
          <span style={S.reviewAns}>{h.answer}</span>
          {h.wasDoubtful && <span style={S.reviewTag}>ragu</span>}
        </div>
      ))}
    </div>
  );
}
