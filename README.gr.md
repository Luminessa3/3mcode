<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode τερματικό UI" width="920">
  </a>
</p>

Το **3M OIcoder** είναι μια διακλάδωση (fork) του [OpenCode](https://github.com/anomalyco/opencode) (MIT) — ενός AI πράκτορα κώδικα που ζει στο τερματικό σας. Η εντολή `3mcode` παρέχει το πλήρες OpenCode TUI, τον διακομιστή, το σύστημα πρόσθετων και το οικοσύστημα παρόχων, με νέα επωνυμία και ρυθμίσεις ως ανεξάρτητη διανομή για Κινέζους προγραμματιστές. Μια ροή εργασίας GitHub Actions συγχωνεύει το upstream κάθε μέρα και δημοσιεύει στο npm μόνο όταν όλοι οι έλεγχοι περάσουν.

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

## Εγκατάσταση

```bash
npm install -g @sam03/3mcode
3mcode
```

Πακέτα πλατφόρμας: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Το wrapper επιλέγει αυτό που ταιριάζει στο μηχάνημά σας· τα `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` και `yarn global add @sam03/3mcode` λειτουργούν επίσης. Το πακέτο έχει scope επειδή η αξιολόγηση ονομάτων του npm απέρριψε το χωρίς scope `3mcode` ως πολύ κοντά στο `code`· η εντολή που πληκτρολογείτε παραμένει `3mcode`. Τα npm 11 και pnpm 10 ρωτούν πριν εκτελέσουν το postinstall που συνδέει το δυαδικό — η εντολή λειτουργεί είτε έτσι είτε αλλιώς, ο σύνδεσμος μόνο εξοικονομεί μια εκκίνηση Node.

Νέος εδώ; Το `3mcode guide start` διαβάζει το ενσωματωμένο εγχειρίδιο· μια λέξη-κλειδί βρίσκει ένα θέμα (`3mcode guide 部署`)· στο TUI, το `/guide <θέμα>` βάζει τον πράκτορα να σας καθοδηγήσει σε ένα θέμα, και το `/guide <ερώτηση>` απαντά απευθείας σε μια ερώτηση «πώς να το κάνω».

```bash
3mcode guide                 # λίστα όλων των θεμάτων
3mcode guide trae-deploy
```

| Θέμα | Τι καλύπτει |
| --- | --- |
| `start` | Εγκατάσταση, επιλογή μοντέλου, βασική πλοήγηση και συνήθεις εντολές |
| `config` | `opencode.json`: πού βρίσκονται τα αρχεία και ποιο υπερισχύει, κανόνες δικαιωμάτων, προσαρμοσμένοι πράκτορες και εντολές σε Markdown |
| `mcp` | Προσθήκη διακομιστών MCP, μετάδοση κλειδιών με `{env:VAR}`, αντιμετώπιση προβλημάτων |
| `trae-deploy` | TRAE ανάπτυξη με ένα κλικ: καταγραφή του runtime context, ανάπτυξη, συνήθη σφάλματα |
| `agents` | Πώς να χρησιμοποιείτε Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Εντολές CLI, εντολές κάθετου στο TUI και έτοιμα αποσπάσματα ρυθμίσεων για επικόλληση |
| `themes` | Τα τέσσερα ενσωματωμένα θέματα, σκοτεινή/φωτεινή λειτουργία και προσαρμοσμένα θέματα |
| `ssh` | Εργασία σε απομακρυσμένη μηχανή μέσω SSH: `3mcode ssh user@host --dir ~/app`, με το TUI εδώ και τον πράκτορα εκεί |
| `faq` | Συγκρούσεις θυρών, ενημέρωση, παράθυρο staging του npm, απεγκατάσταση |

## Τι διαφέρει από το OpenCode

| Περιοχή | OpenCode | 3mcode |
| --- | --- | --- |
| Εντολή | `opencode` | `3mcode` |
| Καθολικοί κατάλογοι | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Κανάλι ενημερώσεων | API εκδόσεων opencode.ai, Homebrew / WinGet / curl | το πακέτο npm `3mcode` (οποιοδήποτε registry μέσω `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | Το `3mcode doctor` ελέγχει διαδρομές, ρυθμίσεις, υπηρεσία, παρόχους και δίκτυο |
| Guide | — | Τα `3mcode guide` και `/guide` του TUI φέρουν ενσωματωμένο εγχειρίδιο στα κινεζικά |
| Θέματα | Ο κατάλογος του OpenCode | Τέσσερα θέματα τονισμού 3mcode (προεπιλογή amber) πάνω από τον κατάλογο |
| Ρύθμιση παρόχων | — | Το `3mcode setup` ρυθμίζει παρόχους φιλικούς προς την Κίνα (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) σε ένα βήμα |
| Εξαγωγή συνεδρίας | Μόνο JSON | JSON **και** Markdown (`3mcode session export --format markdown`) |
| Εργασία από απόσταση | `serve` στην άλλη μηχανή, χειροκίνητο `ssh -L` και `OPENCODE_PASSWORD` στο χέρι | `3mcode ssh user@host` ανοίγει το τούνελ, ξεκινά τον απομακρυσμένο διακομιστή και συνδέει το TUI με μία εντολή |

Και τα δύο εργαλεία μπορούν να εγκατασταθούν δίπλα-δίπλα: το 3mcode διατηρεί τη δική του βάση δεδομένων, καταχώριση υπηρεσίας, διαπιστευτήρια και ρυθμίσεις και δεν επικοινωνεί ποτέ με μια εκτελούμενη υπηρεσία OpenCode.

## Πράκτορες

Το Tab αλλάζει μεταξύ των κύριων πρακτόρων· το `@όνομα` καλεί οποιονδήποτε από αυτούς ως δευτερεύοντα πράκτορα· το `/plan <αίτημα>` εκτελεί τη ροή σχεδιασμού στον τρέχοντα πράκτορα και υλοποιεί μόνο μετά την έγκρισή σας.

| Πράκτορας | Τι κάνει |
| --- | --- |
| **Build** | Προεπιλογή. Εκτελεί εργαλεία εντός των δικαιωμάτων σας. |
| **Plan** | Μόνο για ανάγνωση. Εξερευνά τον κώδικα, ρωτά ό,τι μπορείτε να αποφασίσετε μόνο εσείς και παραθέτει βήματα, αρχεία, κινδύνους και τον τρόπο επαλήθευσης κάθε βήματος πριν αλλάξει οτιδήποτε. |
| **Deploy** | Αναπτύσσει στο TRAE one-click hosting μέσω του ενσωματωμένου `trae-deploy` MCP και καθοδηγεί έναν νέο χρήστη στη ρύθμιση. |
| **Commit** | Ένα commit ανά λογική αλλαγή, μήνυμα στο ύφος του αποθετηρίου. Ποτέ δεν κάνει push. |
| **Review** | Αναθεώρηση μόνο για ανάγνωση diff, αρχείων ή PR: ταξινομημένα ευρήματα με `file:line` και διόρθωση. |
| **Security** | Αναθεώρηση ασφάλειας μόνο για ανάγνωση: μόνο εκμεταλλεύσιμα ευρήματα (injection, εξουσιοδότηση, μυστικά, SSRF, εξαρτήσεις), καθένα με τη διαδρομή επίθεσης και μια διόρθωση. |
| **Debug** | Αναπαράγει ένα σφάλμα, δοκιμάζει υποθέσεις, διορθώνει την αιτία, αποδεικνύει τη διόρθωση. |
| **Test** | Γράφει δοκιμές με τον runner και τις συμβάσεις του αποθετηρίου· επισκευάζει σπασμένες δοκιμές χωρίς να τις κρύβει. |
| **Docs** | Περιεχόμενο README, JSDoc και CHANGELOG που ταιριάζει με τον κώδικα και τη γλώσσα του αποθετηρίου. |
| **OI** | Ανταγωνιστικός προγραμματισμός: περιορισμοί, αλγόριθμος με πολυπλοκότητα, λύση C++, 对拍 απέναντι σε brute force. |
| **Translate** | Κινεζικά↔Αγγλικά για έγγραφα, σχόλια, κείμενα διεπαφής και μηνύματα· ο κώδικας, τα αναγνωριστικά και η μορφοποίηση μένουν ως έχουν. |
| **Explain** | Περιήγηση μόνο για ανάγνωση σε κώδικα, diff, σφάλμα ή αρχιτεκτονική στη γλώσσα σας, με αναφορές `file:line`. |
| **Refactor** | Refactoring που διατηρεί τη συμπεριφορά: τη σταθεροποιεί πρώτα με δοκιμές και μετά προχωρά σε μικρά δοκιμασμένα βήματα. |
| **Perf** | Μετρά πρώτα, κάνει profiling, αλλάζει το κυρίαρχο κόστος και αναφέρει το πριν και το μετά. |
| **Release** | Καταχωρήσεις changelog και σημειώσεις έκδοσης στη μορφή του ίδιου του αποθετηρίου. Ποτέ δεν δημιουργεί tag ούτε δημοσιεύει. |

Η λίστα εργασιών `todowrite` είναι ενεργή από προεπιλογή.

## TRAE ανάπτυξη με ένα κλικ

Ο διακομιστής MCP `trae-deploy` είναι ενσωματωμένος (25 εργαλεία). Επαναχρησιμοποιεί τη σύνδεση μιας τοπικά εγκατεστημένης TRAE IDE — χωρίς κλειδιά ή tokens. Το CLI ανάπτυξης χρειάζεται το `TRAE_*` runtime context που παρέχει μια συνεδρία συνομιλίας του Trae· καταγράψτε το μία φορά:

```bash
3mcode trae context          # με το TRAE ανοιχτό και μια συνομιλία που έχει χρησιμοποιήσει τα εργαλεία του
3mcode trae context --status
```

Αν δεν βρεθεί τίποτα, ανοίξτε το TRAE, πείτε στο AI του 「请确认部署功能已登录可用」 και εκτελέστε ξανά την εντολή. Ο πράκτορας ακολουθεί την ενσωματωμένη δεξιότητα `trae-deploy` για την πρώτη καθοδήγηση και αντιμετωπίζει τα pause/resume/delete/rollback ως καταστρεπτικά.

## Θέματα

Το 3mcode παρέχει τέσσερα θέματα τονισμού, καθένα σε σκοτεινή και φωτεινή παραλλαγή, και διατηρεί κάθε θέμα του OpenCode:

| Θέμα | Τονισμός | Σημειώσεις |
| --- | --- | --- |
| `3mcode-amber` | Ζεστό κεχριμπάρι | **Προεπιλογή.** Η προειδοποίηση πηγαίνει στο κίτρινο ώστε τα δύο να διακρίνονται |
| `3mcode-sky` | Ουρανί μπλε | Χρωματίζει και το `info`· μένει μακριά από success/warning/error |
| `3mcode-sakura` | Ροζ σακούρα | Μετατοπισμένο μακριά από το κόκκινο σφάλματος |
| `3mcode-spring` | Ανοιξιάτικο πράσινο | Μέντα αντί για το πράσινο επιτυχίας |

```bash
3mcode theme list                 # κάθε θέμα, το τρέχον επισημασμένο
3mcode theme 3mcode-sky           # αλλαγή
3mcode theme 3mcode-amber --mode dark
```

Στο TUI η ίδια λίστα βρίσκεται στο `Ctrl+P` → **Theme**. Τα προσαρμοσμένα θέματα φορτώνονται ακόμα από `~/.config/3mcode/themes/*.json` και `.opencode/themes/`.

## Εντολές

```
3mcode [directory]            Εκκίνηση του τερματικού UI
3mcode run "message"          Εκτέλεση με ένα μήνυμα και έξοδος
3mcode setup [provider]       Σύνδεση παρόχου και επιλογή προεπιλεγμένου μοντέλου
3mcode doctor                 Έλεγχος περιβάλλοντος: διαδρομές, ρυθμίσεις, υπηρεσία, πάροχοι, δίκτυο
3mcode guide [topic]          Ανάγνωση του ενσωματωμένου εγχειριδίου
3mcode ssh [user@host]        Εργασία σε απομακρυσμένη μηχανή μέσω SSH: το TUI μένει εδώ, ο πράκτορας τρέχει εκεί
3mcode theme <name>           Αλλαγή θέματος· το 3mcode theme list δείχνει όλα τα θέματα
3mcode trae context           Καταγραφή του TRAE deployment context (Windows)
3mcode session export --format markdown <session>
3mcode auth login             Σύνδεση οποιουδήποτε από τους 75+ παρόχους που υποστηρίζει το OpenCode
3mcode mcp add …              Προσθήκη διακομιστών MCP
3mcode upgrade                Αναβάθμιση στο νεότερο 3mcode
3mcode --help                 Όλα τα υπόλοιπα
```

Όλα τα υπόλοιπα λειτουργούν όπως τεκμηριώνεται στην [τεκμηρίωση του OpenCode](https://opencode.ai/docs/): ρυθμίσεις έργου και καθολικές `opencode.json`, πράκτορες, εντολές, skills, πρόσθετα, διακομιστές MCP, θέματα και συντομεύσεις πληκτρολογίου.

## Πάροχοι

Το `3mcode setup` προσφέρει επιμελημένες προεπιλογές και γράφει το API key μαζί με ένα λογικό προεπιλεγμένο μοντέλο:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Εκτελέστε `3mcode setup` χωρίς ορίσματα για επιλογή από λίστα, ή `3mcode auth login` για τον πλήρη κατάλογο παρόχων.

## Ενημέρωση

Το `3mcode upgrade` εγκαθιστά το νεότερο `3mcode` από το npm με τον package manager που το εγκατέστησε. Ορίστε το `OPENCODE_UPDATE_REGISTRY` για να χρησιμοποιήσετε mirror:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Οι αυτόματοι έλεγχοι ενημερώσεων ακολουθούν την ίδια πολιτική `update` με το OpenCode (`disable` / `notify` / `auto` στο `opencode.json`) και σέβονται το `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Μεταβλητές περιβάλλοντος

Όλες οι μεταβλητές `OPENCODE_*` κρατούν τα ονόματά τους ώστε υπάρχοντα scripts, CI και τεκμηρίωση να συνεχίσουν να λειτουργούν. Το 3mcode προσθέτει:

| Μεταβλητή | Σκοπός |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | registry npm για τους ελέγχους ενημερώσεων (προεπιλογή `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Εκτέλεση συγκεκριμένου δυαδικού 3mcode από τον launcher |

## Σύνδεσμοι έργου

- Αποθετήριο: <https://github.com/Luminessa3/3mcode>
- Εκδόσεις: <https://github.com/Luminessa3/3mcode/releases>
- Αλλαγές: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Άδεια

MIT, όπως το OpenCode. Το 3M OIcoder είναι ανεξάρτητη διακλάδωση και δεν συνδέεται με την Anomaly, την ομάδα του OpenCode.
