import { randomUUID } from 'node:crypto';
import { readDirectoryFile } from './database-content.mjs';
import { philippineDate } from '../src/lib/directory/date';
import { guideTemplate, topics } from '../src/lib/directory/guide-templates';
import { localized, snapshotSchema } from '../src/lib/directory/schema';

export function localMockDirectory() {
  const { contacts, quickCalls } = readDirectoryFile('./directory.json');
  if (contacts.some((contact) => contact.numbers.some((line) => line.dial !== '09123456789')))
    throw new Error('Local mocks require demo phone numbers.');
  // The map in directory.json references hosted storage, absent on a fresh local stack.
  return snapshotSchema.parse({
    schemaVersion: 1,
    version: 'unpublished',
    publishedAt: null,
    mode: 'research',
    fixture: false,
    contacts,
    quickCalls,
    map: null,
    testContact: null,
    guidance: topics.map((topic) => {
      const guide = guideTemplate(topic, randomUUID());
      return {
        ...guide,
        // Required draft fields. Use the fixture creation date and an explicit pending marker.
        reviewer: 'Local mock — review pending',
        reviewedAt: philippineDate(),
        steps: guide.steps.map((step) => ({
          ...step,
          title: step.title && { en: step.title.en, hil: localized(step.title, 'hil') },
        })),
      };
    }),
  });
}
