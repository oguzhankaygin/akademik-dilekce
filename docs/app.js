import { yonetmelikDosyasiOku } from './lib/yonetmelik-dosya.js';
import { turler, turBul } from './lib/turler.js';
import { maddeleriAyir, ilgiliMaddeler, sureleriBul } from './lib/yonetmelik.js';
import { bugun, tarihYaz, kalanGun, sonTarih, temsiliTatiller, gecerliTarih, ics } from './lib/tarih.js';
import { dilekceOlustur, dilekceMetni, eksikAlanlar, tonDenetle } from './lib/dilekce.js';
import { dilekceIstemi, claudeYaniti, maddeEtiketi } from './lib/claude.js';
import { ornekSenaryo, ornekYonetmelik } from './lib/ornek.js';
import { saklanabilirVeri, depolamaAnahtari } from './lib/depolama.js';

const bul = id => document.getElementById(id);
const form = bul('form');
const ogrenciAlanlari = [
  ['ad', 'Ad Soyad'], ['no', 'Öğrenci no'], ['bolum', 'Bölüm'], ['sinif', 'Sınıf'],
  ['tc', 'T.C. kimlik no (isteğe bağlı)'], ['telefon', 'Telefon (isteğe bağlı)', 'tel'],
  ['eposta', 'E-posta (isteğe bağlı)', 'email'], ['adres', 'Adres (isteğe bağlı)'],
];

function oge(tur, metin, sinif) {
  const eleman = document.createElement(tur);
  if (metin) eleman.textContent = metin;
  if (sinif) eleman.className = sinif;
  return eleman;
}

function onayKutusu(etiket, tip, ad, deger, secili = false) {
  const kutu = oge('input');
  Object.assign(kutu, { type: tip, name: ad, value: deger, checked: secili });
  const sarmal = oge('label', '', 'onay');
  sarmal.append(kutu, document.createTextNode(etiket));
  return sarmal;
}

function yaziAlani([ad, etiket, tip = 'text']) {
  const sarmal = oge('label', etiket, 'alan');
  const alan = oge('input');
  Object.assign(alan, { name: ad, type: tip });
  sarmal.append(alan);
  return sarmal;
}

let kayit;
try {
  const ham = localStorage.getItem(depolamaAnahtari);
  if (ham) kayit = saklanabilirVeri(JSON.parse(ham) ?? {});
} catch {
  // Tarayıcı depolamaya erişimi engellese de araç bellekte çalışır.
}

let tur = turBul(kayit?.tur) ?? turler[0];
let kaynak = [];
let adaylar = [];
let seciliMadde;
let elenenler = [];
let sureler = [];
let sure;
let hesap;
let guncelForm;
let taslak;
let claudeKaynaklari = null;
let izinliEkler = kayit?.ekler ?? [];
let otomatikAtif = '';
let bildirimZamanlayici;
const turlereGore = new Map();

function duyur(metin) {
  clearTimeout(bildirimZamanlayici);
  bul('durum').textContent = metin;
  bildirimZamanlayici = setTimeout(() => { bul('durum').textContent = ''; }, 4500);
}

function tatilDegerleri() {
  const degerler = bul('tatiller').value.split(/\r?\n/).map(satir => satir.trim()).filter(Boolean);
  const gecerli = degerler.filter(gecerliTarih);
  const hatali = degerler.length - gecerli.length;
  bul('tatil-durum').textContent = hatali ? `${hatali} satır geçersiz olduğu için hesaba katılmadı.` : '';
  return gecerli;
}

function sakla() {
  try {
    if (!bul('sakla').checked) {
      localStorage.removeItem(depolamaAnahtari);
      return true;
    }
    localStorage.setItem(depolamaAnahtari, JSON.stringify(saklanabilirVeri({
      tur: tur.id, baslangic: bul('baslangic').value, tarih: form.elements.tarih.value,
      tatiller: tatilDegerleri(), ekler: izinliEkler, tema: bul('tema').value,
    })));
    return true;
  } catch {
    bul('sakla').checked = false;
    return false;
  }
}

function metinYenilendi() {
  const atif = form.elements.maddeAtfi;
  if (atif.value === otomatikAtif) atif.value = '';
  otomatikAtif = '';
  kaynak = [];
  adaylar = [];
  seciliMadde = undefined;
  elenenler = [];
  bul('maddeler').replaceChildren();
  bul('madde-secimi').hidden = true;
  bul('sure-alani').hidden = true;
  bul('madde-durum').textContent = bul('metin').value.trim() ? 'Madde aramak için “Maddeleri bul” düğmesine basın.' : '';
  sureler = [];
  sure = undefined;
  hesap = null;
  dilekceyiGoster();
}

