# Manavgat bildirimleri

## Mevcut demo

`public.reports` üzerindeki Realtime yayını ve `public.upvote_report(uuid)` işlevi canlı projede etkinleştirildi. Karşılığı `demo_realtime.sql` içinde yer alır. Dinlenen sütunlar `id`, `status`, `upvotes` ve `resolved_image_url` alanlarıdır. Uygulama değişiklik bildirimi geldiğinde güncel kayıtları yeniden okur. Harita için koordinatlar herkese açık gönderilir.

Mevcut proje RLS kapalı, anonim erişimli bir demodur. Yönetim paneli kimlik doğrulaması istemeden çalışır. Bu durumda API üzerinden de bildirimler değiştirilebilir veya silinebilir. Gerçek vatandaş verisi toplamadan ve uygulamayı dış erişime açmadan önce aşağıdaki yetkilendirmeyi yapılandırın.

## Yönetici erişimi

1. Supabase Auth içinde yönetim için ayrılmış hesabın sunucu tarafından yönetilen `app_metadata.role` değerini `municipal_admin` olarak ayarlayın. Yetki kullanıcı tarafından düzenlenebilir profil verisine bağlı değildir.
2. Mevcut Manavgat şemasına `migrations/202612130001_report_access.sql` dosyasını bir kez uygulayın. Bu dosya, mevcut demo tablosunu ve `bildirimler` deposunu varsayar. Farklı bir projenin kullanılacağı durumda SQL içindeki fotoğraf adreslerini ve diğer RLS kurallarını inceleyin.
3. `.env` içinde `VITE_ADMIN_AUTH_REQUIRED=true` ayarlayarak uygulamayı yeniden derleyin. Bu seçenek yönetici giriş ekranını etkinleştirir. API yetkilerini SQL kuralları sınırlar. Tarayıcıda yalnızca `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` kullanılır.
4. `supabase/tests/reports.sql` dosyası yetkilendirilmiş düzen için ekleme, okuma, oy, durum, çözüm fotoğrafı ve silme testlerini içerir. Geçici satırlarla çalışır ve işlem sonunda geri alır.

RLS kuralları uygulandığında anonim vatandaş kart verilerini ve bildirimin harita noktasını okuyabilir, bildirim ekleyebilir ve her işlev çağrısında bir oy verebilir. Açıklama okuma, durum değiştirme, çözüm fotoğrafı bağlama ve silme işlemleri yönetici rolüne ayrılır. Herkese açık fotoğraflar `bildirimler` deposundadır. Kayıt silme yalnızca tablo satırını siler.

`demo_realtime.sql` yalnızca demo kurulumuna aittir. Yetkilendirme kurallarından sonra yeniden çalıştırmayın.
