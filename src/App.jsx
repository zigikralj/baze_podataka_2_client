// Uvoz React hook-a za upravljanje stanjem komponente (useState)
import { useState } from 'react';
import { API_BASE_URL } from './config';
import UsersTable from './components/UsersTable';

// Pomoćna asinhrona funkcija koja šalje zahtev bekendu i vraća pozdravnu poruku (ime je opciono)
async function fetchGreeting(name) {
  // Sastavljanje URL-a: dodaje se query parametar "name" samo ako je ime prosleđeno
  const url = name
    ? `${API_BASE_URL}/hello?name=${encodeURIComponent(name)}`
    : `${API_BASE_URL}/hello`;
  const response = await fetch(url);

  // Ako HTTP odgovor nije uspešan (status nije 2xx), baca se greška sa statusnim kodom
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  // Provera tipa odgovora: ako je JSON, parsira se i izdvaja poruka iz polja message/greeting ili celog objekta
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (typeof data === 'string') return data;
    return data.message ?? data.greeting ?? JSON.stringify(data);
  }

  // Ako odgovor nije JSON, vraća se kao običan tekst
  return response.text();
}

// Glavna komponenta aplikacije
export default function App() {
  // Stanja komponente: uneto ime, dobijeni pozdrav, poruka o grešci i status učitavanja
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Obrada slanja forme
  const handleSubmit = async (event) => {
    // Sprečava podrazumevano osvežavanje stranice pri slanju forme
    event.preventDefault();

    // Uklanja suvišne praznine sa početka i kraja unetog imena
    const trimmedName = name.trim();

    // Pokreće stanje učitavanja i briše prethodnu grešku pre slanja zahteva
    setLoading(true);
    setError('');

    // Slanje zahteva ka bekendu, obrada greške i gašenje stanja učitavanja na kraju
    try {
      const message = await fetchGreeting(trimmedName);
      setGreeting(message);
    } catch (err) {
      setGreeting('');
      setError(err instanceof Error ? err.message : 'Failed to contact backend.');
    } finally {
      setLoading(false);
    }
  };

  // Prikaz korisničkog interfejsa (JSX)
  return (
    <main className="container">
      {/* Glavna kartica sa naslovom, formom i prikazom rezultata/greške */}
      <section className="card">
        <h1>Greeting App</h1>

        {/* Forma za unos imena i slanje zahteva */}
        <form onSubmit={handleSubmit}>
          {/* Polje za unos opcionog imena sa kontrolisanom vrednošću */}
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              enterKeyHint="send"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {/* Dugme za slanje forme; onemogućeno je dok traje zahtev */}
          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Submit'}
          </button>
        </form>

        {/* Uslovni prikaz poruke o grešci ako greška postoji */}
        {error && (
          <p id="form-error" className="error" role="alert">
            {error}
          </p>
        )}

        {/* Uslovni prikaz dobijene pozdravne poruke sa bekenda */}
        {greeting && (
          <p className="result" role="status" aria-live="polite">
            {greeting}
          </p>
        )}
      </section>

      <UsersTable />
    </main>
  );
}
