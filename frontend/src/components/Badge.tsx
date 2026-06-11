import { PropsWithChildren } from 'react';
import { RaceStatus } from '../types';

interface BadgeProps {
  tone?: RaceStatus | 'active' | 'inactive' | 'admin' | 'operator' | 'owner' | 'viewer';
}

export function Badge({ children, tone = 'active' }: PropsWithChildren<BadgeProps>) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
