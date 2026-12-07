# BP2 Primer klijenta

Minimalna jednostranična React + Vite aplikacija, podešena za objavljivanje na GitHub Pages putem GitHub Actions-a i povezana sa bekendom hostovanim na Render-u.

## Lokalno pokretanje

1. Instalirajte zavisnosti:
   ```bash
   npm install
   ```
2. Kreirajte `.env` fajl na osnovu primera:
   ```bash
   cp .env.example .env
   ```
3. Podesite `VITE_API_BASE_URL` u `.env` fajlu na URL vašeg lokalnog ili Render bekenda (bez završne kose crte `/`):
   ```ini
   VITE_API_BASE_URL=http://localhost:5000
   ```
4. Pokrenite razvojni server (aplikacija će biti dostupna na `http://localhost:3000`):
   ```bash
   npm run dev
   ```

## Komunikacija sa bekendom

Prilikom slanja forme, klijent šalje `GET` zahtev na:

```text
${VITE_API_BASE_URL}/hello?name=<ime>
```

(Ako polje za ime ostane prazno, zahtev se šalje bez query parametra na `${VITE_API_BASE_URL}/hello`.)

- Bekend treba da vrati pozdravnu poruku (npr. `Hello <ime>`) ili kao običan tekst (`text/plain`) ili kao JSON (na primer `{ "message": "Hello <ime>" }`, `{ "greeting": "Hello <ime>" }` ili `"Hello <ime>"`).
- Proverite da li je na bekendu omogućen CORS za `http://localhost:3000` (lokalni razvoj) i vaš GitHub Pages origin (`https://<korisnicko-ime>.github.io`).

## Objavljivanje na GitHub Pages

1. U vašem GitHub repozitorijumu otvorite **Settings → Pages** i postavite **Source** na **GitHub Actions**.
2. Otvorite **Settings → Secrets and variables → Actions → Variables** (ili **Secrets**) i dodajte:
   - `VITE_API_BASE_URL` = URL vašeg Render bekenda (na primer `https://your-backend.onrender.com`).
3. Pošaljite izmene (`push`) na `main` granu (ili ručno pokrenite workflow **Deploy to GitHub Pages** iz kartice **Actions**).

Za detaljna uputstva o podešavanju repozitorijuma, dozvolama, promenljivama okruženja, CORS-u i rešavanju najčešćih problema pogledajte [GITHUB.md](./GITHUB.md).
