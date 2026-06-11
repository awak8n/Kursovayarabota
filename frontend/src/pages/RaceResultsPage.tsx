import { FormEvent, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Field, FormGrid, SelectField } from '../components/Form';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { Horse, Jockey, Race, RaceResult } from '../types';
import { formatDate, formatTime } from '../utils/format';

export function RaceResultsPage() {
  const { user } = useAuth();
  const [raceFilter, setRaceFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RaceResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ raceId: 0, horseId: 0, jockeyId: 0, place: 1 });

  const path = useMemo(() => `/race-results${raceFilter ? `?raceId=${raceFilter}` : ''}`, [raceFilter]);
  const results = useApiResource<RaceResult[]>(path);
  const races = useApiResource<Race[]>('/races');
  const horses = useApiResource<Horse[]>('/horses?isActive=true');
  const jockeys = useApiResource<Jockey[]>('/jockeys?isActive=true');
  const canCreate = user?.role === 'admin' || user?.role === 'operator';
  const canEdit = user?.role === 'admin';

  function openCreate() {
    setEditing(null);
    setMessage(null);
    setForm({
      raceId: Number(raceFilter) || races.data?.find((race) => race.status === 'completed')?.id || 0,
      horseId: horses.data?.[0]?.id ?? 0,
      jockeyId: jockeys.data?.[0]?.id ?? 0,
      place: 1,
    });
    setModalOpen(true);
  }

  function openEdit(result: RaceResult) {
    setEditing(result);
    setMessage(null);
    setForm({ raceId: result.raceId, horseId: result.horseId, jockeyId: result.jockeyId, place: result.place });
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      if (editing) {
        await api.patch(`/race-results/${editing.raceId}/${editing.horseId}`, {
          jockeyId: form.jockeyId,
          place: form.place,
        });
      } else {
        await api.post('/race-results', form);
      }
      setModalOpen(false);
      await results.reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  if (
    results.loading ||
    races.loading ||
    horses.loading ||
    jockeys.loading ||
    results.error ||
    races.error ||
    horses.error ||
    jockeys.error ||
    !results.data ||
    !races.data ||
    !horses.data ||
    !jockeys.data
  ) {
    return <LoadingState error={results.error ?? races.error ?? horses.error ?? jockeys.error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Финишные протоколы</p>
          <h2>Результаты</h2>
        </div>
        {canCreate ? <Button icon="add" onClick={openCreate}>Добавить</Button> : null}
      </div>

      <div className="toolbar">
        <SelectField label="Скачка" value={raceFilter} onChange={(event) => setRaceFilter(event.target.value)}>
          <option value="">Все</option>
          {races.data.map((race) => (
            <option key={race.id} value={race.id}>{race.title}</option>
          ))}
        </SelectField>
      </div>

      <Table<RaceResult>
        rows={results.data}
        getKey={(row) => `${row.raceId}-${row.horseId}`}
        columns={[
          { header: 'Скачка', render: (row) => row.race.title },
          { header: 'Дата', render: (row) => `${formatDate(row.race.raceDate)} ${formatTime(row.race.raceTime)}` },
          { header: 'Лошадь', render: (row) => row.horse.nickname },
          { header: 'Жокей', render: (row) => row.jockey.fullName },
          { header: 'Место', render: (row) => <Badge tone={row.place <= 3 ? 'completed' : 'planned'}>{row.place}</Badge> },
          {
            header: 'Действия',
            render: (row) => (canEdit ? <Button variant="secondary" icon="edit" onClick={() => openEdit(row)}>Изм.</Button> : ''),
          },
        ]}
      />

      <Modal title={editing ? 'Редактировать результат' : 'Новый результат'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <SelectField
              label="Скачка"
              value={form.raceId}
              onChange={(event) => setForm({ ...form, raceId: Number(event.target.value) })}
              disabled={Boolean(editing)}
              required
            >
              <option value="">Выберите скачку</option>
              {races.data.map((race) => (
                <option key={race.id} value={race.id}>{race.title}</option>
              ))}
            </SelectField>
            <SelectField
              label="Лошадь"
              value={form.horseId}
              onChange={(event) => setForm({ ...form, horseId: Number(event.target.value) })}
              disabled={Boolean(editing)}
              required
            >
              <option value="">Выберите лошадь</option>
              {horses.data.map((horse) => (
                <option key={horse.id} value={horse.id}>{horse.nickname}</option>
              ))}
            </SelectField>
            <SelectField label="Жокей" value={form.jockeyId} onChange={(event) => setForm({ ...form, jockeyId: Number(event.target.value) })} required>
              <option value="">Выберите жокея</option>
              {jockeys.data.map((jockey) => (
                <option key={jockey.id} value={jockey.id}>{jockey.fullName}</option>
              ))}
            </SelectField>
            <Field label="Место" type="number" min="1" value={form.place} onChange={(event) => setForm({ ...form, place: Number(event.target.value) })} required />
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>
    </section>
  );
}
