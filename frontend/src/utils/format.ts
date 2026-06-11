import { RaceStatus, UserRole } from '../types';

export function formatDate(value?: string | null) {
  if (!value) {
    return '';
  }
  return new Intl.DateTimeFormat('ru-RU').format(new Date(value));
}

export function formatTime(value?: string | null) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value.slice(0, 5) : date.toISOString().slice(11, 16);
}

export function formatMoney(value?: string | number | null) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount);
}

export function raceStatusLabel(status: RaceStatus) {
  return {
    planned: 'Запланирована',
    completed: 'Завершена',
    cancelled: 'Отменена',
  }[status];
}

export function roleLabel(role: UserRole) {
  return {
    admin: 'Администратор',
    operator: 'Оператор',
    owner: 'Владелец',
    viewer: 'Наблюдатель',
  }[role];
}
