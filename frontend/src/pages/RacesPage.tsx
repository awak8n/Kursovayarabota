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
import { Race, RaceStatus } from '../types';
import { formatDate, formatMoney, formatTime, raceStatusLabel } from '../utils/format';

const emptyRace = {
  title: '',
  hippodrome: '',
  raceDate: '',
  raceTime: '',
  prizeAmount: 0,
  status: 'planned' as RaceStatus,
};

export function RacesPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Race | null>(null);
  const [form, setForm] = useState(emptyRace);
  const [message, setMessage] = useState<string | null>(null);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (date) params.set('date', date);
    return `/races${params.size ? `?${params}` : ''}`;
  }, [date, status]);
  const { data, loading, error, reload } = useApiResource<Race[]>(path);
  const canManage = user?.role === 'admin' || user?.role === 'operator';

  function openCreate() {
    setEditing(null);
    setForm(emptyRace);
    setMessage(null);
    setModalOpen(true);
  }

  function openEdit(race: Race) {
    setEditing(race);
    setForm({
      title: race.title,
      hippodrome: race.hippodrome,
      raceDate: race.raceDate.slice(0, 10),
      raceTime: formatTime(race.raceTime),
      prizeAmount: Number(race.prizeAmount),
      status: race.status,
    });
    setMessage(null);
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      if (editing) {
        await api.patch(`/races/${editing.id}`, form);
      } else {
        await api.post('/races', form);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  async function changeStatus(race: Race, nextStatus: RaceStatus) {
    await api.patch(`/races/${race.id}/status`, { status: nextStatus });
    await reload();
  }

  if (loading || error || !data) {
    return <LoadingState error={error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Календарь</p>
          <h2>Скачки</h2>
        </div>
        {canManage ? <Button icon="add" onClick={openCreate}>Добавить</Button> : null}
      </div>

      <div className="toolbar">
        <SelectField label="Статус" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Все</option>
          <option value="planned">Запланирована</option>
          <option value="completed">Завершена</option>
          <option value="cancelled">Отменена</option>
        </SelectField>
        <Field label="Дата" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </div>

      <Table<Race>
        rows={data}
        getKey={(row) => row.id}
        columns={[
          { header: 'Название', render: (row) => row.title },
          { header: 'Ипподром', render: (row) => row.hippodrome },
          { header: 'Дата', render: (row) => `${formatDate(row.raceDate)} ${formatTime(row.raceTime)}` },
          { header: 'Призовой фонд', render: (row) => formatMoney(row.prizeAmount) },
          { header: 'Статус', render: (row) => <Badge tone={row.status}>{raceStatusLabel(row.status)}</Badge> },
          {
            header: 'Действия',
            render: (row) =>
              canManage ? (
                <div className="actions">
                  <Button variant="secondary" icon="edit" onClick={() => openEdit(row)}>Изм.</Button>
                  <select value={row.status} onChange={(event) => changeStatus(row, event.target.value as RaceStatus)}>
                    <option value="planned">planned</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              ) : (
                ''
              ),
          },
        ]}
      />

      <Modal title={editing ? 'Редактировать скачку' : 'Новая скачка'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <Field label="Название" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            <Field
              label="Ипподром"
              value={form.hippodrome}
              onChange={(event) => setForm({ ...form, hippodrome: event.target.value })}
              required
            />
            <Field
              label="Дата"
              type="date"
              value={form.raceDate}
              onChange={(event) => setForm({ ...form, raceDate: event.target.value })}
              required
            />
            <Field
              label="Время"
              type="time"
              value={form.raceTime}
              onChange={(event) => setForm({ ...form, raceTime: event.target.value })}
              required
            />
            <Field
              label="Призовой фонд"
              type="number"
              min="0"
              value={form.prizeAmount}
              onChange={(event) => setForm({ ...form, prizeAmount: Number(event.target.value) })}
              required
            />
            <SelectField label="Статус" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as RaceStatus })}>
              <option value="planned">Запланирована</option>
              <option value="completed">Завершена</option>
              <option value="cancelled">Отменена</option>
            </SelectField>
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>
    </section>
  );
}
