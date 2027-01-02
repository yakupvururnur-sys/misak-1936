// Görev verileri (planın 13. bölümü)
export const GOREV=[
{
"kod": "1-1",
"ad": "İlk Bakış",
"tip": "Keşif + eğitim",
"kosul": "Gündüz, açık",
"en": {
"M": 3
},
"siv": 0,
"hedef": 90,
"lim": 300,
"isa": 50,
"brif": "Sınırın ötesinde üç kamyon park etmiş. Ne taşıdıklarını bilmiyoruz. Bak, yakınlaş, emin ol.",
"ozel": "Zaman baskısı yok. Mühimmat bitse bile yeniden dolana kadar beklemek yeterli.",
"telsiz": "Merkez: Gökgözü-1, görüntün geliyor. Acele yok, önce tanı.",
"ver": "Kıymık, gündüz kamerası",
"acilan": "Hangar ve yükseltmeler",
"taban": 150
},
{
"kod": "1-2",
"ad": "Kaçak Yol",
"tip": "Teşhis edip vurma",
"kosul": "Gündüz, açık",
"en": {
"P": 3,
"K": 3
},
"siv": 6,
"hedef": 100,
"lim": 300,
"isa": 60,
"brif": "Kaçakçılar köy yolunu kullanıyor. Aynı yolda çobanlar ve bir traktör de var.",
"ozel": "Teşhis edilmemiş hedefe ateş serbesttir ama sivil çıkarsa görev yanar. Oyunun ana kuralı burada öğretilir.",
"telsiz": "Merkez: Sürünün yanındaki çobandır. Pikaba bak, pikaba.",
"ver": "",
"acilan": "Günlük Görev modu",
"taban": 150
},
{
"kod": "1-3",
"ad": "Toz Bulutu",
"tip": "Konvoy durdurma",
"kosul": "Öğle, sıcak hava dalgası",
"en": {
"K": 5,
"M": 3
},
"siv": 4,
"hedef": 105,
"lim": 240,
"isa": 60,
"brif": "Sekiz araçlık konvoy sınıra ilerliyor. Haritanın kenarına ulaşan araç kaçmış sayılır.",
"ozel": "Üçten fazla araç kaçarsa görev başarısız. Karşıdan gelen iki sivil araç konvoyun yanından geçer.",
"telsiz": "Çınar-1: Toz bulutu görüyorum, sekiz araç. Yavaşlat onları.",
"ver": "",
"acilan": "Kıymık'ın İkili atış modu",
"taban": 150
},
{
"kod": "1-4",
"ad": "Karakol Nöbeti",
"tip": "Koruma (3 dalga)",
"kosul": "Gün batımı",
"en": {
"P": 7,
"K": 5
},
"siv": 0,
"hedef": 150,
"lim": 240,
"isa": 65,
"brif": "Ufukta hareket var. Karakolun yardıma ihtiyacı var, ekip yirmi dakika uzakta. O zamana kadar sen varsın.",
"ozel": "Karakola varan grup saniyede 2, pikap saniyede 4 zarar verir.",
"telsiz": "Karakol: Gökgözü, seni duymak güzel. Batı tarafı sende.",
"ver": "",
"acilan": "Özel güç: Hızlı İkmal; Sonsuz Koruma modu (Karakol haritası)",
"taban": 150
},
{
"kod": "1-5",
"ad": "Demir Kutu",
"tip": "Büyük operasyon",
"kosul": "Alacakaranlık",
"en": {
"C": 1,
"K": 4,
"Z": 1
},
"siv": 8,
"hedef": 125,
"lim": 360,
"isa": 65,
"brif": "Bölge sorumlusu zırhlı bir komuta aracında. Koruma pikapları çevresinde dönüyor.",
"ozel": "Komuta aracına köyde isabet etmek sivil kaybı riskidir; oyun köy sınırını kesik çizgiyle gösterir.",
"telsiz": "Merkez: Köyden çıkmasını bekle. Sabır da silahtır.",
"ver": "Gece görüşü",
"acilan": "2. bölge, Poyraz SİHA",
"taban": 150
},
{
"kod": "2-1",
"ad": "Soğuk Nefes",
"tip": "Termal eğitimi",
"kosul": "Gece, kar yağışı",
"en": {
"P": 6,
"K": 2
},
"siv": 0,
"hedef": 110,
"lim": 300,
"isa": 60,
"brif": "Dağda gece. Gözle hiçbir şey yok, ama birileri orada.",
"ozel": "İki pikaptan birinin motoru kapalıdır. Soğudukça termalde sönükleşir, 90 saniye sonra zor seçilir.",
"telsiz": "Merkez: Gözüne güvenme, ısıya güven.",
"ver": "Termal kamera (iki palet), Mızrak, 2. silah yuvası",
"acilan": "Rozet: Gece Kuşu",
"taban": 220
},
{
"kod": "2-2",
"ad": "Beyaz Örtü",
"tip": "Keşif + imha",
"kosul": "Tipi",
"en": {
"M": 4,
"P": 4,
"X": 2
},
"siv": 3,
"hedef": 120,
"lim": 360,
"isa": 65,
"brif": "Tipide üç noktayı işaretle, hangisinin depo olduğunu bul, sonra imha et.",
"ozel": "Yakındaki dağ evinde üç sivil var; bacası da sıcak. Lastik izi ayırt edicidir.",
"telsiz": "Merkez: Duman olan her yer düşman değil. İzlere bak.",
"ver": "",
"acilan": "Özel güç: Tam Tarama",
"taban": 220
},
{
"kod": "2-3",
"ad": "Tırmanış",
"tip": "Birlik koruma",
"kosul": "Gece, ay ışığı",
"en": {
"P": 9,
"K": 3
},
"siv": 0,
"hedef": 155,
"lim": 300,
"isa": 65,
"brif": "Çınar timi zirveye tırmanıyor. 600 metre boyunca gözleri sensin.",
"ozel": "Timin can çubuğu 100'dür. Timin 15 metre yakınına atış yapılamaz, düğme 'DOST YAKIN' yazar.",
"telsiz": "Çınar-1: Yolu sen görüyorsun, biz yürüyoruz.",
"ver": "",
"acilan": "Sonsuz Koruma: Dağ haritası",
"taban": 220
},
{
"kod": "2-4",
"ad": "Tünel Ağzı",
"tip": "Saklanan hedefler",
"kosul": "Gece, sis",
"en": {
"Z": 3,
"K": 4,
"P": 5
},
"siv": 0,
"hedef": 165,
"lim": 330,
"isa": 65,
"brif": "Dağın içinde tüneller var. Bir ağızdan girip diğerinden çıkıyorlar.",
"ozel": "Bir ağza üç isabet orayı 60 saniye kapatır ve kaçış yolunu daraltır.",
"telsiz": "Merkez: Nereye girdiği önemli değil. Nereden çıkacağını bul.",
"ver": "",
"acilan": "Mızrak'ın Koordinat modu",
"taban": 220
},
{
"kod": "2-5",
"ad": "Fırtınadan Önce",
"tip": "Büyük operasyon",
"kosul": "Şafak öncesi, tipi",
"en": {
"R": 1,
"Z": 3,
"P": 6,
"X": 2
},
"siv": 5,
"hedef": 175,
"lim": 300,
"isa": 70,
"brif": "Füze rampası şafakta ateşlenecek. Süre dolmadan bul ve durdur.",
"ozel": "Süre biterse görev yanar. Yakındaki mezrada beş sivil vardır.",
"telsiz": "Merkez: Süre işliyor Gökgözü. Üç rampa var, biri gerçek.",
"ver": "",
"acilan": "3. bölge, Tuğrul SİHA",
"taban": 220
},
{
"kod": "3-1",
"ad": "Serap",
"tip": "Teşhis edip vurma",
"kosul": "Öğle, serap",
"en": {
"T": 4,
"X": 4,
"K": 4
},
"siv": 0,
"hedef": 120,
"lim": 300,
"isa": 65,
"brif": "Çölde sekiz tank görünüyor. Yarısı hava dolu.",
"ozel": "Makete atış kombo sıfırlar ve mühimmat yakar. Gülle ilk kez burada verilir; yan yana iki gerçek tank tek Gülle'yle vurulabilir.",
"telsiz": "Merkez: Çöl yalan söyler. Gülle'yi boşa harcama.",
"ver": "Gülle, 3. silah yuvası",
"acilan": "Rozet: Seraba Kanmaz",
"taban": 300
},
{
"kod": "3-2",
"ad": "Uzun Konvoy",
"tip": "Konvoy durdurma",
"kosul": "Gündüz, tozlu",
"en": {
"Z": 4,
"M": 5,
"K": 4
},
"siv": 6,
"hedef": 165,
"lim": 300,
"isa": 65,
"brif": "On üç araçlık konvoy. Aralarında zırhlılar var, hepsi durmamalı.",
"ozel": "Dörtten fazla araç kaçarsa başarısız. Kavşakta altı kişilik sivil kervan vardır.",
"telsiz": "Merkez: İkiye ayrıldılar. Hangisi önemli, sen karar ver.",
"ver": "",
"acilan": "Gülle'nin Havada patlama modu",
"taban": 300
},
{
"kod": "3-3",
"ad": "Yardım Yolu",
"tip": "Konvoy koruma",
"kosul": "Kum fırtınası",
"en": {
"P": 8,
"K": 7,
"Z": 2
},
"siv": 0,
"hedef": 215,
"lim": 330,
"isa": 65,
"brif": "Yardım konvoyu on köye su ve ilaç götürüyor. Varması şart.",
"ozel": "En az dört kamyon varmalı. Yardım kamyonlarının brandası turkuazdır.",
"telsiz": "Konvoy: Arkamızdalar! Gökgözü, orada mısın?",
"ver": "",
"acilan": "Özel güç: Keskin Göz",
"taban": 300
},
{
"kod": "3-4",
"ad": "Radar Sessizliği",
"tip": "Hava savunmasını susturma",
"kosul": "Gece, açık",
"en": {
"H": 3,
"Z": 3,
"T": 2
},
"siv": 0,
"hedef": 140,
"lim": 330,
"isa": 70,
"brif": "Artık onların da gökyüzüne bakan gözleri var. Seni görüyorlar.",
"ozel": "Radar kapalıyken yaklaş ve vur. Üç isabet alırsan SİHA düşer, görev biter.",
"telsiz": "Merkez: Üstünde kilit var! Kaçın!",
"ver": "Karşı tedbir (KAÇIN düğmesi)",
"acilan": "Koruma yükseltmesinin 4. ve 5. seviyeleri",
"taban": 300
},
{
"kod": "3-5",
"ad": "Kum Fırtınası",
"tip": "Büyük operasyon",
"kosul": "Fırtına, değişen görüş",
"en": {
"T": 7,
"C": 1,
"H": 2,
"K": 4
},
"siv": 4,
"hedef": 240,
"lim": 420,
"isa": 70,
"brif": "Yedi tank fırtınanın arkasına saklanıp şehre ilerliyor.",
"ozel": "Tanklardan üçü şehir sınırını geçerse başarısız.",
"telsiz": "Merkez: Fırtına bitince orada olacaklar. Sen ondan önce ol.",
"ver": "",
"acilan": "4. bölge, Denizhan SİHA, Sonsuz Koruma: Çöl haritası",
"taban": 300
},
{
"kod": "4-1",
"ad": "Sisli Sabah",
"tip": "Teşhis edip vurma",
"kosul": "Sabah, yoğun sis",
"en": {
"B": 7
},
"siv": 9,
"hedef": 100,
"lim": 300,
"isa": 65,
"brif": "Boğaz sisli. Dokuz balıkçı var, aralarında yedi bot onlardan değil.",
"ozel": "Termal burada en güvenilir mod. Sabırlı oyuncu iz deseninden ayırt eder.",
"telsiz": "Sahil: Balıkçılara dikkat, onlar bizim komşumuz.",
"ver": "Kılıçbalığı",
"acilan": "Rozet: Komşu Hakkı",
"taban": 380
},
{
"kod": "4-2",
"ad": "Hızlı Sular",
"tip": "Gemi koruma (4 dalga)",
"kosul": "Gündüz, dalgalı",
"en": {
"B": 13
},
"siv": 2,
"hedef": 170,
"lim": 270,
"isa": 65,
"brif": "Yük gemisi boğazdan geçecek. Mürettebat yirmi iki kişi.",
"ozel": "Geminin canı 150'dir. Gemiye varan bot 30 zarar verip yok olur.",
"telsiz": "Kaptan: İskelede üç bot! Yetiş evladım!",
"ver": "",
"acilan": "Sonsuz Koruma: Boğaz haritası",
"taban": 380
},
{
"kod": "4-3",
"ad": "Ada Kuşatması",
"tip": "Kıyı operasyonu",
"kosul": "Gece, yağmur",
"en": {
"P": 6,
"Z": 3,
"H": 2,
"B": 4
},
"siv": 0,
"hedef": 210,
"lim": 360,
"isa": 70,
"brif": "Ada bir ikmal üssü. Denizden çıkacak timin yolunu aç.",
"ozel": "Tim sahile 120. saniyede çıkar. O ana kadar iki mevzi kalmışsa tim zarar görür.",
"telsiz": "Denizci: Kıyıya iki dakika. Işıkları söndür.",
"ver": "",
"acilan": "Özel güç: Çelik Yağmur",
"taban": 380
},
{
"kod": "4-4",
"ad": "Rehine Gemisi",
"tip": "Kurtarmaya destek",
"kosul": "Gece, dolunay",
"en": {
"P": 8,
"B": 5
},
"siv": 12,
"hedef": 165,
"lim": 330,
"isa": 80,
"brif": "Gemide on iki rehine var. Vuracağın her yerin yanında bir insan duruyor.",
"ozel": "Bu görevde acele cezalandırılır. En yüksek isabet şartı (%80) buradadır.",
"telsiz": "Deniz timi: Sen temizle, biz çıkıyoruz. Acele etme.",
"ver": "",
"acilan": "Rozet: Cerrah",
"taban": 380
},
{
"kod": "4-5",
"ad": "Çelik Dev",
"tip": "Büyük operasyon",
"kosul": "Fırtınalı deniz",
"en": {
"G": 1,
"B": 10,
"H": 2
},
"siv": 3,
"hedef": 205,
"lim": 420,
"isa": 70,
"brif": "Korsan savaş gemisi boğazı kapattı. İki kıyıda da hava savunma var.",
"ozel": "Geminin radarı vurulunca füze uyarısı 5 yerine 8 saniye olur.",
"telsiz": "Merkez: Çelik dev karşında. Önce gözünü al.",
"ver": "",
"acilan": "5. bölge, Yıldırım SİHA",
"taban": 380
},
{
"kod": "5-1",
"ad": "Şehrin Işıkları",
"tip": "Takip + imha",
"kosul": "Gece, şehir ışıkları",
"en": {
"K": 6,
"Z": 2,
"S": 1
},
"siv": 30,
"hedef": 135,
"lim": 360,
"isa": 75,
"brif": "Şehirde tek bir araç arıyoruz. Otuz sivilin arasında.",
"ozel": "Binalar görüşü kapatır. Matkap burada sığınağı açmak için ilk kez verilir.",
"telsiz": "Merkez: Sadece izle. Bizi yuvaya götürecek.",
"ver": "Matkap, 4. silah yuvası",
"acilan": "Rozet: Gölge",
"taban": 480
},
{
"kod": "5-2",
"ad": "Kör Nokta",
"tip": "Hava savunmasını susturma",
"kosul": "Gece, yağmur",
"en": {
"H": 4,
"Z": 3,
"K": 3
},
"siv": 14,
"hedef": 160,
"lim": 330,
"isa": 75,
"brif": "Dört hava savunma aracı çatıların arasında gizli. Jet hızındasın ama görünmez değilsin.",
"ozel": "Hastane çevresi atış yasağı bölgesidir. Radarlar sırayla açılır, kapalı olanı vur.",
"telsiz": "Merkez: Dört göz var. Hepsi aynı anda bakamaz.",
"ver": "",
"acilan": "Arı Kovanı",
"taban": 480
},
{
"kod": "5-3",
"ad": "Çatı Hattı",
"tip": "Tahliye koruması (4 dalga)",
"kosul": "Gece, duman",
"en": {
"P": 10,
"K": 7,
"Z": 2
},
"siv": 20,
"hedef": 235,
"lim": 360,
"isa": 75,
"brif": "Yirmi sivil çatıda. Helikopter dört dakika sonra gelecek.",
"ozel": "Helikopter indikten sonra tahliye 20 saniye sürer, o sırada da koru.",
"telsiz": "Çatı: Işıkları görüyoruz. Siz misiniz?",
"ver": "",
"acilan": "Sonsuz Koruma: Şehir haritası",
"taban": 480
},
{
"kod": "5-4",
"ad": "Yerin Altı",
"tip": "Sığınak imhası",
"kosul": "Gece, elektrik kesik",
"en": {
"S": 3,
"T": 4,
"H": 2,
"K": 2
},
"siv": 10,
"hedef": 180,
"lim": 390,
"isa": 75,
"brif": "Elektrikler kesik. Yerin altında üç sığınak var, haritada yok.",
"ozel": "Matkap az ve yavaş dolar. Yanlış noktaya atmak 40 saniye kaybettirir.",
"telsiz": "Merkez: Toprağın nefesini dinle.",
"ver": "",
"acilan": "Rozet: Toprağın Nefesi",
"taban": 480
},
{
"kod": "5-5",
"ad": "Pusula",
"tip": "Final operasyonu (3 evre)",
"kosul": "Gece → şafak",
"en": {
"H": 3,
"S": 1,
"T": 5,
"K": 8,
"Z": 3,
"C": 1
},
"siv": 18,
"hedef": 310,
"lim": 540,
"isa": 75,
"brif": "Bütün yollar buraya çıktı. Pusula bu gece ya kaçacak ya duracak.",
"ozel": "Araç şehir dışındaki köprüye varmadan atış yasak. Köprüde 18 saniye durur, son atış o andır. Vurulmazsa bir kez geri döner.",
"telsiz": "Merkez: Gökgözü... bu, senin. Kararı sen ver.",
"ver": "",
"acilan": "Zor mod (Kampanya+), Albay yolu, jenerik",
"taban": 480
}
];
