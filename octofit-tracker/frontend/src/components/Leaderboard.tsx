import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="No leaderboard rankings or scores."
      renderItem={(entry) => (
        <span>{entry.rank ? `#${String(entry.rank)} ` : ''}{String(entry.teamName)} - {String(entry.totalPoints)} points</span>
      )}
    />
  );
}
