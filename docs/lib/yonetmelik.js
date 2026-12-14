import { turBul } from './turler.js';

const harf = /\p{L}/u;
const baslikDeseni = /^(?:MADDE|Madde|madde)\s+(\d{1,6})(?:\s*\/\s*([A-Za-z]))?\s*[–—:-]\s*/u;
const kirp = metin => metin.trim();

export function maddeleriAyir(metin) {
  const satirlar = metin.split(/\r\n?|\n/).map(kirp);
  const maddeler = [];
  let icerik = [];
  for (const satir of satirlar) {
    const baslik = baslikDeseni.exec(satir);
    if (!baslik) {
      icerik.push(satir);
      continue;
    }
    while (icerik.at(-1) === '') icerik.pop();
    const aday = icerik.at(-1) ?? '';
    const kisaBaslik = aday.length <= 90 && harf.test(aday) &&
      !/[.!?;:]$/.test(aday) && !/^(?:\(\d+\)|[\p{L}\d][)])/u.test(aday);
    const baslikMetni = kisaBaslik ? icerik.pop() : '';
    if (maddeler.length) maddeler.at(-1).metin = icerik.join('\n').trim();
    maddeler.push({ no: baslik[2] ? `${baslik[1]}/${baslik[2]}` : baslik[1], baslik: baslikMetni });
    icerik = [satir];
  }
  if (maddeler.length) {
    maddeler.at(-1).metin = icerik.join('\n').trim();
    return maddeler;
  }
  return satirlar.join('\n').split(/\n{2,}/).filter(satir => harf.test(satir))
    .map((paragraf, i) => ({ no: null, baslik: '', metin: paragraf, paragraf: i + 1 }));
}

const katla = metin => metin.toLocaleLowerCase('tr').replace(/[‐‑–—-]/g, ' ').replace(/\s+/g, ' ');
const kokDeseni = kok => new RegExp(`(?:^|[^\\p{L}])${kok}${['devam', 'itiraz', 'muaf'].includes(kok)
  ? '(?:ı|i|a|e|ın|ın[ıa]|ları|lar|ıma|ına)?(?![\\p{L}])' : ''}`, 'u');

function cumleler(metin) {
  return metin.split(/(?:[!?;](?=\s)|\.(?=[ \t]+[\p{Lu}(])|\n)/u)
    .map(satir => satir.trim().replace(/^(?:MADDE|Madde|madde)\s+\d+(?:\/[A-Za-z])?\s*[–—:-]\s*/, '')
      .replace(/^(?:\(\d+\)|[a-zçğıöşü]\))\s*/u, ''))
    .filter(satir => harf.test(satir));
}

function puanla(metin, desenler) {
  const normal = katla(metin);
  return desenler.reduce((puan, desen, i) => puan + (desen.test(normal) ? desenler.length - i : 0), 0);
}

export function ilgiliMaddeler(maddeler, turId, haric = []) {
  const desenler = (turBul(turId)?.kokler ?? []).map(kokDeseni);
  const elenen = new Set(haric);
  return maddeler.map((madde, index) => {
    if (elenen.has(index)) return null;
    const puan = 3 * puanla(madde.baslik, desenler) + puanla(madde.metin, desenler);
    return puan ? { ...madde, index, puan } : null;
  }).filter(Boolean).sort((a, b) => b.puan - a.puan).slice(0, 3).map(madde => {
    // Öğrenciye en yararlı cümle süreyi veya başvuru yolunu söyleyendir; "… yapılmaz" gibi istisnalar geride kalır.
    const cumlePuani = satir => puanla(satir, desenler) + (sureVar(satir) ? 4 : 0) +
      (/başvur|dilekçe|itiraz ed|talep/u.test(katla(satir)) ? 2 : 0) - (/(?:yapılmaz|verilmez|kabul edilmez)(?!\p{L})/u.test(satir) ? 2 : 0);
    const cumle = cumleler(madde.metin).filter(satir => puanla(satir, desenler) || sureVar(satir))
      .map(satir => [cumlePuani(satir), satir])
      .reduce((en, aday) => !en || aday[0] > en[0] || aday[0] === en[0] && aday[1].length < en[1].length ? aday : en, null)?.[1] ?? '';
    return { ...madde, alinti: cumle || madde.baslik };
  });
}

