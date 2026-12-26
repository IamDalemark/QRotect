// Imported by server pages and local tooling only. Keep the directory out of client bundles.
import directory from '../../../directory.json';
import { guideTopics, topics, type Topic } from './guide-templates';
import { guideSchema, type Snapshot } from './schema';

type Guide = Snapshot['guidance'][number];

export function guideTemplate(topic: Topic, id: string): Guide {
  const definition = guideTopics[topic];
  const original = guideSchema.parse(directory.guidance.find((g) => g.id === definition.id));
  if (
    original.category !== definition.category ||
    original.steps.length !== definition.images.length
  )
    throw new Error(`Check the illustrations for ${topic} against directory.json.`);
  return {
    ...original,
    id,
    steps: original.steps.map((step, i) => ({ ...step, illustrationId: definition.images[i] })),
    approved: false,
    reviewedAt: '',
    reviewer: '',
  };
}

export function illustratedDemo() {
  return topics.map((topic) => guideTemplate(topic, guideTopics[topic].id));
}

export function demoTemplates() {
  return Object.fromEntries(
    topics.map((topic) => [topic, guideTemplate(topic, guideTopics[topic].id)]),
  ) as Record<Topic, Guide>;
}