function turAlanlariniGoster() {
  bul('tur-alanlari').replaceChildren(...tur.alanlar.map(yaziAlani));
  const onceki = turlereGore.get(tur.id);
  if (onceki) {
    for (const [ad, deger] of Object.entries(onceki.alanlar)) form.elements[ad].value = deger;
    izinliEkler = onceki.ekler;
  }
  bul('ekler').replaceChildren(...tur.ekler.map(ek => onayKutusu(ek, 'checkbox', 'ek', ek, izinliEkler.includes(ek))));
}

function maddeleriGoster(odakla = false) {
  const eski = seciliMadde;
  adaylar = ilgiliMaddeler(kaynak, tur.id, elenenler);
  seciliMadde = adaylar.find(madde => madde.index === eski?.index) ?? adaylar[0];
  bul('madde-secimi').hidden = !adaylar.length;
  bul('sure-alani').hidden = !bul('metin').value.trim();
  bul('madde-durum').textContent = adaylar.length
    ? `${adaylar.length} madde veya paragraf önerisi bulundu.`
    : 'Bu başvuru türüyle eşleşen madde kalmadı. Dayanağı elle yazabilirsiniz.';
  bul('maddeler').replaceChildren(...adaylar.map(madde => {
    const kart = oge('div', '', 'madde');
    const etiket = [maddeEtiketi(madde), madde.baslik].filter(Boolean).join(' · ');
    const tamam = oge('details');
    tamam.append(oge('summary', 'Metnin tamamı'), oge('pre', madde.metin));
    const ele = oge('button', 'Bu madde ilgili değil');
    ele.type = 'button';
    ele.setAttribute('aria-label', `${etiket}: Bu madde ilgili değil`);
    ele.addEventListener('click', () => {
      elenenler.push(madde.index);
      maddeleriGoster(true);
    });
    kart.append(onayKutusu(etiket, 'radio', 'dayanak', String(madde.index), madde.index === seciliMadde?.index));
    if (madde.alinti) kart.append(oge('blockquote', madde.alinti));
    kart.append(tamam, ele);
    return kart;
  }));
  maddeSecildi();
  if (odakla) (bul('maddeler').querySelector('input:checked') ?? bul('incele')).focus();
}

function incele() {
  const metin = bul('metin').value.trim();
  if (!metin) {
    metinYenilendi();
    bul('madde-durum').textContent = 'Önce yönetmelik metnini yapıştırın veya kurgusal örneği yükleyin.';
    bul('metin').focus();
    return;
  }
  seciliMadde = undefined;
  elenenler = [];
  kaynak = maddeleriAyir(metin);
  maddeleriGoster();
}

// Yapıştırılan metnin başındaki "… Yönetmeliği" / "… Yönergesi" satırı atıfta kullanılır.
function yonetmelikAdi(metin) {
  const satir = metin.split(/\r?\n/u).map(s => s.trim()).filter(Boolean).slice(0, 5)
    .find(s => s.length <= 200 && /(?:Yönetmeliği|Yönergesi|Esasları)$/u.test(s));
  return satir ?? '';
}

function maddeSecildi() {
  const atif = form.elements.maddeAtfi;
  if (!atif.value || atif.value === otomatikAtif) {
    otomatikAtif = seciliMadde?.no
      ? `${yonetmelikAdi(bul('metin').value) || '[Yönetmelik adı]'}nin ${seciliMadde.no}. maddesi`
      : '';
    if (otomatikAtif.startsWith('[')) otomatikAtif = `[Yönetmelik adı ve iyelik eki] ${seciliMadde.no}. maddesi`;
    atif.value = otomatikAtif;
  }
  sureler = seciliMadde ? sureleriBul(seciliMadde.metin) : [];
  bul('sure-secim-alani').hidden = sureler.length < 2;
  bul('sure-sec').replaceChildren(...sureler.map((bulunan, i) => {
    const secenek = oge('option', bulunan.alinti);
    secenek.value = String(i);
    return secenek;
  }));
  sureSecildi();
}