const sayilar = new Map('bir iki üç dört beş altı yedi sekiz dokuz on'.split(' ').map((s, i) => [s, i + 1]));
const tekler = [...sayilar.keys()].slice(0, 9).join('|');
const zaman = new RegExp(`(^|[^\\p{L}\\d])(\\d{1,4}|(?:on|yirmi)(?:[ \\t]+(?:${tekler}))?|otuz|${tekler})[ \\t]+(iş[ \\t]+günü|hafta|gün)(?![\\p{L}])(?:[ \\t]+içinde)?`, 'gu');
const olay = /(?:ilan(?:ından|ını)|tamamlanma(?:sından|sını)|duyuru(?:sundan|sunu)|tebliğ(?:inden|ini)|sona erme(?:sinden|sini)|(?:mazeretin[ \t]+)?bitim(?:inden|ini)|(?:sağlık[ \t]+)?rapor(?:un)?[ \t]+bitim(?:inden|ini)|açıklanma(?:sından|sını)|başlangıcından|(?<!\p{L})(?:\p{L}{1,30}[ \t]+)?\p{L}{1,30}(?:dığı|diği|duğu|düğü|tığı|tiği|tuğu|tüğü)[ \t]+(?:tarihten|günden|tarihi))[ \t]+(?:itibaren|izleyen)/gu;
const acikTarih = String.raw`(\d{4}-\d{2}-\d{2}|\d{1,2}[./]\d{1,2}[./]\d{4}|\d{1,2}[ \t]+(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)[ \t]+\d{4})`;
const tariheKadar = String.raw`(?:['’]y?[ae])?[ \t]+(?:tarihine[ \t]+)?kadar\b`;
const tarihDeseni = new RegExp(String.raw`\ben geç[ \t]+${acikTarih}(?!\d)(?:${tariheKadar})?|(?<![\p{L}\d])${acikTarih}${tariheKadar}`, 'gu');
const aylar = 'ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık'.split(' ');

function isoTarih(metin) {
  if (metin.includes('-')) return metin;
  const [gun, ay, yil] = metin.split(/[./]|[ \t]+/);
  return `${yil}-${String(aylar.includes(ay) ? aylar.indexOf(ay) + 1 : ay).padStart(2, '0')}-${gun.padStart(2, '0')}`;
}

function sayiyaCevir(metin) {
  if (/^\d/.test(metin)) return Number(metin);
  const [ilk, ikinci] = metin.split(/[ \t]+/);
  return (sayilar.get(ilk) ?? (ilk === 'yirmi' ? 20 : 30)) + (sayilar.get(ikinci) ?? 0);
}

export function sureleriBul(metin) {
  const sonuc = [];
  for (const cumle of cumleler(metin)) {
    // Türkçe küçük harfe dönüşümünün alıntı konumlarını koruması için NFC kullanılır.
    const asil = cumle.normalize('NFC');
    const kucuk = asil.toLocaleLowerCase('tr');
    const olaylar = [...kucuk.matchAll(olay)];
    for (const es of kucuk.matchAll(tarihDeseni)) {
      sonuc.push({ sayi: null, birim: null, baslangicOlayi: '', kesinTarih: isoTarih(es[1] ?? es[2]), alinti: asil.slice(es.index, es.index + es[0].length) });
    }
    let olayIndex = 0;
    for (const es of kucuk.matchAll(zaman)) {
      const bas = es.index + es[1].length;
      const bit = es.index + es[0].length;
      while (olaylar[olayIndex + 1]?.index < bas) olayIndex++;
      const aday = olaylar[olayIndex];
      const once = aday && aday.index + aday[0].length <= bas && bas - aday.index - aday[0].length < 35 ? aday : null;
      const baslangicOlayi = once ? asil.slice(once.index, once.index + once[0].length) : '';
      // Dersin/raporun uzunluğu gibi ifadeler, başvuru bağlamı yoksa süre sayılmaz.
      if (!once && !es[0].endsWith('içinde') && es[0].trim() !== kucuk && !/başvur|müracaat|teslim|itiraz|dilekçe/.test(kucuk.slice(Math.max(0, bas - 120), bit + 120))) continue;
      const sayi = sayiyaCevir(es[2]);
      if (sayi > 0) sonuc.push({ sayi, birim: es[3].replace(/[ \t]+/g, ' '), baslangicOlayi, alinti: asil.slice(once?.index ?? bas, bit) });
    }
  }
  return sonuc;
}

function sureVar(metin) {
  zaman.lastIndex = 0;
  const var_ = zaman.test(metin);
  zaman.lastIndex = 0;
  return var_;
}

export const sureBul = metin => sureleriBul(metin)[0] ?? null;
