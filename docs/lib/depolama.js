import { turBul } from './turler.js';
import { gecerliTarih } from './tarih.js';

export const depolamaAnahtari = 'akademik-dilekce-v1';

export function saklanabilirVeri({ tur, baslangic, tarih, tatiller, ekler, tema } = {}) {
  // Serbest metinler ve öğrenci bilgileri her zaman yalnızca bellekte kalır.
  const katalog = turBul(tur);
  return {
    tur: katalog?.id ?? '',
    baslangic: gecerliTarih(baslangic) ? baslangic : '',
    tarih: gecerliTarih(tarih) ? tarih : '',
    tatiller: Array.isArray(tatiller) ? tatiller.filter(gecerliTarih) : null,
    ekler: Array.isArray(ekler) ? (katalog?.ekler ?? []).filter(ek => ekler.includes(ek)) : [],
    tema: ['acik', 'koyu', 'sistem'].includes(tema) ? tema : 'sistem',
  };
}
