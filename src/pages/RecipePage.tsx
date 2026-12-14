import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import type { RecipeResponse } from '@shared/api/responses';
import { Badge } from '@/components/Chip/Chip';
import { Button, ButtonLink } from '@/components/Button/Button';
import { PageMeta } from '@/components/PageMeta/PageMeta';
import { RecipeArt } from '@/components/RecipeArt/RecipeArt';
import { RecipeCard } from '@/components/RecipeCard/RecipeCard';
import { RecipeGrid } from '@/components/RecipeGrid/RecipeGrid';
import { Skeleton, SkeletonText } from '@/components/Skeleton/Skeleton';
import {
  EmptyState,
  ErrorState,
  OfflineState,
} from '@/components/States/States';
import { IngredientList } from '@/features/recipe/IngredientList';
import { MethodSteps } from '@/features/recipe/MethodSteps';
import { NutritionPanel } from '@/features/recipe/NutritionPanel';
import { RecipeFacts } from '@/features/recipe/RecipeFacts';
import { RecipeJsonLd } from '@/features/recipe/RecipeJsonLd';
import { ShareButton } from '@/features/recipe/ShareButton';
import { useServings } from '@/features/recipe/useServings';
import { searchHref } from '@/features/search/useSearchState';
import { isNotFound } from '@/lib/apiError';
import { queries } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';
import { useOnlineStatus } from '@/lib/useOnlineStatus';
import page from './Page.module.css';
import styles from './RecipePage.module.css';

export default function RecipePage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const online = useOnlineStatus();
  const result = useQuery(queries.recipe(id));

  if (result.data) return <RecipeView data={result.data} />;

  if (result.isError) {
    if (isNotFound(result.error)) {
      return (
        <div className="container">
          <PageMeta title={t('recipe.notFoundTitle')} />
          <EmptyState
            icon="pot"
            title={t('recipe.notFoundTitle')}
            message={t('recipe.notFoundMessage')}
            actions={
              <ButtonLink to="/search" icon="search">
                {t('notFound.search')}
              </ButtonLink>
            }
          />
        </div>
      );
    }
    return (
      <div className="container">
        <PageMeta title={t('state.errorTitle')} />
        {online ? (
          <ErrorState
            error={result.error}
            onRetry={() => void result.refetch()}
          />
        ) : (
          <OfflineState />
        )}
      </div>
    );
  }

  return (
    <div
      className={`container ${styles.recipe}`}
      role="status"
      aria-label={t('state.loading')}
    >
      <div className={styles.hero} aria-hidden="true">
        <div className={styles.intro}>
          <Skeleton width="30%" variant="text" />
          <Skeleton width="70%" height="2.75rem" variant="text" />
          <SkeletonText lines={3} />
        </div>
        <Skeleton className={styles.art} variant="block" />
      </div>
    </div>
  );
}

function RecipeView({ data }: { data: RecipeResponse }) {
  const { t } = useTranslation();
  const { recipe, similar, substitutions } = data;
  const [servings, setServings] = useServings(recipe.servings);
  const path = `/recipe/${recipe.id}`;

  return (
    <article className={`container ${styles.recipe}`}>
      <PageMeta
        title={recipe.name.en}
        description={recipe.description}
        path={path}
      />
      <RecipeJsonLd recipe={recipe} />

      <header className={styles.hero}>
        <div className={styles.intro}>
          <p className={page.eyebrow}>
            <Link to={searchHref({ cuisines: [recipe.cuisine] })}>
              {t(`cuisine.${recipe.cuisine}`)}
            </Link>{' '}
            · {t(`region.${recipe.region}`)}
          </p>
          <h1 className={styles.title}>{recipe.name.en}</h1>
          {recipe.name.native !== recipe.name.en && (
            <p className={styles.native} lang={recipe.name.lang}>
              {recipe.name.native}
            </p>
          )}
          {recipe.aka.length > 0 && (
            <p className={styles.aka}>
              {t('recipe.alsoKnownAs', { names: recipe.aka.join(', ') })}
            </p>
          )}
          <p className={styles.description}>{recipe.description}</p>
          <ul className={styles.badges} role="list">
            {recipe.diet.map((diet) => (
              <li key={diet}>
                <Badge tone="success" icon="leaf">
                  {t(`diet.${diet}`)}
                </Badge>
              </li>
            ))}
            {recipe.course.map((course) => (
              <li key={course}>
                <Badge>{t(`course.${course}`)}</Badge>
              </li>
            ))}
          </ul>
          {recipe.festivals.length > 0 && (
            <p className={styles.festivals}>
              <span>{t('recipe.festivals')}</span>
              {recipe.festivals.map((festival) => (
                <Link key={festival} to={searchHref({ festivals: [festival] })}>
                  {t(`festival.${festival}`)}
                </Link>
              ))}
            </p>
          )}
          <div className={`${page.actions} no-print`}>
            <Button
              variant="secondary"
              icon="print"
              onClick={() => {
                window.print();
              }}
            >
              {t('recipe.print')}
            </Button>
            <ShareButton
              title={recipe.name.en}
              text={recipe.description}
              url={`${SITE_URL}${path}`}
            />
          </div>
        </div>
        <RecipeArt
          art={recipe.art}
          title={recipe.name.en}
          className={styles.art}
        />
      </header>

      <RecipeFacts recipe={recipe} />

      <div className={styles.body}>
        <div className={styles.side}>
          <IngredientList
            ingredients={recipe.ingredients}
            substitutions={substitutions}
            servings={servings}
            baseServings={recipe.servings}
            onServingsChange={setServings}
          />
          <NutritionPanel
            nutrition={recipe.nutrition}
            allergens={recipe.allergens}
          />
        </div>
        <MethodSteps steps={recipe.steps} tips={recipe.tips} />
      </div>

      {similar.length > 0 && (
        <section
          className={`${page.section} no-print`}
          aria-labelledby="similar-heading"
        >
          <h2 id="similar-heading">{t('recipe.similar')}</h2>
          <RecipeGrid>
            {similar.map((summary) => (
              <RecipeCard key={summary.id} recipe={summary} headingLevel={3} />
            ))}
          </RecipeGrid>
        </section>
      )}
    </article>
  );
}
