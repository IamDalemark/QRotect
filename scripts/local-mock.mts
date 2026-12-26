import { readDirectoryFile } from './database-content.mjs';
import { philippineDate } from '../src/lib/directory/date';
import { illustratedDemo } from '../src/lib/directory/demo-guidance';
import { snapshotSchema } from '../src/lib/directory/schema';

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
    guidance: illustratedDemo().map((guide) => ({
      ...guide,
      reviewer: 'Local mock — review pending',
      reviewedAt: philippineDate(),
    })),
  });
}
