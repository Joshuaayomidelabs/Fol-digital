import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'outline';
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
  };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--cream)] text-[var(--ink)] border border-[var(--cream)] hover:bg-[var(--cream-soft)] hover:border-[var(--cream-soft)]',
  outline:
    'bg-transparent text-[var(--cream)] border border-[color-mix(in_srgb,var(--cream)_40%,transparent)] hover:border-[var(--cream)] hover:bg-[var(--surface)]',
};

const sizeClasses: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    md: 'min-h-[44px] px-5 py-2 text-[13px]',
    lg: 'min-h-[48px] px-7 py-3 text-sm',
  },
  outline: {
    md: 'min-h-[44px] px-5 py-2 text-[13px]',
    lg: 'min-h-[48px] px-7 py-3 text-sm',
  },
};

export function Button({
  variant = 'primary',
  size = 'lg',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2.5 rounded-full font-sans font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-[180ms] ease-[var(--ease-editorial)] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--cream)]';

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[variant][size]} ${className}`.trim();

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
