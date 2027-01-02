# misak-1936

1936 yılında geçen, iPad için tur tabanlı strateji oyunu.

## Daha Fazlası Var (`cennet/resimli/`)

Tarayıcıda oynanan, dilekten dileğe dallanan bir tefekkür oyunu. Hikâye `hikaye.js`, görüntü `motor.js`, ses `ses.js`, küçük oyunlar `oyunlar.js`, akış `akis.js` içindedir.

## Ses Bahçesi (`ses-bahcesi/`)

Şarkı söyledikçe büyüyen bahçe. Ses iş parçacığı ve koro `koro-worklet.js`, söyleyiş ölçümü `analiz.js`, görüntü `gok.js`, `cicek.js`, `sahne.js`, ses yolu `ses.js`, MP3 kaydı `kaydet-isci.js` (`lame.js`: lamejs, LGPL-3.0), akış `uygulama.js` içindedir. Ses cihazdan çıkmaz.

## Deniz Parçası (`deniz/`)

Etrafında dönülebilen, üstünde güneş yüzen gerçek zamanlı 3B deniz. Dış kütüphane yoktur, bütün sahne `deniz.js` içindeki WebGL2 gölgelendiricileriyle çizilir. Su yüzeyi rüzgâr spektrumundan FFT ile hesaplanır (Tessendorf modeli). Ses `ses.js` içinde canlı üretilir: dalganın yüksekliği, güneşin salınımı ve bakış açısı sesi yönetir. `?t=12&a=0.8&e=0.6&z=1` belirli bir anı ve açıyı sabit kare olarak gösterir.

## Gökgözü (`gokgozu/`)

SİHA kamerasından bakılan, iPad için Türkçe görev oyunu: 25 görev, 5 bölge, sonsuz koruma ve günlük görev. Oyun mantığı `js/sim.js` ve `js/gorev.js`, görüntü `js/goruntu.js` (Three.js, MIT), arayüz `js/arayuz.js`, sayılar `veri/` içindedir. Ses ve modeller kodla üretilir. Botla deneme: `node gokgozu/test/oyna.js`. Veri toplamaz.