function sureSecildi() {
  sure = sureler[Number(bul('sure-sec').value)];
  bul('sure-durum').textContent = sure
    ? (sure.kesinTarih ? 'Metinde sabit bir son tarih bulundu.' : 'Olayın gerçekleştiği gün hesaba katılmaz.')
    : 'Yönetmelikte süre bulunamadı; akademik takvime bakın.';
  bul('sure-alinti').hidden = !sure;
  bul('sure-alinti').textContent = sure?.alinti ?? '';
  bul('hesap-alani').hidden = !sure;
  bul('baslangic-alani').hidden = !!sure?.kesinTarih;
  bul('tatil-alani').hidden = !!sure?.kesinTarih;
  sureHesapla();
  dilekceyiGoster();
}

function sureHesapla() {
  hesap = null;
  if (sure?.kesinTarih && gecerliTarih(sure.kesinTarih)) hesap = { tarih: sure.kesinTarih };
  else if (sure && !sure.kesinTarih) hesap = sonTarih(bul('baslangic').value, sure.sayi, sure.birim, tatilDegerleri());
  bul('takvim').disabled = !hesap;
  if (!hesap) {
    bul('sonuc').textContent = sure?.kesinTarih ? 'Metindeki tarih geçerli bir takvim günü olarak okunamadı.' : 'Son günü hesaplamak için başlangıç tarihini seçin.';
    return;
  }
  const kalan = kalanGun(hesap.tarih);
  const kalanMetni = kalan === 0 ? 'Bugün son gün.' : kalan > 0 ? `${kalan} gün kaldı.` : `${-kalan} gün önce sona erdi.`;
  const kapsam = !sure.kesinTarih && [bul('baslangic').value, hesap.tarih].some(tarih => !/^202[67]-/.test(tarih))
    ? ' Bu yıl için resmî tatilleri listeye ekleyin.' : '';
  bul('sonuc').textContent = `Son gün: ${tarihYaz(hesap.tarih)}. ${kalanMetni} ${hesap.uyari ?? ''}${kapsam}`.trim();
}

function formVerisi() {
  const alan = ad => form.elements[ad]?.value.trim() ?? '';
  const diger = alan('digerEkler').split(/\r?\n/).map(satir => satir.trim()).filter(Boolean);
  return {
    tur: tur.id, birim: alan('birim'), gerekce: alan('gerekce'), maddeAtfi: alan('maddeAtfi'),
    tarih: alan('tarih'), yer: alan('yer'),
    ogrenci: Object.fromEntries(ogrenciAlanlari.map(([ad]) => [ad, alan(ad)])),
    alanlar: Object.fromEntries(tur.alanlar.map(([ad]) => [ad, alan(ad)])),
    ekler: [...izinliEkler, ...diger],
  };
}

function istemiKapat() {
  bul('istem-alani').hidden = true;
  bul('istem-metin').value = '';
  bul('claude-ac').removeAttribute('href');
  bul('claude-sonuc').replaceChildren();
}

function dilekceyiGoster() {
  guncelForm = formVerisi();
  taslak = dilekceOlustur(guncelForm);
  const { tarih, muhatap, govde, imza, iletisim, ekler } = taslak;
  const parcalar = [
    oge('p', tarih, 'sag'), oge('p', muhatap, 'muhatap'),
    ...govde.map(satir => oge('p', satir)),
    oge('p', imza.join('\n'), 'sag imza'), oge('p', iletisim.join('\n'), 'iletisim'),
  ];
  if (ekler.length) {
    const liste = oge('ol');
    liste.append(...ekler.map(ek => oge('li', ek)));
    parcalar.push(oge('strong', 'EKLER:'), liste);
  }
  bul('kagit').replaceChildren(...parcalar);
  const eksik = eksikAlanlar({
    ...guncelForm, maddeAtfi: guncelForm.maddeAtfi.startsWith('[') ? '' : guncelForm.maddeAtfi,
  });
  bul('eksikler').textContent = eksik.length ? `Tamamlanacak alanlar: ${eksik.join(', ')}.` : 'Temel alanlar tamamlandı.';
  const ton = tonDenetle(guncelForm.gerekce);
  bul('ton').hidden = !ton.length;
  bul('ton').replaceChildren(...ton.map(({ ifade, oneri }) => oge('li', `“${ifade}” · ${oneri}`)));
  bul('metin-yedek').hidden = true;
  bul('kopya-metin').value = '';
  istemiKapat();
}

