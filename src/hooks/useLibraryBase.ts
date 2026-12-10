import { useLocation } from 'react-router-dom';

export function useLibraryBase(): '/dashboard/library' | '/library' {
  const { pathname } = useLocation();
  return pathname.startsWith('/dashboard') ? '/dashboard/library' : '/library';
}
