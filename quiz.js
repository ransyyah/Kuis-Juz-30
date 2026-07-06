export const QUIZ_TYPES = [
  { id: 'ar2id',  label: 'Arab → Indonesia',  desc: 'Lihat kata Arab, pilih artinya' },
  { id: 'id2ar',  label: 'Indonesia → Arab',  desc: 'Lihat arti, pilih kata Arab' },
  { id: 'akar',   label: 'Tebak Akar Kata',   desc: 'Pilih akar / jadzr yang tepat' },
  { id: 'bentuk', label: 'Lengkapi Bentuk',   desc: "Mufrad–Jamak / Madhi–Mudhari'" },
];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
export const pick = (arr, n) => shuffle(arr).slice(0, n);

export function buildQuestion(type, item, pool) {
  if (type === 'ar2id') {
    const wrongs = pick(pool.filter(k => k.arti !== item.arti), 3).map(k => k.arti);
    if (wrongs.length < 3) return buildQuestion('ar2id', item, pool);
    return { type, item, display: item.harakat, isArabicDisplay: true, options: shuffle([item.arti, ...wrongs]), answer: item.arti, hint: 'Apa artinya?' };
  }
  if (type === 'id2ar') {
    const wrongs = pick(pool.filter(k => k.harakat !== item.harakat), 3).map(k => k.harakat);
    if (wrongs.length < 3) return buildQuestion('ar2id', item, pool);
    return { type, item, display: item.arti, isArabicDisplay: false, options: shuffle([item.harakat, ...wrongs]), answer: item.harakat, hint: 'Pilih kata Arab yang tepat', isArabicOptions: true };
  }
  if (type === 'akar') {
    const valid = pool.filter(k => k.akar && k.akar !== '—' && k.akar !== '-');
    if (valid.length < 4) return buildQuestion('ar2id', item, pool);
    const wrongs = pick(valid.filter(k => k.akar !== item.akar), 3).map(k => k.akar);
    if (wrongs.length < 3) return buildQuestion('ar2id', item, pool);
    return { type, item, display: item.harakat, isArabicDisplay: true, options: shuffle([item.akar, ...wrongs]), answer: item.akar, hint: 'Pilih akar kata (جذر)', isArabicOptions: true };
  }
  if (type === 'bentuk') {
    const valid = pool.filter(k => k.bentuk2 && k.bentuk2 !== '-' && k.bentuk2 !== '—');
    if (valid.length < 4) return buildQuestion('ar2id', item, pool);
    const wrongs = pick(valid.filter(k => k.bentuk2 !== item.bentuk2), 3).map(k => k.bentuk2);
    if (wrongs.length < 3) return buildQuestion('ar2id', item, pool);
    const label = item.kategori === 'Isim' ? 'Bentuk Jamak dari' : "Bentuk Mudhari' dari";
    return { type, item, display: item.bentuk1 || item.harakat, isArabicDisplay: true, options: shuffle([item.bentuk2, ...wrongs]), answer: item.bentuk2, hint: label, isArabicOptions: true };
  }
  return buildQuestion('ar2id', item, pool);
}
