import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

type ButtonAsButton = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
  };

type ButtonAsLink = CommonProps & {
  to: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  'aria-label'?: string;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#24352F] text-white border border-[#24352F] hover:bg-[#1B2924] active:translate-y-[0.5px]',
  secondary:
    'bg-white text-[#28312D] border border-[#E3E7E3] hover:bg-[#F0F2EF] hover:border-[#CFD6CF]',
  ghost:
    'bg-transparent text-[#24352F] border border-transparent hover:bg-[#E9EEEA]/70',
  danger:
    'bg-[#F5EBEB] text-[#7A3333] border border-[#E6CECE] hover:bg-[#EEDDDD]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-[8px]',
  md: 'px-4 py-2 text-sm gap-2 rounded-[8px]',
  lg: 'px-5 py-2.5 text-sm gap-2 rounded-[9px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const base =
    'inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none';
  const classes = `${base} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if ('to' in props && props.to !== undefined) {
    const { to, onClick, ...rest } = props;
    return (
      <Link to={to} onClick={onClick} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(props as ButtonAsButton)}>
      {children}
    </button>
  );
}
