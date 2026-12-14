import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name: unknown;
  members?: unknown;
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => {
        if (active) setTeams(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Unknown error');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {error && <p className="alert alert-danger" role="alert">Unable to load data: {error}</p>}
        {!error && teams === null && <p role="status">Loading teams...</p>}
        {!error && teams !== null && teams.length === 0 && <p>No teams found.</p>}
        {!error && teams !== null && teams.length > 0 && (
          <ul className="list-group">
            {teams.map((team, index) => (
              <li className="list-group-item" key={index}>
                {String(team.name)}{Array.isArray(team.members) ? ` - ${team.members.join(', ')}` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