function indir(dosya, metin, tip) {
  const url = URL.createObjectURL(new Blob([metin], { type: tip }));
  const bag = oge('a');
  bag.href = url;
  bag.download = dosya;
  bag.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function kopyala(metin, yedek, kapsayici) {
  try {
    await navigator.clipboard.writeText(metin);
    duyur('Panoya kopyalandı.');
  } catch {
    kapsayici.hidden = false;
    yedek.value = metin;
    yedek.focus();
    yedek.select();
    duyur('Metin seçildi. Tarayıcınızın kopyalama komutunu kullanın.');
  }
}

const claudeAdres = 'https://claude.ai/new';

bul('istem').addEventListener('click', () => {
  claudeKaynaklari = seciliMadde ? [seciliMadde, ...adaylar.filter(madde => madde.index !== seciliMadde.index)] : [];
  const istem = dilekceIstemi({ tur, maddeler: claudeKaynaklari, sure, dilekce: guncelForm });
  const adres = `${claudeAdres}?${new URLSearchParams({ q: istem })}`;
  const uzun = adres.length > 7500;
  bul('istem-metin').value = istem;
  bul('claude-ac').href = uzun ? claudeAdres : adres;
  bul('istem-durum').textContent = uzun ? 'İstem uzun. İstemi kopyalayın ve Claude’da açılan sohbete yapıştırın.' : '';
  bul('istem-alani').hidden = false;
  bul('istem-metin').focus();
});
bul('claude-kopyala').addEventListener('click', () => kopyala(bul('istem-metin').value, bul('istem-metin'), bul('istem-alani')));

bul('yanit-incele').addEventListener('click', () => {
  const cikti = bul('claude-sonuc');
  const yanit = claudeYaniti(bul('yanit').value, claudeKaynaklari ?? adaylar);
  if (yanit.hata) {
    cikti.replaceChildren(oge('p', yanit.hata));
    return;
  }
  cikti.replaceChildren(oge('p', `Yanıt okundu. Atılan öğe sayısı: ${yanit.atilan}.`));
  for (const [baslik, satirlar] of [
    ['Tutarlılık', yanit.tutarlilik.map(item => `${item.madde} · ${item.yorum} “${item.alinti}” (${item.dogrulandi ? 'Alıntı metinde bulundu' : 'Alıntı doğrulanamadı'})`)],
    ['Eksik belge ve bilgiler', yanit.eksikler],
    ['Süre yorumu', yanit.sure.yorum ? [yanit.sure.yorum] : []],
    ['Dil önerileri', yanit.ton.map(item => `${item.ifade} · ${item.oneri}`)],
  ]) {
    if (!satirlar.length) continue;
    const liste = oge('ul');
    liste.append(...satirlar.map(satir => oge('li', satir)));
    cikti.append(oge('h3', baslik), liste);
  }
});

bul('turler').addEventListener('change', ({ target }) => {
  const yeni = turBul(target.value);
  if (!yeni) return;
  turlereGore.set(tur.id, { alanlar: formVerisi().alanlar, ekler: izinliEkler });
  tur = yeni;
  izinliEkler = [];
  turAlanlariniGoster();
  elenenler = [];
  seciliMadde = undefined;
  if (kaynak.length) maddeleriGoster();
  else dilekceyiGoster();
  sakla();
});
bul('maddeler').addEventListener('change', ({ target }) => {
  seciliMadde = adaylar.find(madde => madde.index === Number(target.value));
  maddeSecildi();
});
let okumaSirasi = 0;
const dosyaDurum = bul('dosya-durum');
form.addEventListener('reset', () => {
  okumaSirasi++;
  dosyaDurum.textContent = '';
});

bul('yonetmelik-dosya').addEventListener('change', async olay => {
  const dosya = olay.target.files?.[0];
  if (!dosya) return;
  olay.target.value = '';
  const sira = ++okumaSirasi;
  dosyaDurum.textContent = 'Yönetmelik okunuyor…';
  try {
    const { metin, atlananSayfa, kisaltildi } = await yonetmelikDosyasiOku(dosya);
    if (sira !== okumaSirasi) return;
    const alan = bul('metin');
    if (alan.value.trim() && !window.confirm('Mevcut yönetmelik metni dosyadaki metinle değiştirilsin mi?')) {
      dosyaDurum.textContent = 'Mevcut metin korundu.';
      return;
    }
    alan.value = metin;
    metinYenilendi();
    dosyaDurum.textContent = 'Yönetmelik aktarıldı. Önerileri görmek için “Maddeleri bul” düğmesine basın.'
      + (atlananSayfa ? ` Son ${atlananSayfa} sayfa atlandı.` : '')
      + (kisaltildi ? ' Metin 200.000 karaktere kısaltıldı.' : '');
  } catch (hata) {
    if (sira === okumaSirasi) dosyaDurum.textContent = hata.message;
  }
});

bul('metin').addEventListener('input', metinYenilendi);
bul('incele').addEventListener('click', incele);
bul('sure-sec').addEventListener('change', sureSecildi);
for (const id of ['baslangic', 'tatiller']) {
  bul(id).addEventListener('input', () => { sureHesapla(); sakla(); });
}
bul('takvim').addEventListener('click', () => {
  if (hesap) indir('akademik-basvuru.ics', ics({ tarih: hesap.tarih, baslik: `${tur.ad} başvurusu son günü` }), 'text/calendar;charset=utf-8');
});
form.addEventListener('submit', olay => olay.preventDefault());
form.addEventListener('input', ({ target }) => {
  if (target.name === 'ek') {
    izinliEkler = Array.from(bul('ekler').querySelectorAll('input:checked'), kutu => kutu.value);
  }
  dilekceyiGoster();
  if (target.name === 'ek' || target.name === 'tarih') sakla();
});
bul('kopyala').addEventListener('click', () => kopyala(dilekceMetni(taslak), bul('kopya-metin'), bul('metin-yedek')));
bul('indir').addEventListener('click', () => indir('akademik-dilekce.txt', dilekceMetni(taslak), 'text/plain;charset=utf-8'));
bul('yazdir').addEventListener('click', () => window.print());

function temayiUygula() {
  document.documentElement.dataset.tema = bul('tema').value;
}
bul('tema').addEventListener('change', () => { temayiUygula(); sakla(); });
bul('sakla').addEventListener('change', () => {
  const basarili = sakla();
  duyur(basarili ? (bul('sakla').checked ? 'Seçimler ve tarihler bu cihazda saklanacak.' : 'Cihazda saklanan seçimler silindi.') : 'Tarayıcı depolamasına erişilemedi.');
});

function formKur() {
  bul('turler').replaceChildren(...turler.map(kayitliTur => onayKutusu(kayitliTur.ad, 'radio', 'tur', kayitliTur.id, kayitliTur.id === tur.id)));
  bul('ogrenci').replaceChildren(...ogrenciAlanlari.map(yaziAlani));
  turAlanlariniGoster();
}

bul('ornek').addEventListener('click', () => {
  if ((bul('metin').value.trim() || guncelForm.ogrenci.ad || guncelForm.gerekce) &&
      !window.confirm('Kurgusal örnek mevcut yönetmelik ve dilekçe formunun yerine yüklensin mi?')) return;
  form.reset();
  turlereGore.clear();
  tur = turBul(ornekSenaryo.tur);
  izinliEkler = [tur.ekler[0]];
  formKur();
  for (const [ad, deger] of Object.entries({ ...ornekSenaryo.ogrenci, ...ornekSenaryo.alanlar })) form.elements[ad].value = deger;
  for (const ad of ['birim', 'gerekce', 'tarih']) form.elements[ad].value = ornekSenaryo[ad];
  bul('baslangic').value = ornekSenaryo.baslangic;
  bul('metin').value = ornekYonetmelik;
  bul('yanit').value = '';
  claudeKaynaklari = null;
  incele();
  sakla();
});

bul('sil').addEventListener('click', () => {
  bul('sakla').checked = false;
  const basarili = sakla();
  form.reset();
  turlereGore.clear();
  tur = turler[0];
  izinliEkler = [];
  formKur();
  bul('metin').value = '';
  bul('baslangic').value = '';
  bul('yanit').value = '';
  claudeKaynaklari = null;
  bul('tema').value = 'sistem';
  temayiUygula();
  bul('tatiller').value = temsiliTatiller.join('\n');
  form.elements.tarih.value = bugun();
  metinYenilendi();
  duyur(basarili ? 'Verileriniz silindi.' : 'Form temizlendi. Tarayıcı depolamasına erişilemedi.');
});

formKur();
bul('tema').value = kayit?.tema ?? 'sistem';
temayiUygula();
bul('sakla').checked = !!kayit;
bul('baslangic').value = kayit?.baslangic ?? '';
bul('tatiller').value = (kayit?.tatiller ?? temsiliTatiller).join('\n');
form.elements.tarih.value = kayit?.tarih || bugun();
dilekceyiGoster();

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    duyur('Çevrimdışı kullanım için önbellek kurulamadı.');
  });
}
