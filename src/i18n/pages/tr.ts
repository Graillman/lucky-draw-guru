import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Çark Çevir – Ücretsiz Çarkıfelek ile İsim Çekilişi',
  description: 'İsimleri yaz, çarkı çevir: rastgele kazanan saniyeler içinde belli olur. Üyeliksiz ücretsiz çarkıfelek, tarayıcının kriptografik rastgele sayı üreteciyle adil.',
  h1: 'Çark çevir',
  sub: 'İsimleri yaz ve çevir. Ücretsiz, üyelik yok',
  stepsTitle: 'Çarkıfelek ile çekiliş nasıl yapılır',
  steps: [
    { t: 'İsimleri yaz', d: 'Her satıra bir isim ya da seçenek. Excel veya Google E-Tablolar’dan kopyaladığın listeyi de yapıştırabilirsin.' },
    { t: 'Çarkı çevir', d: 'Çarkın ortasına ya da düğmeye tıkla. Çark döner, yavaşlar ve bir isimde durur.' },
    { t: 'Sonucu açıkla', d: 'Kazanan büyük harflerle görünür. “Kazananı çıkar ve çevir” onu bir sonraki çekilişten önce çıkarır; kimse iki kez kazanamaz.' },
  ],
  fairTitle: 'Açıklayabileceğin adil bir çekiliş',
  fairLede: 'Bir ödül ya da sıra sonuca bağlıysa “bana güven” yetmez. Çarkı çevirdiğinde arka planda olan şu.',
  fair: [
    { t: 'Kriptografik rastgelelik', d: 'Kazananı tarayıcının kriptografik üreteci (crypto.getRandomValues) seçer. Çevirmeden önce sonuç yoktur ve her ismin şansı eşittir.' },
    { t: 'Liste sende kalır', d: 'Liste tarayıcında saklanır. Sunucumuza yalnızca çarkı paylaşır ya da yayınlarsan gider: “Paylaş”, bağlantıyı alanlar aynı çarkı açabilsin diye kısa bir bağlantıyla bir kopya saklar; “Yayınla” ise çarkı galeriye gönderir. Paylaşım penceresinde hiçbir şey kaydetmeyen bir bağlantı da var.' },
    { t: 'Doğrulanabilir sonuç', d: 'Ödüllü çekilişler için “Resmi çekiliş” sayfası var: çevirmeden önce parmak izini gösterir ve herkesin doğrulayabileceği bir sertifika verir.' },
  ],
  toolsTitle: 'Diğer araçlar',
  tools: [
    { href: '/rastgele-takim-olusturma', t: 'Rastgele takım oluşturma', d: 'İsimleri yapıştır, grubu kurayla eşit takımlara ayır.' },
    { href: '/rastgele-siralama', t: 'Rastgele sıralama', d: 'Sunum ya da oyun sırası: karıştırılmış, numaralı bir liste.' },
    { href: '/rastgele-sayi-uretici', t: 'Rastgele sayı üretici', d: 'Seçtiğin aralıktan bir ya da birkaç sayı, tekrarlı ya da tekrarsız.' },
    { href: '/sans-carki', t: 'Şans çarkı', d: 'Türkçe isim çarkı: listeni yapıştır, bir kişi seç.' },
    { href: '/yilbasi-cekilisi', t: 'Yılbaşı çekilişi', d: 'Kim kime hediye alacak: herkese özel bir bağlantı, e-posta ve üyelik yok.' },
    { href: '/dogruluk-mu-cesaret-mi', t: 'Doğruluk mu cesaret mi', d: 'Çark sırayı belirler: çocuklardan partilere 480 soru ve cesaret görevi.' },
    { href: '/wheel-spinner-for-presentations', t: 'Sertifikalı resmi çekiliş', d: 'Kazananlar ve yedekler sırayla, doğrulanabilir sertifika ve hikâye görseli (İngilizce).' },
    { href: '/instagram-giveaway-picker', t: 'Instagram çekilişi', d: 'Gönderideki tüm yorumlar tek tıkla, tekrarlar olmadan (İngilizce).' },
  ],
  faqTitle: 'Sık sorulan sorular',
  faq: [
    { q: 'Çark çevirerek çekiliş nasıl yapılır?', a: 'Listeye her satıra bir isim yaz ve çarkın ortasına tıkla. Çark rastgele seçilen bir isimde durur. Ücretsizdir ve üyelik gerekmez.' },
    { q: 'Çekiliş gerçekten rastgele mi?', a: 'Evet. Kazananı tahmin edilebilir bir formül değil, tarayıcının kriptografik üreteci seçer. Her ismin şansı aynıdır.' },
    { q: 'Birden fazla kazanan seçilebilir mi?', a: 'Evet. Her çevirişten sonra “Kazananı çıkar ve çevir” ismi listeden çıkarıp yeniden çevirir: kimse iki kez kazanamaz.' },
    { q: 'Yazdığım isimler bir yere gönderiliyor mu?', a: 'Yalnızca çarkı paylaşır ya da yayınlarsan. Bunun dışında liste tarayıcında kalır. “Paylaş”, bağlantıyı gönderdiğin kişiler aynı çarkı açabilsin diye kısa bir bağlantıyla bir kopya saklar; “Yayınla” ise çarkı herkese açık galeriye gönderir. Paylaşım penceresindeki hiçbir şey kaydetmeyen bağlantı, isimleri # işaretinden sonra taşır ve bu kısım sunucuya gönderilmez.' },
    { q: 'Instagram çekilişinde kullanabilir miyim?', a: 'Evet. Katılım koşullarını ve çekiliş yöntemini önceden duyur, çevirirken ekranı kaydet. Sertifika istersen “Resmi çekiliş” sayfasını kullan.' },
  ],
};
export default page;
