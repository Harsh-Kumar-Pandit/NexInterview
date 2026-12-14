import { ActivityIcon, HistoryIcon, TrophyIcon } from "lucide-react";
import "./StatsCards.css";

const stats = [
  { key: "active",    label: "Active Sessions",     cls: "sc-card--green",  Icon: ActivityIcon },
  { key: "recent",    label: "Past Sessions",        cls: "sc-card--cyan",   Icon: HistoryIcon },
  { key: "readiness", label: "Interview Readiness",  cls: "sc-card--violet", Icon: TrophyIcon },
];

function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  const values = {
    active:    activeSessionsCount,
    recent:    recentSessionsCount,
    readiness: `${Math.min(98, 68 + recentSessionsCount * 4)}%`,
  };
  return (
    <div className="sc-grid">
      {stats.map((item) => (
        <article key={item.key} className={`sc-card ${item.cls}`}>
          <div className="sc-head">
            <div>
              <p className="sc-label">{item.label}</p>
              <p className="sc-val">{values[item.key]}</p>
            </div>
            <div className="sc-icon"><item.Icon size={20} /></div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default StatsCards;