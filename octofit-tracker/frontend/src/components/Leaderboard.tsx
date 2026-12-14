import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  rank?: unknown;
  teamName: unknown;
  totalPoints: unknown;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard: result }) => {
        if (active) setLeaderboard(result);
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
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {error && <p className="alert alert-danger" role="alert">Unable to load data: {error}</p>}
        {!error && leaderboard === null && <p role="status">Loading leaderboard...</p>}
        {!error && leaderboard !== null && leaderboard.length === 0 && <p>No leaderboard rankings or scores.</p>}
        {!error && leaderboard !== null && leaderboard.length > 0 && (
          <ul className="list-group">
            {leaderboard.map((entry, index) => (
              <li className="list-group-item" key={index}>
                {entry.rank ? `#${String(entry.rank)} ` : ''}{String(entry.teamName)} - {String(entry.totalPoints)} points
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
