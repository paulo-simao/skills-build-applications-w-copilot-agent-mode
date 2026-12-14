import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title: unknown;
  reason?: unknown;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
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
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {error && <p className="alert alert-danger" role="alert">Unable to load data: {error}</p>}
        {!error && suggestions === null && <p role="status">Loading workout suggestions...</p>}
        {!error && suggestions !== null && suggestions.length === 0 && <p>No workout suggestions.</p>}
        {!error && suggestions !== null && suggestions.length > 0 && (
          <ul className="list-group">
            {suggestions.map((suggestion, index) => (
              <li className="list-group-item" key={index}>
                <strong>{String(suggestion.title)}</strong>{suggestion.reason ? ` - ${String(suggestion.reason)}` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
