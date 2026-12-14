import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button/Button';
import { ToggleChip } from '@/components/Chip/Chip';
import { Checkbox } from '@/components/Field/Field';
import { PageMeta } from '@/components/PageMeta/PageMeta';
import { Segmented } from '@/components/Segmented/Segmented';
import { toast } from '@/components/Toast/toastStore';
import {
  THEMES,
  UNIT_SYSTEMS,
  useSettingsStore,
} from '@/features/settings/settingsStore';
import { DIETS, LANGUAGES } from '@shared/domain';
import page from './Page.module.css';
import styles from './SettingsPage.module.css';

const LANGUAGE_NAMES = { en: 'English', ne: 'नेपाली', hi: 'हिन्दी' } as const;
const THEME_ICONS = { system: 'sparkle', light: 'sun', dark: 'moon' } as const;

export default function SettingsPage() {
  const { t } = useTranslation();
  const settings = useSettingsStore();

  return (
    <div className={`container ${page.page}`}>
      <PageMeta
        title={t('settings.title')}
        description={t('settings.lede')}
        path="/settings"
      />
      <header className={page.header}>
        <h1 className={page.title}>{t('settings.title')}</h1>
        <p className={page.lede}>{t('settings.lede')}</p>
      </header>

      <div className={styles.grid}>
        <section className={`${page.card} ${styles.section}`}>
          <h2>{t('settings.appearance')}</h2>
          <Segmented
            legend={t('settings.theme')}
            value={settings.theme}
            onChange={settings.setTheme}
            options={THEMES.map((theme) => ({
              value: theme,
              label: t(`settings.themes.${theme}`),
              icon: THEME_ICONS[theme],
            }))}
          />
        </section>

        <section className={`${page.card} ${styles.section}`}>
          <h2>{t('settings.language')}</h2>
          <Segmented
            legend={t('settings.interfaceLanguage')}
            value={settings.language}
            onChange={settings.setLanguage}
            options={LANGUAGES.map((language) => ({
              value: language,
              label: <span lang={language}>{LANGUAGE_NAMES[language]}</span>,
            }))}
          />
          <p className={styles.help}>{t('settings.languageHelp')}</p>
        </section>

        <section className={`${page.card} ${styles.section}`}>
          <h2>{t('settings.units')}</h2>
          <Segmented
            legend={t('settings.measurementSystem')}
            value={settings.units}
            onChange={settings.setUnits}
            options={UNIT_SYSTEMS.map((units) => ({
              value: units,
              label: t(`settings.unitSystems.${units}`),
            }))}
          />
          <p className={styles.help}>{t('settings.unitsHelp')}</p>
        </section>

        <section
          className={`${page.card} ${styles.section}`}
          aria-labelledby="diet-heading"
        >
          <h2 id="diet-heading">{t('settings.diets')}</h2>
          <p className={styles.help}>{t('settings.dietsHelp')}</p>
          <div
            className={styles.chips}
            role="group"
            aria-labelledby="diet-heading"
          >
            {DIETS.map((diet) => (
              <ToggleChip
                key={diet}
                pressed={settings.diets.includes(diet)}
                onChange={() => settings.toggleDiet(diet)}
              >
                {t(`diet.${diet}`)}
              </ToggleChip>
            ))}
          </div>
          <Checkbox
            label={t('settings.applyDiets')}
            checked={settings.applyDietsToSearch}
            onChange={(event) =>
              settings.setApplyDietsToSearch(event.target.checked)
            }
          />
        </section>

        <div>
          <Button
            variant="danger"
            icon="reset"
            onClick={() => {
              settings.reset();
              toast.info(t('settings.resetDone'));
            }}
          >
            {t('settings.reset')}
          </Button>
        </div>
      </div>
    </div>
  );
}
