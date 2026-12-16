import { useEffect, useState } from 'react';
import { getUserInitials } from '../lib/avatar';

interface UserAvatarProps {
  src: string | null;
  name?: string | null;
  email?: string | null;
  size: 32 | 56 | 96;
  alt?: string;
  decorative?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<UserAvatarProps['size'], string> = {
  32: 'h-8 w-8 text-[12px]',
  56: 'h-14 w-14 text-[18px]',
  96: 'h-24 w-24 text-[28px]',
};

export function UserAvatar({
  src,
  name,
  email,
  size,
  alt = 'Your profile photo',
  decorative = false,
  className = '',
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  const initials = getUserInitials(name, email);
  const showImage = Boolean(src) && !imageFailed;
  const sizeClass = SIZE_CLASSES[size];

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={decorative ? '' : alt}
        aria-hidden={decorative ? true : undefined}
        width={size}
        height={size}
        onError={() => setImageFailed(true)}
        referrerPolicy="no-referrer"
        className={`${sizeClass} shrink-0 rounded-full object-cover bg-[var(--mint-tint)] select-none ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : alt}
      role={decorative ? undefined : 'img'}
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--mint-tint)] font-heading font-bold tracking-[-0.01em] text-[var(--mint-deep)] select-none ${className}`}
    >
      {initials}
    </span>
  );
}
