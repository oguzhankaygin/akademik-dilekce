const ders = ['ders', 'Ders kodu ve adı'];
const donem = ['donem', 'Akademik dönem'];
const sinav = ['sinav', 'Sınav tarihi ve türü'];

export const turler = [
  {
    id: 'mazeret', ad: 'Mazeret sınavı', kokler: ['mazeret sınav', 'sağlık rapor', 'mazeret'],
    ekler: ['Sağlık raporu veya mazereti gösteren belge', 'Sınav programı'],
    alanlar: [ders, sinav, ['neden', 'Mazeret nedeni']],
    olay: a => `${a.neden} nedeniyle ${a.sinav} bilgileriyle belirtilen ${a.ders} sınavına giremedim.`,
    talep: 'mazeret sınavına alınmam',
  },
  {
    id: 'not-itirazi', ad: 'Not itirazı (maddi hata)', kokler: ['maddi hata', 'sınav sonuç', 'itiraz'],
    ekler: ['Sınav sonucu ilanı', 'Varsa sınav kâğıdı numarasını gösteren belge'],
    alanlar: [ders, sinav, ['hata', 'İncelenmesini istediğiniz maddi hata']],
    olay: a => `${a.ders} dersinin ${a.sinav} bilgileriyle belirtilen sınav sonucunda şu hususun incelenmesini istiyorum: ${a.hata}.`,
    talep: 'sınav sonucumun maddi hata yönünden incelenmesi',
  },
  {
    id: 'ekle-birak', ad: 'Ders kaydı / ekle-bırak', kokler: ['ekle bırak', 'ders kayd', 'ders kayıt', 'kayıt yenile', 'ders değişikli'],
    ekler: ['Ders kayıt ekranı', 'Varsa danışman onayı'],
    alanlar: [donem, ders, ['degisiklik', 'İstenen ders kayıt değişikliği']],
    olay: a => `${a.donem} döneminde ${a.ders} dersi için talep ettiğim kayıt değişikliği şudur: ${a.degisiklik}.`,
    talep: 'ders kaydımın talebim doğrultusunda düzeltilmesi',
  },
  {
    id: 'kayit-dondurma', ad: 'Kayıt dondurma', kokler: ['kayıt dondur', 'kaydın dondur', 'izinli sayıl', 'öğrenim süresinden sayılmaz'],
    ekler: ['Sağlık raporu veya mazereti gösteren belge'],
    alanlar: [donem, ['neden', 'Kayıt dondurma nedeni']],
    olay: a => `${a.neden} nedeniyle ${a.donem} döneminde öğrenimime ara vermek istiyorum.`,
    talep: 'belirttiğim dönem için kaydımın dondurulması',
  },
  {
    id: 'yaz-okulu', ad: 'Başka üniversitede yaz okulu', kokler: ['yaz okul', 'başka yükseköğretim kurum', 'başka üniversite'],
    ekler: ['Ders içerikleri ve kredi bilgileri', 'Varsa kabul yazısı', 'Transkript'],
    alanlar: [donem, ders, ['kurum', 'Ders alınacak üniversite']],
    olay: a => `${a.donem} döneminde ${a.kurum} bünyesinde yaz okulunda ${a.ders} dersini almak istiyorum.`,
    talep: 'belirttiğim dersi yaz okulunda almama izin verilmesi',
  },
  {
    id: 'muafiyet', ad: 'Ders muafiyeti / intibak', kokler: ['muafiyet', 'muaf', 'intibak', 'daha önce alınan'],
    ekler: ['Transkript', 'Ders içerikleri ve kredi bilgileri'],
    alanlar: [ders, ['kurum', 'Önceki kurum ve ders bilgileri']],
    olay: a => `${a.kurum} bilgileri kapsamında daha önce tamamladığım dersin ${a.ders} dersi için değerlendirilmesini istiyorum.`,
    talep: 'ders muafiyeti ve intibak talebimin değerlendirilmesi',
  },
  {
    id: 'devamsizlik', ad: 'Devamsızlık mazereti', kokler: ['devamsızlık', 'devamsızlığ', 'devam zorunlulu', 'devam'],
    ekler: ['Sağlık raporu veya mazereti gösteren belge', 'Varsa devam çizelgesi'],
    alanlar: [ders, ['aralik', 'Devamsızlık tarihleri'], ['neden', 'Mazeret nedeni']],
    olay: a => `${a.neden} nedeniyle ${a.aralik} tarihlerinde ${a.ders} dersine katılamadım.`,
    talep: 'devamsızlık mazeretimin değerlendirilmesi',
  },
  {
    id: 'tek-ders', ad: 'Tek ders sınavı', kokler: ['tek ders'],
    ekler: ['Transkript', 'Varsa mezuniyet durumunu gösteren belge'],
    alanlar: [ders, donem],
    olay: a => `${a.donem} dönemi itibarıyla mezuniyetim için tamamlamam gereken ders ${a.ders} dersidir.`,
    talep: 'tek ders sınavına alınmam',
  },
];

export const turBul = id => turler.find(tur => tur.id === id);
