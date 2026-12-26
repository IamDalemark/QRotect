import type { IllustrationId } from './illustrations';
import type { Category } from './schema';
export const guideTopics = {
  fire: {
    name: 'Fire evacuation',
    category: 'fire',
    id: '50000000-0000-4000-8000-000000000001',
    images: ['fire-alarm-v1', 'fire-smoke-v1', 'fire-call-v1'],
  },
  extinguisher: {
    name: 'Fire extinguisher (T-PASS)',
    category: 'fire',
    id: '50000000-0000-4000-8000-000000000002',
    images: [
      'extinguisher-assess-v1',
      'extinguisher-twist-v1',
      'extinguisher-pull-v1',
      'extinguisher-aim-v1',
      'extinguisher-squeeze-v1',
      'extinguisher-sweep-v1',
    ],
  },
  earthquake: {
    name: 'Earthquake',
    category: 'disaster',
    id: '50000000-0000-4000-8000-000000000003',
    images: ['earthquake-drop-v1', 'earthquake-cover-v1', 'earthquake-hold-on-v1'],
  },
  flood: {
    name: 'Flood',
    category: 'disaster',
    id: '50000000-0000-4000-8000-000000000004',
    images: ['flood-alerts-v1', 'flood-higher-ground-v1', 'flood-avoid-water-v1'],
  },
  medical: {
    name: 'Check, Call, Care',
    category: 'medical',
    id: '50000000-0000-4000-8000-000000000005',
    images: ['medical-check-v2', 'medical-call-v1', 'medical-care-v1'],
  },
  hospital: {
    name: 'Emergency department',
    category: 'hospital',
    id: '50000000-0000-4000-8000-000000000006',
    images: ['hospital-triage-v1', 'hospital-medicines-v1', 'hospital-update-v1'],
  },
  police: {
    name: 'Police',
    category: 'police',
    id: '50000000-0000-4000-8000-000000000007',
    images: ['police-safe-v1', 'police-call-v1', 'police-report-v1'],
  },
  campus: {
    name: 'Campus incident and evacuation',
    category: 'school',
    id: '50000000-0000-4000-8000-000000000008',
    images: ['campus-report-v1', 'campus-assemble-v1', 'campus-check-in-v1'],
  },
} as const satisfies Record<
  string,
  { name: string; category: Category; id: string; images: readonly IllustrationId[] }
>;
export type Topic = keyof typeof guideTopics;
export const topics = Object.keys(guideTopics) as Topic[];

export const guideCategories: Record<Category, string> = {
  police: 'Police',
  fire: 'Fire',
  medical: 'Medical / Ambulance',
  hospital: 'Hospital',
  disaster: 'Disaster Response',
  school: 'Campus Emergency',
};

export function topicCategory(topic: Topic): Category {
  return guideTopics[topic].category;
}

export function topicsFor(category: Category) {
  return topics.filter((topic) => topicCategory(topic) === category);
}
