import { guideTemplate } from '@/lib/directory/demo-guidance';
import { GuidanceScreen } from '@/components/public/guidance-screen';
import { categoryIds } from '@/lib/directory/schema';
import {
  guideTopics,
  topics,
  topicCategory,
  topicsFor,
  guideCategories,
} from '@/lib/directory/guide-templates';

export default async function Page({ searchParams }: PageProps<'/guidance'>) {
  const localReview =
    process.env.QROTECT_REVIEW_MODE === 'local' &&
    /^http:\/\/127\.0\.0\.1:\d+\/?$/.test(process.env.SUPABASE_URL ?? '');
  const { category, preview } = await searchParams;
  const requested = localReview ? preview : undefined;
  const topic = topics.find((key) => key === requested);
  if (!topic)
    return (
      <GuidanceScreen
        localReview={localReview}
        category={categoryIds.find((id) => id === category)}
      />
    );
  const active = topicCategory(topic);
  const related = topicsFor(active);
  return (
    <>
      <nav className="preview-topics" aria-label="Local guide previews">
        {categoryIds.map((category) => (
          <a
            key={category}
            href={`/guidance?preview=${topicsFor(category)[0]}`}
            aria-current={category === active ? 'location' : undefined}
          >
            {guideCategories[category]}
          </a>
        ))}
      </nav>
      {related.length > 1 && (
        <nav className="preview-topics preview-subtopics" aria-label={guideCategories[active]}>
          {related.map((key) => (
            <a
              key={key}
              href={`/guidance?preview=${key}`}
              aria-current={key === topic ? 'page' : undefined}
            >
              {guideTopics[key].name}
            </a>
          ))}
        </nav>
      )}
      <GuidanceScreen example={guideTemplate(topic, `local-${topic}`)} />
    </>
  );
}
