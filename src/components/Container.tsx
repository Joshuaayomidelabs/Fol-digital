import type { ElementType, HTMLAttributes, ReactNode } from 'react';

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children: ReactNode;
  className?: string;
}

export function Container({
  as: Component = 'div',
  children,
  className = '',
  ...props
}: ContainerProps) {
  return (
    <Component
      className={`mx-auto w-full max-w-[1200px] px-[24px] lg:px-[40px] ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
