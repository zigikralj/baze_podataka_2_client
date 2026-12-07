// Uvoz React hook-ova za jedinstveni ID i upravljanje stanjem komponente
import { useId, useState } from 'react';
import { API_BASE_URL } from '../config';

// Pomoćna asinhrona funkcija koja preuzima niz korisnika sa /users endpointa
async function fetchUsers() {
  const response = await fetch(`${API_BASE_URL}/users`);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();

  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data.users)) {
    return data.users;
  }

  throw new Error('Unexpected response format from /users endpoint.');
}

// Komponenta koja učitava i prikazuje tabelu korisnika (ime i email)
export default function UsersTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const captionId = useId();

  // Obrada klika na dugme za učitavanje korisnika
  const handleLoadUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const loadedUsers = await fetchUsers();
      setUsers(loadedUsers);
      setHasLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Users</h2>

      {/* Dugme za učitavanje korisnika neposredno iznad tabele */}
      <button type="button" onClick={handleLoadUsers} disabled={loading}>
        {loading ? 'Loading...' : 'Load users'}
      </button>

      {/* Prikaz greške ukoliko zahtev ne uspe */}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {/* Pristupačan, responzivan omotač tabele */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="table-wrapper"
      >
        <table className="users-table">
          <caption id={captionId} className="sr-only">
            Users directory
          </caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((user, index) => (
                <tr key={user.id ?? user._id ?? (user.email ? `${user.email}-${index}` : index)}>
                  <th scope="row">{user.name ?? ''}</th>
                  <td>{user.email ?? ''}</td>
                </tr>
              ))
            ) : (
              <tr className="table-empty-row">
                <td colSpan={2} className="table-empty">
                  {hasLoaded ? 'No users found.' : 'Click "Load users" to fetch users.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
