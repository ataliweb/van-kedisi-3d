# Van Kedisi 3D

Tüylü, canlandırmalı ve size bakan bir 3D maskot. Hazır model dosyası yok: kedinin tamamı three.js ile kodda çiziliyor.

**[Canlı demo](https://ataliweb.github.io/van-kedisi-3d/)** · [English](README.en.md)

![Zümrüt ceketli Van kedisi](docs/on.png)

| Selam | Sevin | Uyu | Sırt |
|---|---|---|---|
| ![Selam veren kedi](docs/selam.png) | ![Sevinen kedi](docs/sevin.png) | ![Uyuyan kedi](docs/uyu.png) | ![Ceketin sırtındaki logo](docs/arka.png) |

Karakter, Atalı Kuyumculuk için tasarlanmış bir kuyumcu: bir gözü mavi, bir gözü kehribar. Alnında lup, üstünde zümrüt kadife ceket, boynunda taşlı bir madalyon var.

## Özellikler

- **Model dosyası yok.** GLB, FBX ya da doku paketi indirilmez. Geometri ve kumaş dokuları açılışta üretilir; tek görseller iki logo dosyasıdır.
- **Hacimli tüy.** Her tüylü yüzey, dışa doğru büyüyen katmanlarla çizilir (shell texturing). Bütün katmanlar tek çizim çağrısında gider.
- **Gerçek bakış.** Önce gözler, sonra baş, en son gövde hedefe döner. İmleç durunca kedi izleyiciye bakar.
- **On hareket.** Bekle, Yürü, Koş, Zıpla, Selam, Sevin, Dans, Üzgün, Şaşır, Uyu. Kulaklar, kuyruk ve ağız ruh hâline uyar.
- **Cihaza uyum.** Telefonda daha seyrek ağ kullanılır; kare hızı düşerse kalite kendiliğinden azalır.
- **Erişilebilirlik.** Düğmeler klavyeyle kullanılır, `prefers-reduced-motion` açıksa bekleme hareketi durur.

## Çalıştırma

Logo dosyaları yüklendiği için sayfayı bir yerel sunucudan açın:

```bash
git clone https://github.com/ataliweb/van-kedisi-3d.git
cd van-kedisi-3d
npx serve .
```

Kurulacak bağımlılık yok. three.js 0.149.0, `index.html` içinde jsDelivr'den yüklenir. İnternetsiz kullanım için `three.min.js` dosyasını indirip adresi değiştirin.

## Denetimler

| Girdi | Etki |
|---|---|
| Sürükleme | Kediyi çevirir |
| Tekerlek | Yakınlaştırır, uzaklaştırır |
| `1` … `9`, `0` | Hareketleri sırayla oynatır |
| İmleci izle | Başın imlece dönmesini açar, kapatır |
| 360° dön | Sürekli döndürür |
| Hız | Hareket hızını 0,4 ile 1,8 kat arasında ayarlar |
| Sıfırla | Açılıştaki görünüme döner |

### Adres parametreleri

Ekran görüntüsü almak ve denemek için:

| Parametre | Anlamı |
|---|---|
| `pose` | Bir hareketi durağan gösterir: `idle` `walk` `run` `jump` `wave` `cheer` `dance` `sad` `wow` `sleep` |
| `t` | `pose` ile: hareketin saniyesi |
| `yaw`, `zoom` | `pose` ile: bakış açısı (radyan) ve uzaklık çarpanı |
| `kademe` | Kaliteyi seçer: `0` en yüksek, `3` en düşük |

Örnek: `index.html?pose=wave&t=1.1&yaw=0.4&zoom=0.8`

## Dosyalar

| Dosya | İçerik |
|---|---|
| `src/1-sahne.js` | Çizici, ışık, kumaş dokuları, geometri yardımcıları |
| `src/2-kedi.js` | Kedinin modeli: tüy, yüz, giysiler, takı, iskelet |
| `src/3-hareket.js` | Hareketler, bakış, kalite kademesi, düğmeler |
| `build.mjs` | Üç bölümü `script.js` dosyasında birleştirir |
| `assets/` | Logo maskeleri |

`script.js` üretilen dosyadır. Değişikliği `src/` içinde yapın, sonra derleyin:

```bash
npm run build
```

## Uyarlama

**Renkler.** `src/2-kedi.js` başındaki malzemeler: `velvet` ceket, `satin` yaka, `trouser` pantolon, `gold` metal. Tüy renkleri `WHITE` ve `RUST`, göz renkleri `eyes` dizisindedir.

**Logo.** `assets/amblem.webp` ceketin sırtında ve kolyede, `assets/yazi.webp` sırtta kullanılır. İkisi de siyah zemin üzerine beyaz çizimdir; beyaz yerler altın olarak görünür.

**Yeni hareket.** `src/3-hareket.js` içindeki `ANIMS` nesnesine bir kayıt ekleyin. Düğmesi kendiliğinden oluşur:

```js
nod: {
  label: 'Onayla',
  once: 1.2,          // saniye; yazılmazsa sürekli tekrarlar
  f(t, p) {           // t: geçen süre, p: poz
    p.hx = sin(t * 10) * .15;
  }
}
```

Poz alanlarından bazıları: `y` yükseklik, `lean` öne eğilme, `hx` `hy` `hz` baş, `lx` `lz` `rx` `rz` kollar, `llx` `rlx` bacaklar. Kulak ve kuyruk davranışı `MIMIK` tablosundadır.

## Nasıl çalışıyor

**Tüy.** Aynı yüzey, normali boyunca büyütülerek üst üste çizilir. Parçacık gölgelendiricisi her katmanda tel dışında kalan noktaları atar; uçlara doğru teller incelir ve aydınlanır. Katmanlar `InstancedMesh` ile çizilir.

**Göz.** İris, gözbebeği, parıltı ve kapak gölgelendiricide hesaplanır. İki göz hedefe ayrı ayrı yönelir, bu yüzden yakındaki bir noktaya bakarken içe döner.

**Kalite kademesi.** Ortalama kare hızı art arda iki ölçümde 40'ın altında kalırsa önce çözünürlük, sonra tüy katmanı azalır. Görüntü gidip gelmesin diye kalite geri yükseltilmez.

| Sürüm | Üçgen | Çizim çağrısı |
|---|---|---|
| Bilgisayar | yaklaşık 793 bin | 87 |
| Telefon | yaklaşık 280 bin | 87 |

## Bilinen sınırlar

- Masaüstü Chromium'da ve telefon boyutu öykünmesinde denendi. Safari, Firefox ve gerçek telefonlarda henüz denenmedi.
- three.js'in 0.149 sürümüne bağlıdır. Yeni sürümlerde renk ayarları ve gölgelendirici eklemeleri uyarlanmalıdır.

## Lisans

Kod [MIT](LICENSE) lisanslıdır. Sahne, hareket ve denetim kodunun bir bölümü MIT lisanslı başka bir çalışmadan uyarlanmıştır; telif bilgisi `LICENSE` dosyasındadır ve kopyalarda korunmalıdır.

`assets/` içindeki logolar Atalı Kuyumculuk'un markasıdır ve bu lisansa dahil değildir. Kendi projenizde kendi logonuzu kullanın.
