import { ButtonHTMLAttributes, PropsWithChildren } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export function Button({ children, icon, variant = 'primary', className = '', ...props }: PropsWithChildren<ButtonProps>) {
  return (
    <button className={`button button-${variant} ${className}`} {...props}>
      {icon ? <span className="material-symbols-outlined" aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
}
