import { turBul, turler } from './turler.js';
import { tarihYaz } from './tarih.js';

const yaz = (deger, etiket) => deger?.trim() || `[${etiket}]`;

export function dilekceOlustur({
  tur, birim, ogrenci = {}, alanlar = {}, gerekce, maddeAtfi, ekler = [], tarih, yer,
} = {}) {
  const secim = typeof tur === 'string' ? turBul(tur) : tur;
  const sablon = secim ?? turler[0];
  const alan = Object.fromEntries(sablon.alanlar.map(([id, etiket]) => [id, yaz(alanlar[id], etiket)]));
  const bolum = yaz(ogrenci.bolum, 'Bölüm');
  const numara = yaz(ogrenci.no, 'Öğrenci no');
  const sinif = ogrenci.sinif?.trim() ? `, ${ogrenci.sinif.trim()}. sınıf` : '';
  const atif = yaz(maddeAtfi, 'Yönetmelik adı ve madde numarası');
  const muhatap = birim?.trim() ? birim.trim().toLocaleUpperCase('tr') : '[Fakülte Dekanlığına / Bölüm Başkanlığına]';
  return {
    muhatap,
    tarih: `${yer?.trim() ? `${yer.trim()}, ` : ''}${yaz(tarihYaz(tarih), 'Tarih')}`,
    govde: [
      `${bolum} bölümünde ${numara} numaralı${sinif} öğrenciyim. ${sablon.olay(alan)}`,
      gerekce?.trim(),
      `${atif} uyarınca ${sablon.talep} hususunda gereğini bilgilerinize arz ederim.`,
    ].filter(Boolean),
    imza: [yaz(ogrenci.ad, 'Ad Soyad'), 'İmza'],
    iletisim: [
      `Adres: ${yaz(ogrenci.adres, 'Adres')}`,
      `Telefon: ${yaz(ogrenci.telefon, 'Telefon')}`,
      `E-posta: ${yaz(ogrenci.eposta, 'E-posta')}`,
      ...(ogrenci.tc?.trim() ? [`T.C. Kimlik No: ${ogrenci.tc.trim()}`] : []),
    ],
    ekler: ekler.map(ek => ek.trim()).filter(Boolean),
  };
}

export function dilekceMetni(dilekce) {
  const { tarih, muhatap, govde, imza, iletisim, ekler } = dilekce;
  return [tarih, muhatap, ...govde, imza.join('\n'), iletisim.join('\n'),
    ...(ekler.length ? [`EKLER:\n${ekler.map((ek, i) => `${i + 1}. ${ek}`).join('\n')}`] : []),
  ].join('\n\n') + '\n';
}

export function eksikAlanlar({ tur, birim, ogrenci = {}, alanlar = {}, tarih, maddeAtfi } = {}) {
  const secim = typeof tur === 'string' ? turBul(tur) : tur;
  return [
    [birim, 'Muhatap'], [ogrenci.ad, 'Ad Soyad'], [ogrenci.no, 'Öğrenci no'],
    [ogrenci.bolum, 'Bölüm'], [tarihYaz(tarih), 'Tarih'], [maddeAtfi, 'Yönetmelik atfı'],
    ...(secim?.alanlar ?? []).map(([id, etiket]) => [alanlar[id], etiket]),
  ].filter(([deger]) => !deger?.trim()).map(([, etiket]) => etiket);
}

const tonKurallari = [
  [/\bhaksızlık(?:tır|tı|a|la)?(?!\p{L})/iu, 'İtiraza konu işlemi ve varsa maddi hatayı somut olarak belirtin.'],
  [/\brezalet(?:tir)?(?!\p{L})/iu, 'İşlemin başvurunuzla ilgili somut sonucunu açıklayın.'],
  [/\bkasıtlı(?!\p{L})/iu, 'Niyet atfetmeden gözlemlediğiniz işlemi tarif edin.'],
  [/\bmağdur[ \t]+edildim(?!\p{L})/iu, 'İşlemin sizi nasıl etkilediğini somut olarak açıklayın.'],
  [/!{2,}/u, 'Ünlem dizisi yerine nokta kullanın.'],
  [/(?:^|[^\p{L}])(?:\p{Lu}{2,}[ \t]+){2}\p{Lu}{2,}(?!\p{L})/u, 'Vurguyu normal cümle düzeniyle yazın.'],
];

export function tonDenetle(metin) {
  const kucuk = metin.toLocaleLowerCase('tr');
  const uyarilar = tonKurallari.flatMap(([desen, oneri], i) => {
    const es = desen.exec(i === tonKurallari.length - 1 ? metin : kucuk);
    return es ? [{ ifade: metin.slice(es.index, es.index + Math.min(es[0].length, 80)).trim(), oneri }] : [];
  });
  if (metin.trim().split(/\s+/).length > 120) {
    uyarilar.push({ ifade: 'Gerekçe 120 kelimeyi aşıyor', oneri: 'Olayı, tarihleri ve talebinizle bağlantısını özetleyin.' });
  }
  return uyarilar;
}
