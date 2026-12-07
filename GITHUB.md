# GitHub podešavanje (GitHub Pages i Actions)

Ovaj vodič opisuje sve korake koje je potrebno podesiti na GitHub-u kako bi se klijentska aplikacija uspešno izgradila i objavila na **GitHub Pages** putem postojećeg workflow-a [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) (**Deploy to GitHub Pages**).

---

## 1. Preduslovi u repozitorijumu

Pre nego što podesite GitHub Pages i promenljive okruženja, proverite sledeće:

- **Vidljivost repozitorijuma**: GitHub Pages je besplatan za **Public** repozitorijume. Za **Private** repozitorijume potreban je GitHub Pro, Team ili Enterprise plan.
- **Podrazumevana grana (`main`)**: Workflow se automatski pokreće pri `push` događaju na granu `main` (`on.push.branches: ["main"]`). Ako vaš repozitorijum koristi drugu granu (npr. `master`), potrebno je da uskladite granu u `.github/workflows/deploy.yml` i u pravilima okruženja `github-pages`.
- **`package-lock.json` mora biti u repozitorijumu**: Workflow za instalaciju paketa koristi `npm ci` na Node.js verziji `22`, što zahteva da `package-lock.json` postoji i da bude usklađen sa `package.json`.
- **Ako ste napravili Fork repozitorijuma**: GitHub na fork-ovanim repozitorijumima podrazumevano isključuje GitHub Actions i ne prenosi podešavanja za Pages niti promenljive/tajne. Otvorite karticu **Actions** u vašem fork-u i kliknite **I understand my workflows, go ahead and enable them**, a zatim prođite sve korake u nastavku.

---

## 2. Dozvole za GitHub Actions

