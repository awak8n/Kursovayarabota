import { ReactNode, useState } from 'react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Field, SelectField } from '../components/Form';
import { LoadingState } from '../components/LoadingState';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { Horse, Jockey, Owner, Race, RaceResult } from '../types';
import { formatDate, formatTime } from '../utils/format';

type TopHorse = { horse: Horse; prizePlacesCount: number };
type TopJockey = { jockey: Jockey; prizePlacesCount: number };
type Hippodrome = { hippodrome: string; racesCount: number };
type OwnerStats = {
  owner: Owner | null;
  horsesCount: number;
  participationsCount: number;
  winsCount: number;
  prizePlacesCount: number;
};

export function ReportsPage() {
  const horses = useApiResource<Horse[]>('/horses');
  const jockeys = useApiResource<Jockey[]>('/jockeys');
  const owners = useApiResource<Owner[]>('/owners');
  const [date, setDate] = useState('2025-05-10');
  const [horseId, setHorseId] = useState('');
  const [jockeyId, setJockeyId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [dateFrom, setDateFrom] = useState('2025-01-01');
  const [dateTo, setDateTo] = useState('2025-12-31');
  const [error, setError] = useState<string | null>(null);
  const [prizeWinners, setPrizeWinners] = useState<RaceResult[]>([]);
  const [horseRaces, setHorseRaces] = useState<RaceResult[]>([]);
  const [jockeyRaces, setJockeyRaces] = useState<RaceResult[]>([]);
  const [topHorses, setTopHorses] = useState<TopHorse[]>([]);
  const [topJockeys, setTopJockeys] = useState<TopJockey[]>([]);
  const [hippodromes, setHippodromes] = useState<Hippodrome[]>([]);
  const [ownerStats, setOwnerStats] = useState<OwnerStats | null>(null);
  const [periodRaces, setPeriodRaces] = useState<Race[]>([]);

  async function load<T>(path: string, setter: (value: T) => void) {
    setError(null);
    try {
      setter(await api.get<T>(path));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка отчёта');
    }
  }

  if (horses.loading || jockeys.loading || owners.loading || horses.error || jockeys.error || owners.error || !horses.data || !jockeys.data || !owners.data) {
    return <LoadingState error={horses.error ?? jockeys.error ?? owners.error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Аналитика</p>
          <h2>Отчёты</h2>
        </div>
      </div>
      {error ? <div className="state state-error">{error}</div> : null}

      <div className="reports-grid">
        <ReportPanel title="Призёры на дату">
          <div className="inline-controls">
            <Field label="Дата" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <Button icon="search" onClick={() => load<RaceResult[]>(`/reports/prize-winners?date=${date}`, setPrizeWinners)}>Показать</Button>
            <Button variant="secondary" icon="download" onClick={() => api.downloadCsv(`/reports/prize-winners/export/csv?date=${date}`, 'prize-winners.csv')}>CSV</Button>
          </div>
          <ResultTable rows={prizeWinners} />
        </ReportPanel>

        <ReportPanel title="Скачки лошади">
          <div className="inline-controls">
            <SelectField label="Лошадь" value={horseId} onChange={(event) => setHorseId(event.target.value)}>
              <option value="">Выберите</option>
              {horses.data.map((horse) => <option key={horse.id} value={horse.id}>{horse.nickname}</option>)}
            </SelectField>
            <Button icon="search" onClick={() => horseId && load<RaceResult[]>(`/reports/horse-races/${horseId}`, setHorseRaces)}>Показать</Button>
          </div>
          <ResultTable rows={horseRaces} />
        </ReportPanel>

        <ReportPanel title="Скачки жокея">
          <div className="inline-controls">
            <SelectField label="Жокей" value={jockeyId} onChange={(event) => setJockeyId(event.target.value)}>
              <option value="">Выберите</option>
              {jockeys.data.map((jockey) => <option key={jockey.id} value={jockey.id}>{jockey.fullName}</option>)}
            </SelectField>
            <Button icon="search" onClick={() => jockeyId && load<RaceResult[]>(`/reports/jockey-races/${jockeyId}`, setJockeyRaces)}>Показать</Button>
          </div>
          <ResultTable rows={jockeyRaces} />
        </ReportPanel>

        <ReportPanel title="Лучшие лошади">
          <div className="inline-controls">
            <Button icon="search" onClick={() => load<TopHorse[]>('/reports/top-horses', setTopHorses)}>Показать</Button>
            <Button variant="secondary" icon="download" onClick={() => api.downloadCsv('/reports/top-horses/export/csv', 'top-horses.csv')}>CSV</Button>
          </div>
          <Table<TopHorse>
            rows={topHorses}
            getKey={(row) => row.horse.id}
            columns={[
              { header: 'Лошадь', render: (row) => row.horse.nickname },
              { header: 'Владелец', render: (row) => row.horse.owner?.name ?? '' },
              { header: 'Призовых мест', render: (row) => row.prizePlacesCount },
            ]}
          />
        </ReportPanel>

        <ReportPanel title="Лучшие жокеи">
          <div className="inline-controls">
            <Button icon="search" onClick={() => load<TopJockey[]>('/reports/top-jockeys', setTopJockeys)}>Показать</Button>
            <Button variant="secondary" icon="download" onClick={() => api.downloadCsv('/reports/top-jockeys/export/csv', 'top-jockeys.csv')}>CSV</Button>
          </div>
          <Table<TopJockey>
            rows={topJockeys}
            getKey={(row) => row.jockey.id}
            columns={[
              { header: 'Жокей', render: (row) => row.jockey.fullName },
              { header: 'Призовых мест', render: (row) => row.prizePlacesCount },
            ]}
          />
        </ReportPanel>

        <ReportPanel title="Популярные ипподромы">
          <div className="inline-controls">
            <Button icon="search" onClick={() => load<Hippodrome[]>('/reports/popular-hippodromes', setHippodromes)}>Показать</Button>
          </div>
          <Table<Hippodrome>
            rows={hippodromes}
            getKey={(row) => row.hippodrome}
            columns={[
              { header: 'Ипподром', render: (row) => row.hippodrome },
              { header: 'Скачек', render: (row) => row.racesCount },
            ]}
          />
        </ReportPanel>

        <ReportPanel title="Статистика владельца">
          <div className="inline-controls">
            <SelectField label="Владелец" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
              <option value="">Выберите</option>
              {owners.data.map((owner) => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
            </SelectField>
            <Button icon="search" onClick={() => ownerId && load<OwnerStats>(`/reports/owner-statistics/${ownerId}`, setOwnerStats)}>Показать</Button>
            <Button variant="secondary" icon="download" onClick={() => ownerId && api.downloadCsv(`/reports/owner-statistics/${ownerId}/export/csv`, 'owner-statistics.csv')}>CSV</Button>
          </div>
          {ownerStats ? (
            <div className="stats-grid small">
              <MiniStat label="Лошадей" value={ownerStats.horsesCount} />
              <MiniStat label="Участий" value={ownerStats.participationsCount} />
              <MiniStat label="Побед" value={ownerStats.winsCount} />
              <MiniStat label="Призовых" value={ownerStats.prizePlacesCount} />
            </div>
          ) : null}
        </ReportPanel>

        <ReportPanel title="Скачки за период">
          <div className="inline-controls">
            <Field label="С" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            <Field label="По" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
            <Button icon="search" onClick={() => load<Race[]>(`/reports/races-period?dateFrom=${dateFrom}&dateTo=${dateTo}`, setPeriodRaces)}>Показать</Button>
          </div>
          <Table<Race>
            rows={periodRaces}
            getKey={(row) => row.id}
            columns={[
              { header: 'Скачка', render: (row) => row.title },
              { header: 'Ипподром', render: (row) => row.hippodrome },
              { header: 'Дата', render: (row) => `${formatDate(row.raceDate)} ${formatTime(row.raceTime)}` },
              { header: 'Статус', render: (row) => row.status },
            ]}
          />
        </ReportPanel>
      </div>
    </section>
  );
}

function ReportPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel report-panel">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function ResultTable({ rows }: { rows: RaceResult[] }) {
  return (
    <Table<RaceResult>
      rows={rows}
      getKey={(row) => `${row.raceId}-${row.horseId}`}
      columns={[
        { header: 'Скачка', render: (row) => row.race.title },
        { header: 'Дата', render: (row) => formatDate(row.race.raceDate) },
        { header: 'Лошадь', render: (row) => row.horse.nickname },
        { header: 'Жокей', render: (row) => row.jockey.fullName },
        { header: 'Место', render: (row) => row.place },
      ]}
    />
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-card mini">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
