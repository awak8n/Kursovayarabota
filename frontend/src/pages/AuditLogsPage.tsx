import { useState } from 'react';
import { Field } from '../components/Form';
import { LoadingState } from '../components/LoadingState';
import { Table } from '../components/Table';
import { useApiResource } from '../hooks/useApiResource';
import { AuditLog } from '../types';
import { formatDate, formatTime } from '../utils/format';

export function AuditLogsPage() {
  const [entityType, setEntityType] = useState('');
  const [userId, setUserId] = useState('');
  const path = entityType
    ? `/audit-logs/entity/${encodeURIComponent(entityType)}`
    : userId
      ? `/audit-logs/user/${userId}`
      : '/audit-logs';
  const { data, loading, error } = useApiResource<AuditLog[]>(path);

  if (loading || error || !data) {
    return <LoadingState error={error} />;
  }

  return (
    <section className="page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Аудит</p>
          <h2>Журнал действий</h2>
        </div>
      </div>

      <div className="toolbar">
        <Field label="Тип сущности" value={entityType} onChange={(event) => { setEntityType(event.target.value); setUserId(''); }} placeholder="horse, race, user" />
        <Field label="ID пользователя" type="number" value={userId} onChange={(event) => { setUserId(event.target.value); setEntityType(''); }} />
      </div>

      <Table<AuditLog>
        rows={data}
        getKey={(row) => row.id}
        columns={[
          { header: 'Дата', render: (row) => `${formatDate(row.createdAt)} ${formatTime(row.createdAt)}` },
          { header: 'Пользователь', render: (row) => row.user?.username ?? row.userId ?? '' },
          { header: 'Действие', render: (row) => row.action },
          { header: 'Сущность', render: (row) => `${row.entityType} ${row.entityId ?? ''}` },
          { header: 'Детали', render: (row) => JSON.stringify(row.details ?? {}) },
        ]}
      />
    </section>
  );
}
