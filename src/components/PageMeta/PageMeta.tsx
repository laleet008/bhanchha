import { useTranslation } from 'react-i18next';

interface PageMetaProps {
  title: string;
  description?: string;
  /** Path used for the canonical and Open Graph URL. */
  path?: string;
}

const SITE_URL = 'https://bhanchha.netlify.app';

/**
 * Per-page document metadata. React 19 hoists <title>, <meta> and <link>
 * rendered anywhere in the tree into <head>.
 */
export function PageMeta({ title, description, path }: PageMetaProps) {
  const { t } = useTranslation();
  const appName = t('app.name');
  const fullTitle = title === appName ? title : `${title} · ${appName}`;
  const summary = description ?? t('app.tagline');
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={summary} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={summary} />
      <meta property="og:type" content="website" />
      {path !== undefined && (
        <>
          <meta property="og:url" content={`${SITE_URL}${path}`} />
          <link rel="canonical" href={`${SITE_URL}${path}`} />
        </>
      )}
    </>
  );
}