1. U repozitorijumu otvorite **Settings → Actions → General**.
2. U sekciji **Actions permissions** proverite da je uključeno izvršavanje akcija — izaberite **Allow all actions and reusable workflows** (ili politiku koja dozvoljava zvanične GitHub akcije korišćene u `.github/workflows/deploy.yml`: `actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).
3. Za **Workflow permissions** nije potrebno uključivati globalno *Read and write permissions* za ceo repozitorijum, jer `.github/workflows/deploy.yml` već eksplicitno deklariše minimalne potrebne dozvole za `GITHUB_TOKEN`:
   - `contents: read`
   - `pages: write`
   - `id-token: write`

---

## 3. Uključivanje GitHub Pages

1. Otvorite **Settings → Pages** u vašem GitHub repozitorijumu.
2. U sekciji **Build and deployment**, za **Source** izaberite **GitHub Actions** (nemojte birati *Deploy from a branch*).
3. Nakon prvog uspešnog objavljivanja, aplikacija će biti dostupna na URL-u:
   - `https://<korisnicko-ime>.github.io/<naziv-repozitorijuma>/` (za standardni projektni repozitorijum), ili
   - `https://<korisnicko-ime>.github.io/` (ako se repozitorijum zove `<korisnicko-ime>.github.io`).
4. **Osnovna putanja (`base`)**: Ne morate ručno menjati `vite.config.js`. Tokom build-a, korak `actions/configure-pages@v5` prosleđuje `steps.pages.outputs.base_path` u promenljivu `VITE_BASE_PATH`, koju `vite.config.js` automatski koristi za podešavanje putanje.
5. **Okruženje `github-pages`**: Nakon uključivanja Pages-a, GitHub automatski kreira okruženje **Settings → Environments → github-pages**. Proverite da pravila za grane (*Deployment branches and tags*) dozvoljavaju granu `main` (podrazumevano podešavanje to već dozvoljava).

---

## 4. Podešavanje promenljivih okruženja (`VITE_API_BASE_URL`)

Aplikacija u produkciji koristi `VITE_API_BASE_URL` (pogledajte `src/App.jsx`) kako bi znala na koju adresu šalje `GET` zahteve (`/hello`). U `.github/workflows/deploy.yml` ova promenljiva se tokom `build` posla čita iz GitHub podešavanja na sledeći način:

```yaml
VITE_API_BASE_URL: ${{ vars.VITE_API_BASE_URL || secrets.VITE_API_BASE_URL }}
```

Workflow najpre traži **Repository Variable** pod nazivom `VITE_API_BASE_URL`, a ako nije definisana, koristi **Repository Secret** istog naziva.

### Preporučeni postupak (Repository Variables)

1. U repozitorijumu otvorite **Settings → Secrets and variables → Actions**.
2. Izaberite karticu **Variables** (sekcija **Repository variables**).
3. Kliknite **New repository variable**.
4. Unesite:
   - **Name**: `VITE_API_BASE_URL`
   - **Value**: osnovni URL vašeg objavljenog bekenda, sa `https://` i **bez** završne kose crte `/` (na primer: `https://your-backend.onrender.com`).
5. Kliknite **Add variable**.

### Važne napomene

- **Dodajte na nivo repozitorijuma, NE u `github-pages` environment**: U `.github/workflows/deploy.yml` samo `deploy` posao koristi `environment: github-pages`, dok `build` posao (koji izvršava `npm run build` i čita `VITE_API_BASE_URL`) **nema** definisan `environment`. Ako `VITE_API_BASE_URL` dodate samo unutar `github-pages` okruženja, `build` ga neće videti i aplikacija će pasti nazad na podrazumevani `http://localhost:5000`.
- **Variables vs Secrets (Vite bezbednost)**: Sve `VITE_*` promenljive se tokom `npm run build` ugrađuju direktno u javni JavaScript kod koji pregledač preuzima. Zbog toga je **Variables** pravi izbor za javni URL bekenda, a u `VITE_*` promenljive **nikada** ne stavljajte tajne ključeve, lozinke ili kredencijale za bazu podataka.
- **Svaka izmena zahteva novi build**: Promena `VITE_API_BASE_URL` u GitHub podešavanjima ne menja već objavljenu verziju sajta dok ponovo ne pokrenete workflow (novim `push`-om na `main` ili ručno preko **Run workflow**).

---

## 5. Pokretanje i provera objavljivanja (Deploy)

Workflow možete pokrenuti na dva načina:

- **Automatski**: Pošaljite izmene (`git push`) na granu `main`.
- **Ručno**: Otvorite karticu **Actions**, izaberite workflow **Deploy to GitHub Pages**, kliknite **Run workflow**, odaberite granu `main` i potvrdite klikom na **Run workflow**.

### Provera rezultata

1. U kartici **Actions** pratite pokretanje koje ima dva uzastopna posla: `build` i `deploy`.
2. Kada se oba posla završe zeleno, u okviru posla `deploy` (ili u **Settings → Pages**) pojaviće se link ka objavljenoj aplikaciji.
3. Workflow koristi `concurrency` podešavanje (`group: "pages"`, `cancel-in-progress: true`), što znači da će novo pokretanje automatski prekinuti prethodno koje je još uvek u toku.

---

## 6. Podešavanja bekenda za rad sa GitHub Pages (CORS i HTTPS)

Da bi objavljena aplikacija mogla da komunicira sa bekendom (npr. na Render-u), na bekendu je potrebno obezbediti sledeće:

- **CORS origin**: Dozvolite origin vašeg GitHub Pages naloga u tačnom formatu:
  `https://<korisnicko-ime>.github.io`
  (obavezno **bez** `/<naziv-repozitorijuma>` i **bez** završne kose crte `/`). Za lokalni razvoj ostavite i `http://localhost:3000`.
- **HTTPS**: Bekend mora biti dostupan preko `https://`. Pošto GitHub Pages radi na `https://`, poziv ka `http://` bekendu pregledač će blokirati kao *Mixed Content*.
- **Hladan start na Render-u (Cold start)**: Ako bekend koristi besplatni Render plan, prvi zahtev nakon perioda neaktivnosti može trajati 30–60 sekundi dok se servis ne probudi.

---

## 7. Najčešći problemi i rešenja (Troubleshooting)

| Simptom | Uzrok | Rešenje |
| --- | --- | --- |
| Produkciona aplikacija šalje zahteve na `http://localhost:5000` | `VITE_API_BASE_URL` nije dodat na **Repository** nivo (npr. dodat je samo u `github-pages` environment), ili sajt nije ponovo izgrađen nakon izmene | Dodajte `VITE_API_BASE_URL` pod **Settings → Secrets and variables → Actions → Variables** (Repository variables) i ponovo pokrenite **Deploy to GitHub Pages** |
| Posao `deploy` puca (Pages nije omogućen / 404) | **Source** nije podešen na **GitHub Actions** ili je repozitorijum privatan na besplatnom planu | U **Settings → Pages** postavite **Source** na **GitHub Actions** i proverite vidljivost repozitorijuma |
| Workflow se ne pokreće na fork-ovanom repozitorijumu | GitHub Actions je podrazumevano isključen na fork-ovima | Otvorite karticu **Actions** i omogućite workflow-ove |
| Greška u konzoli: *CORS policy* blokira zahtev | Bekend nema dozvoljen `https://<korisnicko-ime>.github.io` ili sadrži putanju repozitorijuma / `/` na kraju | Podesite tačan origin `https://<korisnicko-ime>.github.io` u CORS konfiguraciji bekenda |
| Greška u konzoli: *Mixed Content* | `VITE_API_BASE_URL` počinje sa `http://` umesto `https://` | Promenite vrednost `VITE_API_BASE_URL` tako da koristi `https://` i ponovo pokrenite workflow |
| Korak `npm ci` puca tokom build-a | Nedostaje `package-lock.json` ili nije usklađen sa `package.json` | Lokalno pokrenite `npm install`, commit-ujte ažuriran `package-lock.json` i uradite `push` na `main` |
