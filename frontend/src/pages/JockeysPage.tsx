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
import { Jockey } from '../types';

export function JockeysPage() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState('true');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Jockey | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: '', age: 25 });

  const path = useMemo(() => `/jockeys${activeFilter ? `?isActive=${activeFilter}` : ''}`, [activeFilter]);
  const { data, loading, error, reload } = useApiResource<Jockey[]>(path);
  const canManage = user?.role === 'admin' || user?.role === 'operator';

  function openCreate() {
    setEditing(null);
    setMessage(null);
    setForm({ fullName: '', age: 25 });
    setModalOpen(true);
  }

  function openEdit(jockey: Jockey) {
    setEditing(jockey);
    setMessage(null);
    setForm({ fullName: jockey.fullName, age: jockey.age });
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      if (editing) {
        await api.patch(`/jockeys/${editing.id}`, form);
      } else {
        await api.post('/jockeys', form);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  async function setActive(jockey: Jockey, active: boolean) {
    await api.patch(`/jockeys/${jockey.id}/${active ? 'activate' : 'deactivate'}`);
    await reload();
  }

  if (loading || error || !data) {
    return <LoadingState error={error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Справочник</p>
          <h2>Жокеи</h2>
        </div>
        {canManage ? <Button icon="add" onClick={openCreate}>Добавить</Button> : null}
      </div>

      <div className="toolbar">
        <SelectField label="Активность" value={activeFilter} onChange={(event) => setActiveFilter(event.target.value)}>
          <option value="">Все</option>
          <option value="true">Активные</option>
          <option value="false">Неактивные</option>
        </SelectField>
      </div>

      <Table<Jockey>
        rows={data}
        getKey={(row) => row.id}
        columns={[
          { header: 'ФИО', render: (row) => row.fullName },
          { header: 'Возраст', render: (row) => row.age },
          { header: 'Статус', render: (row) => <Badge tone={row.isActive ? 'active' : 'inactive'}>{row.isActive ? 'Активен' : 'Неактивен'}</Badge> },
          {
            header: 'Действия',
            render: (row) =>
              canManage ? (
                <div className="actions">
                  <Button variant="secondary" icon="edit" onClick={() => openEdit(row)}>Изм.</Button>
                  {row.isActive ? (
                    <Button variant="danger" icon="block" onClick={() => setActive(row, false)}>Откл.</Button>
                  ) : (
                    <Button variant="secondary" icon="check_circle" onClick={() => setActive(row, true)}>Вкл.</Button>
                  )}
                </div>
              ) : (
                ''
              ),
          },
        ]}
      />

      <Modal title={editing ? 'Редактировать жокея' : 'Новый жокей'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <Field label="ФИО" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required />
            <Field label="Возраст" type="number" min="1" max="99" value={form.age} onChange={(event) => setForm({ ...form, age: Number(event.target.value) })} required />
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>
    </section>
  );
}
