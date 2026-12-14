import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button/Button';
import { toast } from '@/components/Toast/toastStore';
import { isAbortError } from '@/lib/apiError';

interface ShareButtonProps {
  title: string;
  text: string;
  url: string;
}

/**
 * Uses the system share sheet where there is one, otherwise copies the
 * link and says so.
 */
export function ShareButton({ title, text, url }: ShareButtonProps) {
  const { t } = useTranslation();
  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
      } catch (error) {
        if (!isAbortError(error)) toast.error(t('share.failed'));
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('share.copied'));
    } catch {
      toast.error(t('share.failed'));
    }
  };
  return (
    <Button variant="secondary" icon="share" onClick={() => void share()}>
      {t('share.button')}
    </Button>
  );
}
