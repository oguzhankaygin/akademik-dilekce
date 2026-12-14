const GUN = 86_400_000;
const sabitGunler = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29'];
export const sabitTatiller = [2026, 2027].flatMap(yil => sabitGunler.map(gun => `${yil}-${gun}`));
export const temsiliTatiller = [
  '2026-03-20', '2026-03-21', '2026-03-22',
  '2026-05-27', '2026-05-28', '2026-05-29', '2026-05-30',
  '2027-03-09', '2027-03-10', '2027-03-11',
  '2027-05-16', '2027-05-17', '2027-05-18', '2027-05-19',
];
const iso = zaman => new Date(zaman).toISOString().slice(0, 10);

export function gecerliTarih(tarih) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return false;
  const zaman = Date.parse(tarih);
  return Number.isFinite(zaman) && iso(zaman) === tarih;
}

export const bugun = (tarih = new Date()) => {
  const parcalar = [tarih.getFullYear(), tarih.getMonth() + 1, tarih.getDate()];
  return parcalar.map(sayi => String(sayi).padStart(2, '0')).join('-');
};

export const tarihYaz = tarih => gecerliTarih(tarih) ? tarih.split('-').reverse().join('.') : '';
export const kalanGun = (tarih, simdi = bugun()) => (Date.parse(tarih) - Date.parse(simdi)) / GUN;

export function sonTarih(baslangic, sayi, birim, tatiller = []) {
  if (!gecerliTarih(baslangic) || !Number.isInteger(sayi) || sayi < 1 || sayi > 9999 ||
      !['iş günü', 'gün', 'hafta'].includes(birim)) return null;
  const bas = Date.parse(baslangic);
  const tatil = new Set([...sabitTatiller, ...tatiller]);
  const calismaGunu = zaman => {
    const gun = new Date(zaman).getUTCDay();
    return gun !== 0 && gun !== 6 && !tatil.has(iso(zaman));
  };
  let bit = bas;
  if (birim === 'iş günü') {
    for (let kalan = sayi; kalan > 0;) {
      bit += GUN;
      if (calismaGunu(bit)) kalan--;
    }
  } else {
    bit += sayi * (birim === 'hafta' ? 7 : 1) * GUN;
  }
  return {
    tarih: iso(bit),
    uyari: birim !== 'iş günü' && !calismaGunu(bit)
      ? 'Son gün tatil veya hafta sonuna denk geliyor. Süre sonraki ilk iş gününe kayabilir, biriminize sorun.' : '',
  };
}

const icsKacir = metin => String(metin).replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, '\\$&');
const kodlayici = new TextEncoder();
function icsSatiri(satir) {
  let sonuc = '';
  let uzunluk = 0;
  for (const karakter of satir) {
    const bayt = kodlayici.encode(karakter).length;
    if (uzunluk + bayt > 75) {
      sonuc += '\r\n ';
      uzunluk = 1;
    }
    sonuc += karakter;
    uzunluk += bayt;
  }
  return sonuc;
}

export function ics({ tarih, baslik = 'Akademik başvuru son günü', aciklama = '', uid }) {
  if (!gecerliTarih(tarih)) return '';
  const bas = tarih.replaceAll('-', '');
  const olusturma = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Orkestra//Akademik Dilekce//TR',
    'BEGIN:VEVENT', `UID:${icsKacir(uid ?? (globalThis.crypto?.randomUUID?.() ?? olusturma) + '@akademik-dilekce')}`,
    `DTSTAMP:${olusturma}`, `DTSTART;VALUE=DATE:${bas}`, `SUMMARY:${icsKacir(baslik)}`,
    `DESCRIPTION:${icsKacir(aciklama)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY',
    'TRIGGER:-P1D', 'DESCRIPTION:Akademik başvuru için bir gün kaldı',
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(icsSatiri).join('\r\n');
}
