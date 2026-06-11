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
import { Horse, Owner } from '../types';

interface HorseForm {
  nickname: string;
  color: string;
  age: number;
  birthPlace: string;
  stableLocation: string;
  ownerId: number;
}

export function HorsesPage() {
  const { user } = useAuth();
  const [ownerFilter, setOwnerFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('true');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Horse | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const owners = useApiResource<Owner[]>('/owners');
  const path = useMemo(() => {
    const params = new URLSearchParams();
    if (ownerFilter) params.set('ownerId', ownerFilter);
    if (activeFilter) params.set('isActive', activeFilter);
    return `/horses${params.size ? `?${params}` : ''}`;
  }, [activeFilter, ownerFilter]);
  const { data, loading, error, reload } = useApiResource<Horse[]>(path);
  const canManage = user?.role === 'admin' || user?.role === 'operator' || user?.role === 'owner';

  const [form, setForm] = useState<HorseForm>({
    nickname: '',
    color: '',
    age: 3,
    birthPlace: '',
    stableLocation: '',
    ownerId: user?.ownerId ?? 0,
  });

  function openCreate() {
    setEditing(null);
    setMessage(null);
    setForm({
      nickname: '',
      color: '',
      age: 3,
      birthPlace: '',
      stableLocation: '',
      ownerId: user?.ownerId ?? owners.data?.[0]?.id ?? 0,
    });
    setModalOpen(true);
  }

  function openEdit(horse: Horse) {
    setEditing(horse);
    setMessage(null);
    setForm({
      nickname: horse.nickname,
      color: horse.color,
      age: horse.age,
      birthPlace: horse.birthPlace ?? '',
      stableLocation: horse.stableLocation ?? '',
      ownerId: horse.ownerId,
    });
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    const payload = {
      ...form,
      birthPlace: form.birthPlace || undefined,
      stableLocation: form.stableLocation || undefined,
    };

    try {
      if (editing) {
        await api.patch(`/horses/${editing.id}`, payload);
      } else {
        await api.post('/horses', payload);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  async function softDelete(id: number) {
    await api.patch(`/horses/${id}/soft-delete`);
    await reload();
  }

  async function restore(id: number) {
    await api.patch(`/horses/${id}/restore`);
    await reload();
  }

  if (loading || error || !data || owners.loading || owners.error || !owners.data) {
    return <LoadingState error={error ?? owners.error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Справочник</p>
          <h2>Лошади</h2>
        </div>
        {canManage ? <Button icon="add" onClick={openCreate}>Добавить</Button> : null}
      </div>

      <div className="toolbar">
        <SelectField label="Владелец" value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
          <option value="">Все</option>
          {owners.data.map((owner) => (
            <option key={owner.id} value={owner.id}>{owner.name}</option>
          ))}
        </SelectField>
        <SelectField label="Активность" value={activeFilter} onChange={(event) => setActiveFilter(event.target.value)}>
          <option value="">Все</option>
          <option value="true">Активные</option>
          <option value="false">Удалённые</option>
        </SelectField>
      </div>

      <Table<Horse>
        rows={data}
        getKey={(row) => row.id}
        columns={[
          { header: 'Кличка', render: (row) => row.nickname },
          { header: 'Масть', render: (row) => row.color },
          { header: 'Возраст', render: (row) => row.age },
          { header: 'Владелец', render: (row) => row.owner?.name ?? row.ownerId },
          { header: 'Статус', render: (row) => <Badge tone={row.isActive ? 'active' : 'inactive'}>{row.isActive ? 'Активна' : 'Удалена'}</Badge> },
          {
            header: 'Действия',
            render: (row) =>
              canManage ? (
                <div className="actions">
                  <Button variant="secondary" icon="edit" onClick={() => openEdit(row)}>Изм.</Button>
                  {row.isActive ? (
                    <Button variant="danger" icon="delete" onClick={() => softDelete(row.id)}>Удалить</Button>
                  ) : (
                    <Button variant="secondary" icon="restore" onClick={() => restore(row.id)}>Вернуть</Button>
                  )}
                </div>
              ) : (
                ''
              ),
          },
        ]}
      />

      <Modal title={editing ? 'Редактировать лошадь' : 'Новая лошадь'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <Field label="Кличка" value={form.nickname} onChange={(event) => setForm({ ...form, nickname: event.target.value })} required />
            <Field label="Масть" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} required />
            <Field label="Возраст" type="number" min="1" max="49" value={form.age} onChange={(event) => setForm({ ...form, age: Number(event.target.value) })} required />
            <Field label="Место рождения" value={form.birthPlace} onChange={(event) => setForm({ ...form, birthPlace: event.target.value })} />
            <Field label="Конюшня" value={form.stableLocation} onChange={(event) => setForm({ ...form, stableLocation: event.target.value })} />
            <SelectField
              label="Владелец"
              value={form.ownerId}
              onChange={(event) => setForm({ ...form, ownerId: Number(event.target.value) })}
              required
              disabled={user?.role === 'owner'}
            >
              <option value="">Выберите владельца</option>
              {owners.data.map((owner) => (
                <option key={owner.id} value={owner.id}>{owner.name}</option>
              ))}
            </SelectField>
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>
    </section>
  );
}
