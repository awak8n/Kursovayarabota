import { Badge } from '../components/Badge';
import { LoadingState } from '../components/LoadingState';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { DashboardData, RaceResult } from '../types';
import { formatDate, formatTime, raceStatusLabel } from '../utils/format';

export function DashboardPage() {
  const { data, loading, error } = useApiResource<DashboardData>('/reports/dashboard');

  if (loading || error || !data) {
    return <LoadingState error={error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Сводка</p>
          <h2>Главная</h2>
        </div>
      </div>

      <div className="stats-grid">
        <Stat icon="emoji_events" label="Завершённые скачки" value={data.completedRacesCount} />
        <Stat icon="event" label="Запланированные" value={data.plannedRacesCount} />
        <Stat icon="workspace_premium" label="Активные лошади" value={data.activeHorsesCount} />
        <Stat icon="sports" label="Активные жокеи" value={data.activeJockeysCount} />
        <Stat icon="groups" label="Владельцы" value={data.ownersCount} />
      </div>

      <div className="content-grid">
        <section className="panel">
          <h3>Последние результаты</h3>
          <Table<RaceResult>
            rows={data.latestResults}
            getKey={(row) => `${row.raceId}-${row.horseId}`}
            columns={[
              { header: 'Скачка', render: (row) => row.race.title },
              { header: 'Дата', render: (row) => `${formatDate(row.race.raceDate)} ${formatTime(row.race.raceTime)}` },
              { header: 'Лошадь', render: (row) => row.horse.nickname },
              { header: 'Жокей', render: (row) => row.jockey.fullName },
              { header: 'Место', render: (row) => <Badge tone={row.place <= 3 ? 'completed' : 'planned'}>{row.place}</Badge> },
            ]}
          />
        </section>

        <section className="panel">
          <h3>Топ призёров</h3>
          <div className="ranking-list">
            {data.topHorses.map((item) => (
              <div key={item.horse.id} className="ranking-item">
                <span className="material-symbols-outlined">workspace_premium</span>
                <div>
                  <strong>{item.horse.nickname}</strong>
                  <span>{item.horse.owner?.name}</span>
                </div>
                <Badge tone="completed">{item.prizePlacesCount}</Badge>
              </div>
            ))}
            {data.topJockeys.map((item) => (
              <div key={item.jockey.id} className="ranking-item">
                <span className="material-symbols-outlined">sports</span>
                <div>
                  <strong>{item.jockey.fullName}</strong>
                  <span>Жокей</span>
                </div>
                <Badge tone="completed">{item.prizePlacesCount}</Badge>
              </div>
            ))}
          </div>
          <h3>Популярные ипподромы</h3>
          <div className="ranking-list compact">
            {data.popularHippodromes.map((item) => (
              <div key={item.hippodrome} className="ranking-item">
                <span className="material-symbols-outlined">location_on</span>
                <div>
                  <strong>{item.hippodrome}</strong>
                  <span>{item.racesCount} completed</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div className="stat-card">
      <span className="material-symbols-outlined">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
