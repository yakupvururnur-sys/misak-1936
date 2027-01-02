// Silah, düşman, SİHA ve ilerleme sayıları. Denge ayarı buradan yapılır.
export const SILAH={
 kiymik:{ad:'Kıymık',tur:'Mini füze',dmg:130,pen:0,r1:5,r2:9,sar:4,dol:9,uc:2.5,sog:.8,mod:['Tekli','İkili'],ac:['Bir dokunuş, bir füze.','İki hedefe art arda iki füze.'],bilgi:'Hızlı ve hassas. Zırhlıya yarım işler, tanka işlemez.'},
 mizrak:{ad:'Mızrak',tur:'Güdümlü füze',dmg:220,pen:2,r1:7,r2:12,sar:2,dol:16,uc:3.5,sog:1.2,mod:['Lazer','Koordinat'],ac:['Hareketliyi izler. Hedef kadrajda kalmalı.','Sabit noktaya gider, kamera serbest kalır.'],bilgi:'Zırha karşı ana silah.'},
 gulle:{ad:'Gülle',tur:'Güdümlü bomba',dmg:300,pen:2,r1:16,r2:26,sar:1,dol:32,uc:5,sog:2,mod:['Temas','Havada'],ac:['Araçlara tam hasar.','Araca yarım hasar, piyadeye geniş alan.'],bilgi:'Geniş alan. Sivil yakınında kullanma.'},
 kilic:{ad:'Kılıçbalığı',tur:'Gemisavar füze',dmg:450,pen:3,r1:8,r2:12,sar:1,dol:22,uc:6,sog:2,mod:['İzleyen'],ac:['Kaçan botu kendisi izler.'],bilgi:'Yalnız denizde çalışır.'},
 matkap:{ad:'Matkap',tur:'Sığınak delici',dmg:600,pen:4,r1:6,r2:10,sar:1,dol:40,uc:5.5,sog:3,mod:['Derin'],ac:['Dar ve derin etki.'],bilgi:'Sığınakları tek vuruşta açar.'},
 kovan:{ad:'Arı Kovanı',tur:'Sürü mühimmat',dmg:90,pen:1,r1:4,r2:6,sar:1,dol:45,uc:4,sog:3,mod:['Altı hedef'],ac:['Görünen altı hedefe dağılır, sivile 12 m yakını seçmez.'],bilgi:'Kalabalığa karşı.'}
};
export const SIRA=['kiymik','mizrak','gulle','kilic','matkap','kovan'];
// hp, zırh, hız, tp, ısı, yarıçap
export const DUSMAN={
 P:{ad:'Piyade grubu',hp:30,z:0,v:3,tp:40,isi:.7,r:1,dps:2},
 K:{ad:'Silahlı pikap',hp:80,z:0,v:16,tp:50,isi:.85,r:2.4,dps:4},
 M:{ad:'İkmal kamyonu',hp:100,z:0,v:12,tp:40,isi:.8,r:3,dps:0},
 Z:{ad:'Zırhlı araç',hp:120,z:1,v:11,tp:90,isi:.85,r:3,dps:5},
 T:{ad:'Tank',hp:200,z:2,v:8,tp:150,isi:.9,r:3.4,dps:7},
 H:{ad:'Hava savunma',hp:140,z:1,v:9,tp:160,isi:.8,r:3.2,dps:3},
 B:{ad:'Hızlı bot',hp:90,z:0,v:18,tp:70,isi:.9,r:3,dps:0},
 C:{ad:'Komuta aracı',hp:360,z:1,v:11,tp:300,isi:.85,r:3.2,dps:0},
 R:{ad:'Füze rampası',hp:500,z:1,v:0,tp:350,isi:.65,r:4.5,dps:0},
 G:{ad:'Korsan savaş gemisi',hp:900,z:2,v:6,tp:600,isi:.7,r:10,dps:0},
 S:{ad:'Yeraltı sığınağı',hp:400,z:3,v:0,tp:250,isi:.6,r:4,dps:0},
 X:{ad:'Sahte hedef',hp:20,z:0,v:0,tp:0,isi:.2,r:3.2,dps:0},
 W:{ad:'Zayıf nokta',hp:200,z:2,v:0,tp:0,isi:.8,r:3,dps:0}
};
export const SIHA={
 kerkenez:{ad:'Kerkenez',sinif:'Hafif',zirh:100,yuva:1,zoom:4,flare:0,don:1.6,ozel:'Sessiz. Düşman 2 saniye geç fark eder.',bolge:1},
 poyraz:{ad:'Poyraz',sinif:'Orta',zirh:110,yuva:2,zoom:5,flare:0,don:1.7,ozel:'Soğukta daha net termal.',bolge:2},
 tugrul:{ad:'Tuğrul',sinif:'Ağır, çift motorlu',zirh:130,yuva:3,zoom:6,flare:2,don:1.6,ozel:'Mühimmat %10 hızlı dolar.',bolge:3},
 denizhan:{ad:'Denizhan',sinif:'Ağır, deniz tipi',zirh:140,yuva:3,zoom:6,flare:2,don:1.7,ozel:'Siste daha iyi görür.',bolge:4},
 yildirim:{ad:'Yıldırım',sinif:'Jet motorlu',zirh:150,yuva:4,zoom:7,flare:3,don:2.4,ozel:'Hızlı döner, görüş açısı çabuk değişir.',bolge:5}
};
export const SIHASIRA=['kerkenez','poyraz','tugrul','denizhan','yildirim'];
export const GUC={
 ikmal:{ad:'Hızlı İkmal',ac:'Seçili silahın şarjörü hemen dolar.',gorev:'1-4'},
 tarama:{ad:'Tam Tarama',ac:'8 saniye gizli düşmanlar çerçevelenir.',gorev:'2-2'},
 keskin:{ad:'Keskin Göz',ac:'6 saniye zaman yavaşlar.',gorev:'3-3'},
 yagmur:{ad:'Çelik Yağmur',ac:'25 metrelik alana 8 küçük vuruş.',gorev:'4-3'}
};
export const SISTEM={
 optik:{ad:'Optik',ac:'Her seviye: zoom +x0,5 ve teşhis %8 hızlı'},
 kilit:{ad:'Kilit',ac:'Her seviye: kilit %10 hızlı. 3. seviyede sis perdesi kilidi koparmaz'},
 ikmal:{ad:'İkmal',ac:'Her seviye: mühimmat %6 hızlı dolar'},
 koruma:{ad:'Koruma',ac:'Her seviye: zırh +15. 2. ve 4. seviyede karşı tedbir +1'}
};
export const MALIYET=[200,450,800,1250,1800];
export const RUTBE=[['Teğmen',0,'Başlangıç'],['Üsteğmen',2600,'Çağrı adını değiştirme'],['Yüzbaşı',6400,'Görev tekrar ödülü %60'],['Binbaşı',13000,'Görev ortasında bir kez özel güç değiştirme'],['Yarbay',19900,'Hangar için gece teması'],['Albay',36000,'Altın nişan, jenerikte adın']];
export const ZORLUK={rahat:{ad:'Rahat',teshis:1,hiz:.85,sure:1.3,can:1.4,tp:.9,ok:2,hasar:.8},normal:{ad:'Normal',teshis:1.4,hiz:1,sure:1,can:1,tp:1,ok:1,hasar:1},usta:{ad:'Usta',teshis:1.8,hiz:1.12,sure:.9,can:.85,tp:1.25,ok:0,hasar:1.15}};
export const BOLGE=[null,{ad:'Akyar Bozkırı',siha:'kerkenez'},{ad:'Karadoruk Dağları',siha:'poyraz'},{ad:'Sarıkum Çölü',siha:'tugrul'},{ad:'Mavi Boğaz',siha:'denizhan'},{ad:'Yenikale',siha:'yildirim'}];
export const RAKIP=[['Alaca',560000,'Kusursuz isabet'],['Kutup',490000,'Gece uzmanı'],['Demirkan',420000,'Tank avcısı'],['Sessiz',350000,'Yavaş ama iska yapmaz'],['Kıvılcım',285000,'Hızlı, savruk'],['Rüzgâr',225000,'Konvoy uzmanı'],['Çakmak',165000,'Kombo sever'],['Yosun',110000,'Deniz görevleri'],['Pusat',60000,'Çaylak ama inatçı'],['Taylan',20000,'İlk geçeceğin rakip']];
export const ROZET=[['nisanci','Keskin Nişancı','Bir görevi %100 isabetle bitir'],['cerrah','Cerrah','Rehine Gemisi görevini üç yıldızla bitir'],['gece','Gece Kuşu','Soğuk Nefes görevini bitir'],['serap','Seraba Kanmaz','Serap görevini makete atış yapmadan bitir'],['komsu','Komşu Hakkı','Sisli Sabah görevini bitir'],['golge','Gölge','Şehrin Işıkları görevini bitir'],['toprak','Toprağın Nefesi','Yerin Altı görevini bitir'],['iki','İkisi Bir Arada','Tek atışta 2 hedef'],['uc','Üçü Bir Arada','Tek atışta 3 hedef'],['zincir','Zincir','10 kombo'],['uzun','Uzun Zincir','25 kombo'],['sonan','Son Anda','Süre dolmasına 10 saniye kala bitir'],['vazgec','Vazgeçen Kazanır','Bir füzeyi iptal edip görevi kazan'],['dokun','Dokunulmaz','Hava savunmalı görevi hasarsız bitir'],['muhafiz','Muhafız','Sonsuz Koruma 10. dalga'],['kale','Kale','Sonsuz Koruma 20. dalga'],['yedi','Yedi Gün','7 günlük görev oyna'],['koleksiyon','Koleksiyoncu','Bütün silahları aç'],['usta','Usta','Bir bölgeyi Usta zorlukta bitir'],['gokgozu','Gökgözü','75 yıldız topla']];
