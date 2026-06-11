import { FormEvent, useState } from 'react';
import { api } from '../api/client';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Field, FormGrid, SelectField } from '../components/Form';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { Owner, User, UserRole } from '../types';
import { roleLabel } from '../utils/format';

export function UsersPage() {
  const users = useApiResource<User[]>('/users');
  const owners = useApiResource<Owner[]>('/owners');
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ username: '', password: '', role: 'viewer' as UserRole, ownerId: '' });

  function openCreate() {
    setMessage(null);
    setForm({ username: '', password: '', role: 'viewer', ownerId: '' });
    setModalOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      await api.post('/users', {
        username: form.username,
        password: form.password,
        role: form.role,
        ownerId: form.role === 'owner' ? Number(form.ownerId) : undefined,
      });
      setModalOpen(false);
      await users.reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Ошибка сохранения');
    }
  }

  async function deactivate(user: User) {
    await api.patch(`/users/${user.id}/deactivate`);
    await users.reload();
  }

  if (users.loading || owners.loading || users.error || owners.error || !users.data || !owners.data) {
    return <LoadingState error={users.error ?? owners.error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Администрирование</p>
          <h2>Пользователи</h2>
        </div>
        <Button icon="add" onClick={openCreate}>Добавить</Button>
      </div>

      <Table<User>
        rows={users.data}
        getKey={(row) => row.id}
        columns={[
          { header: 'Логин', render: (row) => row.username },
          { header: 'Роль', render: (row) => <Badge tone={row.role}>{roleLabel(row.role)}</Badge> },
          { header: 'Владелец', render: (row) => row.owner?.name ?? '' },
          { header: 'Статус', render: (row) => <Badge tone={row.isActive ? 'active' : 'inactive'}>{row.isActive ? 'Активен' : 'Отключён'}</Badge> },
          {
            header: 'Действия',
            render: (row) => (row.isActive ? <Button variant="danger" icon="block" onClick={() => deactivate(row)}>Откл.</Button> : ''),
          },
        ]}
      />

      <Modal title="Новый пользователь" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="stack" onSubmit={submit}>
          <FormGrid>
            <Field label="Логин" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} required />
            <Field label="Пароль" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
            <SelectField label="Роль" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserRole, ownerId: '' })}>
              <option value="admin">Администратор</option>
              <option value="operator">Оператор</option>
              <option value="owner">Владелец</option>
              <option value="viewer">Наблюдатель</option>
            </SelectField>
            {form.role === 'owner' ? (
              <SelectField label="Владелец" value={form.ownerId} onChange={(event) => setForm({ ...form, ownerId: event.target.value })} required>
                <option value="">Выберите</option>
                {owners.data.map((owner) => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
              </SelectField>
            ) : null}
          </FormGrid>
          {message ? <div className="state state-error">{message}</div> : null}
          <Button type="submit" icon="save">Сохранить</Button>
        </form>
      </Modal>
    </section>
  );
}
