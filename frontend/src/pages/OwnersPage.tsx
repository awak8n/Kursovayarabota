import { FormEvent, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/Button';
import { Field, FormGrid, SelectField } from '../components/Form';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { Owner, OwnerType } from '../types';

export function OwnersPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApiResource<Owner[]>('/owners');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Owner | null>(null);
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', type: 'person' as OwnerType, email: '', phone: '' });
  const canManage = user?.role === 'admin' || user?.role === 'operator';

  function openCreate() {
    setEditing(null);
    setMessage(null);
    setForm({ name: '', type: 'person', email: '', phone: '' });
    setModalOpen(true);
  }

  function openEdit(owner: Owner) {
    setEditing(owner);
    setMessage(null);
    setForm({ name: owner.name, type: owner.type, email: owner.email ?? '', phone: owner.phone ?? '' });
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    const payload = { ...form, email: form.email || undefined, phone: form.phone || undefined };

    try {
      if (editing) {
        await api.patch(`/owners/${editing.id}`, payload);
      } else {
        await api.post('/owners', payload);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  if (loading || error || !data) {
    return <LoadingState error={error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Контрагенты</p>
          <h2>Владельцы</h2>
        </div>
        {canManage ? <Button icon="add" onClick={openCreate}>Добавить</Button> : null}
      </div>

      <Table<Owner>
        rows={data}
        getKey={(row) => row.id}
        columns={[
          { header: 'Имя', render: (row) => row.name },
          { header: 'Тип', render: (row) => (row.type === 'person' ? 'Физлицо' : 'Организация') },
          { header: 'Email', render: (row) => row.email ?? '' },
          { header: 'Телефон', render: (row) => row.phone ?? '' },
          { header: 'Лошадей', render: (row) => row.horses?.length ?? 0 },
          {
            header: 'Действия',
            render: (row) => (
              <div className="actions">
                <Button variant="secondary" icon="visibility" onClick={() => setSelectedOwner(row)}>Лошади</Button>
                {canManage ? <Button variant="secondary" icon="edit" onClick={() => openEdit(row)}>Изм.</Button> : null}
              </div>
            ),
          },
        ]}
      />

      <Modal title={editing ? 'Редактировать владельца' : 'Новый владелец'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <Field label="Имя" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <SelectField label="Тип" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as OwnerType })}>
              <option value="person">Физлицо</option>
              <option value="organization">Организация</option>
            </SelectField>
            <Field label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Field label="Телефон" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>

      <Modal title={selectedOwner?.name ?? 'Лошади владельца'} open={Boolean(selectedOwner)} onClose={() => setSelectedOwner(null)}>
        <div className="mini-list">
          {selectedOwner?.horses?.length ? (
            selectedOwner.horses.map((horse) => (
              <div key={horse.id} className="mini-list-row">
                <strong>{horse.nickname}</strong>
                <span>{horse.color}, {horse.age} лет</span>
              </div>
            ))
          ) : (
            <div className="state">У владельца пока нет лошадей.</div>
          )}
        </div>
      </Modal>
    </section>
  );
}
