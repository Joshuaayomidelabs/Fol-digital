import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'secondaryOnInk' | 'outline';
type ButtonSize = 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
    to?: undefined;
  };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    to?: undefined;
  };

type ButtonAsRouterLink = BaseProps &
  Omit<LinkProps, 'to' | 'className' | 'children'> & {
    to: string;
    href?: undefined;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsRouterLink;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--mint)] text-[var(--ink)] border border-[var(--mint)] hover:bg-[color-mix(in_srgb,var(--mint)_88%,var(--white))]',
  secondary:
    'bg-transparent text-[var(--ink)] border border-[var(--ink)] hover:bg-[var(--mint-tint)]',
  secondaryOnInk:
    'bg-transparent text-[var(--white)] border border-[var(--white)] hover:bg-[color-mix(in_srgb,var(--white)_12%,transparent)]',
  outline:
    'bg-transparent text-[var(--ink)] border border-[var(--ink)] hover:bg-[var(--mint-tint)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-5 py-2 text-[13px]',
  lg: 'min-h-[48px] px-7 py-3 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'lg',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseClasses =
    'group inline-flex items-center justify-center gap-2 rounded-full font-heading font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transform-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] [&_svg]:transition-transform [&_svg]:duration-[var(--dur-fast)] [&_svg]:ease-[var(--ease-out)] hover:[&_svg]:translate-x-1 motion-reduce:[&_svg]:transform-none';

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

  if ('to' in props && props.to !== undefined) {
    const { to, ...routerLinkProps } = props;
    return (
      <Link to={to} className={combinedClasses} {...routerLinkProps}>
        {children}
      </Link>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const { href, ...anchorProps } = props;
    return (
      <a href={href} className={combinedClasses} {...anchorProps}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={(props as ButtonAsButton).type ?? 'button'}
      className={combinedClasses}
      {...(props as ButtonAsButton)}
    >
      {children}
    </button>
  );
}
