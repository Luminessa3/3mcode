<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode terminal arayüzü" width="920">
  </a>
</p>

**3M OIcoder**, terminalinizde yaşayan bir yapay zekâ kodlama ajanı olan [OpenCode](https://github.com/anomalyco/opencode) (MIT) projesinin bir çatalıdır (fork). `3mcode` komutu, OpenCode'un tam TUI'sini, sunucusunu, eklenti sistemini ve sağlayıcı ekosistemini Çinli geliştiriciler için bağımsız bir dağıtım olarak yeniden markalanmış ve ayarlanmış hâlde sunar. Bir GitHub Actions iş akışı her gün upstream'i birleştirir ve yalnızca tüm kontroller geçtiğinde npm'e sürüm yayımlar.

<p align="center">
  <a href="https://www.npmjs.com/package/@sam03/3mcode"><img alt="npm" src="https://img.shields.io/npm/v/@sam03/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/actions/workflows/3mcode-sync.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/Luminessa3/3mcode/3mcode-sync.yml?style=flat-square&branch=main"></a>
  <a href="https://github.com/Luminessa3/3mcode/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/github/license/Luminessa3/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/Luminessa3/3mcode?style=flat-square"></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.vi.md">Tiếng Việt</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a>
</p>

---

## Kurulum

```bash
npm install -g @sam03/3mcode
3mcode
```

Platform paketleri: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Sarmalayıcı makinenize uyanı seçer; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` ve `yarn global add @sam03/3mcode` da çalışır. Paket kapsamlıdır (scoped) çünkü npm'in ad incelemesi kapsamsız `3mcode` adını `code` adına fazla yakın bularak reddetti; yine de yazdığınız komut `3mcode` olarak kalır. npm 11 ve pnpm 10, ikili dosyayı bağlayan postinstall'ı çalıştırmadan önce sorar — komut her iki durumda da çalışır, bağlantı yalnızca bir Node başlatmasını tasarruf ettirir.

Buraya yeni mi geldiniz? `3mcode guide start` yerleşik kılavuzu okur; bir anahtar kelime konu bulur (`3mcode guide 部署`); TUI'de `/guide <topic>` ajanın sizi bir konu boyunca yönlendirmesini sağlar, `/guide <question>` ise bir "nasıl yapılır" sorusuna doğrudan yanıt verir.

```bash
3mcode guide                 # tüm konuları listele
3mcode guide trae-deploy
```

| Konu | Neyi kapsar |
| --- | --- |
| `start` | Kurulum, model seçimi, temel gezinme ve yaygın komutlar |
| `config` | `opencode.json`: dosyaların nerede bulunduğu ve hangisinin geçerli olduğu, izin kuralları, Markdown ile özel ajanlar ve komutlar |
| `mcp` | MCP sunucuları ekleme, anahtarları `{env:VAR}` ile iletme, sorun giderme |
| `trae-deploy` | TRAE tek tıkla dağıtım: çalışma zamanı bağlamını yakalama, dağıtma, yaygın hatalar |
| `agents` | Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI nasıl kullanılır |
| `commands` | CLI komutları, TUI eğik çizgi komutları ve yapıştırmaya hazır yapılandırma parçacıkları |
| `themes` | Dört yerleşik tema, koyu/açık modlar ve özel temalar |
| `ssh` | SSH üzerinden uzak bir makinede çalışma: `3mcode ssh user@host --dir ~/app`, TUI burada, ajan orada |
| `faq` | Bağlantı noktası çakışmaları, güncelleme, npm yayın penceresi, kaldırma |

## OpenCode'dan farkları

| Alan | OpenCode | 3mcode |
| --- | --- | --- |
| Komut | `opencode` | `3mcode` |
| Genel dizinler | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Güncelleme kanalı | opencode.ai sürüm API'si, Homebrew / WinGet / curl | `3mcode` npm paketi (`OPENCODE_UPDATE_REGISTRY` ile herhangi bir kayıt defteri) |
| Tanılama | — | `3mcode doctor` yolları, yapılandırmayı, hizmeti, sağlayıcıları ve ağı denetler |
| Kılavuz | — | `3mcode guide` ve TUI'deki `/guide`, Çince yerleşik bir kılavuz içerir |
| Temalar | OpenCode kataloğu | Kataloğun üzerine dört 3mcode vurgu teması (varsayılan amber) |
| Sağlayıcı kurulumu | — | `3mcode setup`, Çin'de kullanışlı sağlayıcıları (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) tek adımda yapılandırır |
| Oturum dışa aktarma | Yalnızca JSON | JSON **ve** Markdown (`3mcode session export --format markdown`) |
| Uzaktan çalışma | Diğer makinede `serve`, elle `ssh -L` ve `OPENCODE_PASSWORD` iletme | `3mcode ssh user@host` tek komutla tüneli açar, uzak sunucuyu başlatır ve TUI'yi bağlar |

Her iki araç yan yana kurulabilir: 3mcode kendi veritabanını, hizmet kaydını, kimlik bilgilerini ve yapılandırmasını tutar ve çalışan bir OpenCode hizmetiyle asla konuşmaz.

## Ajanlar

`Tab` birincil ajanlar arasında geçiş yapar; `@name` herhangi birini alt ajan olarak çağırır; `/plan <request>` mevcut ajan içinde planlama akışını çalıştırır ve yalnızca siz onayladıktan sonra uygulamaya geçer.

| Ajan | Ne yapar |
| --- | --- |
| **Build** | Varsayılan. Araçları izinleriniz dahilinde çalıştırır. |
| **Plan** | Salt okunur. Kodu keşfeder, yalnızca sizin karar verebileceğiniz şeyleri sorar ve herhangi bir şey değişmeden önce adımları, dosyaları, riskleri ve her adımın nasıl doğrulanacağını listeler. |
| **Deploy** | Yerleşik `trae-deploy` MCP'si üzerinden TRAE tek tıkla barındırmaya dağıtır ve ilk kez kullanan bir kullanıcıyı kurulum boyunca yönlendirir. |
| **Commit** | Mantıksal değişiklik başına bir commit, ileti deponun kendi üslubunda. Asla push etmez. |
| **Review** | Diff, dosya veya PR'ın salt okunur incelemesi: `file:line` ve düzeltme içeren, önem sırasına göre bulgular. |
| **Security** | Salt okunur güvenlik incelemesi: yalnızca istismar edilebilir bulgular (enjeksiyon, yetkilendirme, sırlar, SSRF, bağımlılıklar), her biri saldırı yolu ve düzeltmesiyle birlikte. |
| **Debug** | Hatayı yeniden üretir, hipotezleri test eder, nedeni düzeltir ve düzeltmenin işe yaradığını kanıtlar. |
| **Test** | Testleri deponun çalıştırıcısına ve geleneklerine uygun yazar; bozuk testleri gizlemeden onarır. |
| **Docs** | Kodla ve deponun diliyle uyumlu README, JSDoc ve CHANGELOG içeriği. |
| **OI** | Rekabetçi programlama: kısıtlar, karmaşıklığıyla algoritma, C++ çözümü, kaba kuvvete karşı 对拍. |
| **Translate** | Dokümanlar, yorumlar, UI metinleri ve mesajlar için Çince↔İngilizce; kod, tanımlayıcılar ve biçimlendirme olduğu gibi kalır. |
| **Explain** | Kod, bir diff, bir hata veya bir mimarinin sizin dilinizde, `file:line` referanslarıyla salt okunur anlatımı. |
| **Refactor** | Davranışı koruyan yeniden düzenleme: önce testlerle sabitler, sonra küçük, test edilmiş adımlarla ilerler. |
| **Perf** | Önce ölçer, profil çıkarır, baskın maliyeti değiştirir ve önce/sonra durumunu raporlar. |
| **Release** | Deponun kendi biçiminde changelog girdileri ve sürüm notları. Asla etiketlemez veya yayınlamaz. |

`todowrite` görev listesi varsayılan olarak açıktır.

## TRAE tek tıkla dağıtım

`trae-deploy` MCP sunucusu yerleşiktir (25 araç). Yerel olarak kurulu TRAE IDE'nin oturumunu yeniden kullanır — anahtar veya belirteç yok. Dağıtım CLI'si bir Trae sohbet oturumunun sağladığı `TRAE_*` çalışma zamanı bağlamına ihtiyaç duyar; bir kez yakalayın:

```bash
3mcode trae context          # TRAE açıkken ve araçlarını kullanmış bir sohbet varken
3mcode trae context --status
```

Hiçbir şey bulunamazsa TRAE'yi açın, yapay zekâsına 「请确认部署功能已登录可用」 deyin ve komutu yeniden çalıştırın. Ajan, ilk kullanım rehberliği için yerleşik `trae-deploy` becerisini izler ve duraklatma/devam ettirme/silme/geri alma işlemlerini yıkıcı olarak değerlendirir.

## Temalar

3mcode, her biri koyu ve açık varyantıyla dört vurgu teması sunar ve tüm OpenCode temalarını korur:

| Tema | Vurgu | Notlar |
| --- | --- | --- |
| `3mcode-amber` | Sıcak kehribar | **Varsayılan.** Uyarı, ikisi ayrı kalsın diye sarıya kaydırılır |
| `3mcode-sky` | Gökyüzü mavisi | `info`yu da renklendirir; başarı/uyarı/hata renklerinden uzak durur |
| `3mcode-sakura` | Sakura pembesi | Hata kırmızısından uzaklaştırılmıştır |
| `3mcode-spring` | Bahar yeşili | Başarı yeşili yerine nane yeşili |

```bash
3mcode theme list                 # tüm temalar, geçerli olan işaretli
3mcode theme 3mcode-sky           # geçiş yap
3mcode theme 3mcode-amber --mode dark
```

TUI içinde aynı liste `Ctrl+P` → **Theme** altındadır. Özel temalar hâlâ `~/.config/3mcode/themes/*.json` ve `.opencode/themes/` konumlarından yüklenir.

## Komutlar

```
3mcode [directory]            Start the terminal UI
3mcode run "message"         Run with a message and exit
3mcode setup [provider]      Connect a provider and pick a default model
3mcode doctor                Check the environment: paths, config, service, providers, network
3mcode guide [topic]         Read the built-in manual
3mcode ssh [user@host]       Work on a remote machine over SSH: the TUI stays here, the agent runs there
3mcode theme <name>          Switch theme; 3mcode theme list shows every theme
3mcode trae context          Capture the TRAE deployment context (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Connect any of the 75+ providers OpenCode supports
3mcode mcp add …             Add MCP servers
3mcode upgrade               Upgrade to the latest 3mcode
3mcode --help                Everything else
```

Diğer her şey [OpenCode belgelerinde](https://opencode.ai/docs/) anlatıldığı gibi çalışır: `opencode.json` proje ve genel yapılandırması, ajanlar, komutlar, beceriler, eklentiler, MCP sunucuları, temalar ve tuş atamaları.

## Sağlayıcılar

`3mcode setup`, özenle seçilmiş ön ayarlar sunar ve API anahtarını makul bir varsayılan modelle birlikte yazar:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Listeden seçmek için `3mcode setup` komutunu bağımsız değişken olmadan çalıştırın veya eksiksiz sağlayıcı kataloğu için `3mcode auth login` kullanın.

## Güncelleme

`3mcode upgrade`, en yeni `3mcode` sürümünü onu kuran paket yöneticisiyle npm'den kurar. Bir ayna kullanmak için `OPENCODE_UPDATE_REGISTRY` değerini ayarlayın:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Otomatik güncelleme denetimleri OpenCode ile aynı `update` ilkesini izler (`opencode.json` içinde `disable` / `notify` / `auto`) ve `OPENCODE_DISABLE_AUTOUPDATE=1` değişkenine uyar.

## Ortam değişkenleri

Tüm `OPENCODE_*` değişkenleri adlarını korur; böylece mevcut betikler, CI ve belgeler çalışmaya devam eder. 3mcode şunları ekler:

| Değişken | Amaç |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Güncelleme denetimleri için kullanılan npm kayıt defteri (varsayılan `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Başlatıcıdan belirli bir 3mcode ikili dosyasını çalıştırma |

## Proje bağlantıları

- Depo: <https://github.com/Luminessa3/3mcode>
- Sürümler: <https://github.com/Luminessa3/3mcode/releases>
- Değişiklik günlüğü: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Lisans

OpenCode gibi MIT. 3M OIcoder bağımsız bir çataldır ve Anomaly veya OpenCode ekibiyle ilişkili değildir.
