# Manavgat Supabase erişimi

## Canlı geçiş

`20261214_admin_rls.sql` mevcut `reports` tablosu için RLS kurallarını yeniler. Daha önce kurulmamışsa `report_support` tablosunu ve `change_report_support` işlevini de kurar. Kurulum, bu projenin mevcut Supabase Auth, Realtime, anket ve `bildirimler` deposu yapılandırmasını kullanır.

1. Yetki verilecek mevcut Supabase Auth kullanıcısını doğrulayın. Yalnızca belediye personeli için, güvenilir bir yönetim kanalından `app_metadata.role` alanını `municipal_admin` yapın. Diğer uygulama meta verilerini koruyun. Rol değişikliğinden sonra personel yeniden giriş yapmalı.
2. Canlı Supabase projesinde `supabase/migrations/20261214_admin_rls.sql` dosyasını uygulayın. Migration, `public.reports` üzerindeki eski politikaları ve vatandaş rollerinin doğrudan güncelleme izinlerini değiştirir.
3. Uygulamayı yayımlayın. `/admin` her ortamda rol doğrulaması yapar. Tarayıcıya yalnızca Supabase URL’si ve yayımlanabilir istemci anahtarı verilir.

Anonim kullanıcılar herkese açık bildirim alanlarını okuyabilir ve başlangıç durumunda yeni kayıt açabilir. Destek güncellemeleri, aynı tarayıcı için aynı işlemi ikinci kez saymayan `change_report_support` işlevinden geçer. Anket oylaması ve mevcut Storage kuralları kendi yapılandırmalarıyla çalışır. Açıklama okumak, durum ve çözüm fotoğrafını güncellemek ve bildirim silmek için personel rolü gerekir.

Eski demo sayacı katkıları tarayıcı bazında kaydetmediğinden, o dönemde verilen destekler toplamda görünmeye devam eder. Yeni destekler tarayıcı bazında eklenip geri çekilebilir.

`demo_realtime.sql` önceki demo kurulumu içindir. Canlı geçiş için yukarıdaki migration kullanılır.

## Duyuru yönetimi ve bildirim sınırları

`20261215_cms_tracking_security.sql` dosyasını yönetici RLS migration’ından sonra uygulayın. İki örnek duyuru yalnızca tablo boşken eklenir. Personel bunları **Kesinti & Duyuru Yönetimi** ekranından yayından kaldırabilir veya silebilir.

Vatandaş ekranları duyuru akışının Realtime değişikliğini dinler ve aktif kayıtları tekrar okur. Yayından kaldırılan duyurunun içeriği bu değişiklik mesajına eklenmez. Bildirim kuralı, aynı başlık ve mahalle için iki dakika bekler ve ilçe genelinde bir dakikada en fazla 15 kayıt kabul eder. `bildirimler` kovasının yükleme sınırı 2 MiB’dir ve JPEG, PNG, WebP kabul edilir.
