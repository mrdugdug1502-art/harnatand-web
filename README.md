# हरनाटांड़ ऑनलाइन — harnatand.com

यह वेबसाइट **Eleventy** (static site) + **Sveltia CMS** (admin panel) से बनी है।
खबर, दुकान और होमपेज की जानकारी अब `harnatand.com/admin` से बिना कोड के बदली जा सकती है।

This site is built with Eleventy (static site generator) and Sveltia CMS (admin panel).
News, shops and homepage settings are edited at `harnatand.com/admin` — no coding needed.

---

## 1. Cloudflare Pages सेटिंग्स / Cloudflare Pages settings

1. यह फ़ोल्डर GitHub पर repo **`mrdugdug1502-art/harnatand-web`** (branch `main`) में push करें।
   Push this folder to the GitHub repo `mrdugdug1502-art/harnatand-web`, branch `main`.
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git** → यही repo चुनें।
   (पुराना Pages project direct-upload वाला है, तो नया Git वाला project बनाकर `harnatand.com` डोमेन उस पर ले जाएँ।)
3. Build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `_site` |
   | Root directory | (खाली / empty) |
   | Environment variable | `NODE_VERSION` = `22` (optional — `.nvmrc` already says 22) |

4. **Custom domains** में `harnatand.com` (और `www`) जोड़ें।

अब जब भी CMS से कुछ सेव होगा, GitHub में commit होगा और Cloudflare अपने-आप 1–2 मिनट में साइट दोबारा बना देगा।
Every save in the CMS creates a GitHub commit, and Cloudflare rebuilds the site automatically in 1–2 minutes.

## 2. एडमिन में लॉगिन / Logging in at harnatand.com/admin

अभी लॉगिन **GitHub Personal Access Token** से होता है (कोई अलग सर्वर नहीं चाहिए):

1. GitHub → Settings → Developer settings → **Personal access tokens → Fine-grained tokens → Generate new token**.
2. Repository access: **Only select repositories → harnatand-web**.
3. Permissions → Repository permissions → **Contents: Read and write**.
4. Token कॉपी करें। `https://harnatand.com/admin/` खोलें → **"Sign in with Token"** → token पेस्ट करें।
   (Token किसी को न दें, WhatsApp/चैट में न भेजें। Token की expiry पर नया बना लें।)

### बाद में: एक-क्लिक GitHub लॉगिन / Later: one-click GitHub login

1. [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) को Cloudflare Workers पर deploy करें (README में "Deploy to Cloudflare Workers" बटन है)।
2. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**:
   Homepage URL `https://harnatand.com`, Callback URL `https://<worker-name>.<subdomain>.workers.dev/callback`.
3. Worker में environment variables डालें: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS=harnatand.com`.
4. `admin/config.yml` में यह लाइन खोलें (uncomment):
   ```yaml
   backend:
     base_url: https://<worker-name>.<subdomain>.workers.dev
   ```
   अब admin में "Sign in with GitHub" बटन से सीधा लॉगिन होगा।

## 3. नई खबर जोड़ें / Add news

1. `/admin` → **खबरें → नई खबर**।
2. भरें: **शीर्षक**, **स्लग** (अंग्रेज़ी में, जैसे `harnatand-mela-2027` — यही लिंक बनेगा: `harnatand.com/khabar/harnatand-mela-2027/`),
   **तारीख**, **श्रेणी**, **छोटा विवरण** (Google के लिए), **पूरी खबर**।
3. फोटो, FAQ, स्रोत, बैज (नई/जल्द) — सब वैकल्पिक हैं।
4. **ड्राफ्ट** ऑन रखेंगे तो खबर वेबसाइट पर नहीं दिखेगी। तैयार हो तो ड्राफ्ट बंद करके **Save/Publish**।
5. होमपेज पर सबसे नई 12 खबरें अपने-आप दिखेंगी, `/khabar/` पर सारी खबरें (20 प्रति पेज), और sitemap अपने-आप अपडेट होगा।

## 4. नई दुकान जोड़ें / Add a shop

1. `/admin` → **दुकानें → नई दुकान**।
2. नाम, स्लग (जैसे `janta-medical-hall`), कैटेगरी, मालिक, फोन, WhatsApp, समय, पता, फोटो, विवरण भरें।
3. **वेरिफाइड** = ✓ बैज, **फीचर्ड** = सबसे ऊपर पीले बॉर्डर के साथ।
4. Save करते ही होमपेज के "दुकानें व ऑफ़र" में कार्ड आ जाएगा और `harnatand.com/dukaan/<slug>/` पेज बन जाएगा
   (Call + WhatsApp बटन और Google के लिए LocalBusiness डेटा के साथ)।
5. जब तक एक भी दुकान नहीं है, होमपेज पर "पहली दुकानें जल्द जुड़ रही हैं" वाला कार्ड दिखता है।
   `content/dukaan/udaharan-dukaan.md` सिर्फ उदाहरण है (draft) — वेबसाइट पर नहीं दिखता, चाहें तो हटा दें।

## 5. फोटो अपलोड / Uploading photos

- किसी भी फोटो फ़ील्ड में **Upload** दबाएँ → फोटो `uploads/` फ़ोल्डर में जाती है और लिंक `/uploads/photo.jpg` बनता है।
- फोटो छोटी रखें: चौड़ाई ~1200px, साइज़ 300 KB से कम (WhatsApp से भेजी फोटो ठीक रहती है)। फ़ाइल नाम अंग्रेज़ी में रखें, जैसे `harnatand-mela.jpg`।
- खबर की मुख्य फोटो Facebook/WhatsApp शेयर में भी दिखती है।

## 6. होमपेज सेटिंग्स / Homepage settings

`/admin` → **होमपेज सेटिंग्स → होमपेज व संपर्क**: हीरो टाइटल/फोटो, घोषणा पट्टी (ऊपर लाल पट्टी — "दिखाएँ" ऑन करें),
आँकड़े, ज़रूरी नंबर, WhatsApp/ईमेल। डॉक्टर, स्कूल, VTR और थारू संस्कृति वाले हिस्से अभी `index.njk` में सीधे लिखे हैं।

---

## Developer notes

```bash
npm install
npm run start   # local preview at http://localhost:8080
npm run build   # output in _site/
```

```
content/khabar/*.md      news (front matter + Markdown body)
content/dukaan/*.md      shops
_data/site.json          homepage settings (edited in CMS)
_data/categories.json    category → filter key / English label
_includes/layouts/       article.njk, dukaan.njk, page.njk
_includes/partials/      header, footer, khabar card, shop card
index.njk                homepage
khabar/index.njk         /khabar/ list (paginated, 20/page)
dukaan/index.njk         /dukaan/ directory
sitemap.njk              /sitemap.xml (auto)
assets/                  hark.css, hark-hero.css, harnatand.css, hark.js, lang.js, img/
uploads/                 CMS media (article + hero images)
admin/                   Sveltia CMS (index.html + config.yml)
_redirects               301s from old root asset URLs to /assets/…
```

- Any file with `draft: true` is not built at all (and is left out of the sitemap).
- Dates are stored with the India offset, e.g. `2026-12-23T19:00:00+05:30`, and shown in IST.
- Khabar/dukaan content is Hindi only; the हिं|EN toggle switches the fixed parts of the page.
