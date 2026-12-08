import { useEffect } from 'react';

export function useAdminPageMeta(title: string) {
  useEffect(() => {
    document.title = title;

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    const created = !robotsMeta;
    const previousContent = robotsMeta?.getAttribute('content') ?? null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex';

    return () => {
      if (!robotsMeta) return;
      if (created) {
        robotsMeta.remove();
      } else if (previousContent !== null) {
        robotsMeta.content = previousContent;
      } else {
        robotsMeta.removeAttribute('content');
      }
    };
  }, [title]);
}
