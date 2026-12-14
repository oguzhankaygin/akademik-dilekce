export const ornekBaslik = 'Örnek Üniversitesi Önlisans ve Lisans Eğitim-Öğretim ve Sınav Yönetmeliği';
export const ornekYonetmelik = `${ornekBaslik}

Tanımlar
MADDE 4 – (1) Bu Yönetmelikte geçen;
a) Birim: Öğrencinin kayıtlı olduğu fakülteyi veya yüksekokulu,
b) İş günü: Cumartesi, pazar ve resmî tatiller dışındaki günleri ifade eder.

Ders kaydı ve ekle-bırak
MADDE 12 – (1) Öğrenci ders kaydını akademik takvimde belirtilen süre içinde tamamlar.
(2) Ders değişikliği, ekle-bırak haftasının sona ermesini izleyen üç iş günü içinde gerekçeli dilekçeyle istenebilir.

Devam zorunluluğu
MADDE 16 – (1) Öğrenci dersin ilan edilen devam koşullarını yerine getirir.
(2) Devamsızlık mazereti için rapor bitiminden itibaren beş gün içinde belgeyle birime başvurulur.

Mazeret sınavı
MADDE 23 – (1) Geçerli mazereti nedeniyle ara sınava giremeyen öğrenci, mazeretin bitiminden itibaren 5 gün içinde birime başvurur.
(2) Başvuruya aşağıdaki belgeler eklenir:
a) Sağlık raporu veya mazereti gösteren belge.
b) Kaçırılan sınavı gösteren program.

Sınav sonuçlarına itiraz
MADDE 24 – (1) Öğrenci, sınav sonucunun ilanından itibaren beş iş günü içinde maddi hata incelemesi için dilekçe verir.
(2) İtiraz dilekçesinde ders kodu ve sınav türü gösterilir.

Kayıt dondurma
MADDE 27 – (1) Kayıt dondurma başvurusu, akademik takvimde belirtilen süre içinde gerekçeli dilekçe ve dayanak belgelerle yapılır.
(2) Kayıt dondurma talebini birim yönetim kurulu değerlendirir.

Yaz okulu
MADDE 29 – (1) Başka yükseköğretim kurumundan yaz okulunda ders almak isteyen öğrenci en geç 15 Haziran 2027 tarihine kadar birimine başvurur.
(2) Dilekçeye ders içeriği ile kredi bilgileri eklenir.

Muafiyet ve intibak
MADDE 32 – (1) Öğrenci, daha önce alınan dersler için kesin kaydın tamamlanmasından itibaren on beş gün içinde muafiyet başvurusu yapabilir.
(2) İntibak incelemesi için transkript ve ders içerikleri birime sunulur.

Tek ders sınavı
MADDE 35 – (1) Mezuniyet için tek dersi kalan öğrenci, sonuçların ilanını izleyen bir hafta içinde tek ders sınavına başvurabilir.
(2) Birim başvuruyu transkript üzerinden değerlendirir.`;

export const ornekSenaryo = {
  tur: 'mazeret', birim: 'Örnek Üniversitesi Fen Fakültesi Dekanlığına',
  ogrenci: { ad: 'Deniz Örnek', no: '000000', bolum: 'Matematik', sinif: '2' },
  alanlar: { ders: 'MAT 201 Analiz II', sinav: '16.12.2026 ara sınavı', neden: 'belgeli sağlık mazeretim' },
  gerekce: 'Sağlık raporum sınav tarihini kapsamaktadır.',
  baslangic: '2026-12-17', tarih: '2026-12-18',
};
