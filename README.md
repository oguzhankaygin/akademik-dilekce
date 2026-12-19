# Akademik Dilekçe Asistanı

Üniversitenizin yönetmelik veya yönergesinden akademik başvurunuza uygun maddeleri ve süre ifadelerini bulup Türkçe dilekçe taslağı hazırlayan statik araç. Mazeret sınavı, not itirazı, ders kaydı düzeltmesi, kayıt dondurma, başka üniversitede yaz okulu, muafiyet ve intibak, devamsızlık mazereti ve tek ders sınavını destekler.

[Tarayıcıda kullan](https://oguzhankaygin.github.io/akademik-dilekce/) — kurulum, hesap veya ücret gerekmez; veriler tarayıcınızdan çıkmaz.

## Kullanım

1. Başvuru türünü seçin ve üniversitenizin güncel yönetmelik metnini PDF, Word (.docx) veya .txt dosyasından açın ya da yapıştırın. Akışı denemek için kurgusal örneği yükleyebilirsiniz.
2. Önerilen maddeyi doğrulayın. İlgisiz öneriyi eleyebilir, diğer önerileri seçebilirsiniz. Başlangıç olayının tarihini ve tatil listesini girerek son günü hesaplayın. İsterseniz bir gün öncesinden alarm içeren takvim dosyasını indirin.
3. Muhatabı, yönetmelik atfını ve başvuru bilgilerini tamamlayın. Dilekçeye ekleyeceğiniz belgeleri işaretleyin. Önizlemeyi kopyalayabilir, düz metin olarak indirebilir veya A4 yazdırabilirsiniz.
4. İsterseniz Claude istemini önizleyin, serbest metinlerde kişisel bilgi kalmadığını kontrol edin ve kendi hesabınızla Claude’da açın. Uzun istemleri yeni sohbete kopyalayın. JSON yanıtını araca yapıştırarak alıntıların seçili kaynaklarda geçtiğini kontrol edebilirsiniz.

## Veri ve çevrimdışı kullanım

Dosya cihazınızda okunur ve hiçbir yere gönderilmez. En fazla 15 MB boyutundaki dosyalardan ilk 200.000 karakter aktarılır. PDF’lerde ilk 60 sayfa okunur. Taranmış görüntülerden metin çıkarılmaz. PDF okuyucu ilk kullanımda internet bağlantısı gerektirir ve ardından önbelleğe alınır.

PDF.js, Apache-2.0 lisansıyla dağıtılır. [Lisans metni](docs/lib/vendor/pdfjs-LICENSE).

Varsayılan olarak bilgiler sayfanın belleğinde tutulur. **Bu cihazda sakla** seçeneği yalnızca başvuru türünü, tarihleri, tatil listesini, hazır ek seçimlerini ve temayı localStorage’a yazar. Yönetmelik, kimlik alanları, dilekçe metni ve Claude yanıtı bellekte kalır. **Verilerimi sil** hem açık formu hem saklanan seçimleri temizler. Claude istemi kimlik ve iletişim alanları çıkarılarak yeniden oluşturulur. Kullanıcı tarafından açılan Claude bağlantısı harici hizmete gider.

GitHub Pages kaynağı olarak `docs/` dizinini seçin. Yerel deneme için `python3 -m http.server --directory docs` ile açabilirsiniz. Service worker HTTPS veya localhost üzerinde uygulama dosyalarını önbelleğe alır. İlk çevrimiçi açılıştan sonra temel akış çevrimdışı çalışır.

## Sınırlamalar

- Madde sıralaması Türkçe kök eşleşmelerine dayanır. Dilekçe dayanağını, güncel metni ve teslim yolunu üniversitenizden doğrulayın.
- Göreli hesap başlangıç olayının ertesi gününden başlar. 2026 ve 2027 için sabit tam gün resmî tatiller hazırdır. Dinî bayram listesi temsilîdir ve düzenlenebilir. Yarım gün, idari izin, mesai saati ve kurum içi tatil kuralları otomatik hesaplanmaz. Takvim günü sonucu tatile denk gelirse tarih aynı kalır ve uyarı gösterilir.
- Akademik takvime gönderme yapan maddelerde süreyi takvimden bulun. Ek listeleri başvuruya göre değişebilir. Araç hukuki danışmanlık sağlamaz.

## Testler

`npm test` ile Node.js testlerini, `find docs tests -name '*.js' -exec node --check {} \;` ile sözdizimi denetimini çalıştırın. Çalışma zamanı npm bağımlılığı yoktur.

## Kullanıcıdan istenenler

- Başvuru türü, güncel yönetmelik metni, ilgili madde ve başlangıç olayı tarihi
- Muhatap birim, öğrenci ve bölüm bilgisi, başvuruya özgü ders ya da sınav bilgileri
- Gerekçeyi destekleyen belgeler, başvuru tarihi ve kurumun teslim kanalı

## Gerekli bilgiler

- Dinî bayram tarihleri (2026–2027) temsilîdir; Diyanet takvimiyle doğrulanmalı. Araç bu günleri düzenlenebilir listede gösterir.
- Bir üniversitenin öğrenci işleri biriminin şablonları gözden geçirmesi: muhatap ve dilekçe dilinin birimden birime değişip değişmediği.
- Araç hukuki danışmanlık değildir; süre ve madde yorumunda son söz ilgili birimindir.
