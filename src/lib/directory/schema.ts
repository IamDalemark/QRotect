import { compactPhone, matchingPhone } from './phone';
import { philippineDate } from '@/lib/directory/date';
import { stepImage } from './step-images';
import { z } from 'zod';

export const categoryIds = ['police', 'fire', 'medical', 'hospital', 'disaster', 'school'] as const;
export type Language = 'en' | 'hil';
const bilingualSchema = z
  .object({ en: z.string().trim().min(1).max(2000), hil: z.string().trim().max(2000) })
  .strict();
const date = z.iso.date();
const source = z.union([z.url({ protocol: /^https?$/ }).max(500), z.literal('')]);
export const numberSchema = z
  .object({
    id: z.uuid(),
    label: bilingualSchema,
    display: z.string().trim().min(1).max(50),
    dial: z.string().regex(/^\+?[0-9]{3,15}$/, 'Enter one number, without ranges or extensions.'),
    extension: z.string().regex(/^[0-9]{0,8}$/),
    channel: z.enum(['voice', 'text']),
  })
  .strict();
export const contactSchema = z
  .object({
    id: z.uuid(),
    agency: z.string().trim().min(1).max(160),
    branch: z.string().trim().max(160),
    category: z.enum(categoryIds),
    area: z.enum(['cpu', 'iloilo', 'national']),
    description: bilingualSchema,
    aliases: z.array(z.string().max(100)).max(20),
    hours: z.string().max(100),
    numbers: z.array(numberSchema).min(1).max(10),
    verifiedAt: z.union([date, z.literal('')]),
    source,
    approved: z.boolean(),
    active: z.boolean(),
    priority: z.boolean(),
  })
  .strict();
export const demoGuidanceAuthorization = 'Owner-authorized demo';
const stepHeading = z.string().trim().min(1).max(100).regex(/\S/);
export const guideStepSchema = bilingualSchema.extend({
  title: z.object({ en: stepHeading, hil: stepHeading }).strict().optional(),
  illustrationId: stepImage.optional(),
});
export type GuideStep = z.infer<typeof guideStepSchema>;
export const guideSchema = z
  .object({
    id: z.uuid(),
    title: bilingualSchema,
    category: z.enum(categoryIds),
    steps: z.array(guideStepSchema).min(1).max(12),
    source: z.url({ protocol: /^https?$/ }),
    reviewedAt: date,
    reviewer: z.string().trim().min(1).max(120),
    approved: z.boolean(),
  })
  .strict();
export const mapSchema = z
  .object({
    id: z.uuid(),
    assetPath: z.string().regex(/^[0-9a-f-]{36}\.(png|jpg|webp)$/),
    description: bilingualSchema,
    instructions: z.array(bilingualSchema).min(1).max(20),
    source: z.url({ protocol: /^https?$/ }),
    reviewedAt: date,
    reviewer: z.string().trim().min(1).max(120),
    approved: z.boolean(),
  })
  .strict();
export const quickCallSchema = z
  .object({ category: z.enum(categoryIds), contactId: z.uuid(), numberId: z.uuid() })
  .strict();
export const snapshotSchema = z
  .object({
    schemaVersion: z.literal(1),
    version: z.string().min(1).max(100),
    publishedAt: z.union([z.iso.datetime({ offset: true }), z.null()]),
    mode: z.literal('research'),
    fixture: z.boolean(),
    contacts: z.array(contactSchema).max(300),
    // Optional so existing v1 publications and saved directories still load.
    quickCalls: z.array(quickCallSchema).max(6).optional(),
    guidance: z.array(guideSchema).max(30),
    map: mapSchema.nullable(),
    // Legacy v1 field retained only to read existing publications.
    // No public or administrator interface uses it.
    testContact: z
      .object({
        name: z.string().min(1).max(100),
        dial: z.string().regex(/^\+?[0-9]{7,15}$/),
        consentedAt: date,
      })
      .strict()
      .nullable(),
  })
  .strict();
export type Snapshot = z.infer<typeof snapshotSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type Category = (typeof categoryIds)[number];
// Save-time relational integrity; approval/callability remain publication checks.
export function workingDirectoryIssues(data: Snapshot): string[] {
  const issues: string[] = [];
  const unique = (values: string[]) => new Set(values).size === values.length;
  if (!unique(data.contacts.map((c) => c.id))) issues.push('Contact identifiers must be unique.');
  if (!unique(data.contacts.flatMap((c) => c.numbers.map((n) => n.id))))
    issues.push('Phone-line identifiers must be unique across all contacts.');
  if (!unique(data.guidance.map((g) => g.id))) issues.push('Guidance identifiers must be unique.');
  const assignments = data.quickCalls ?? [];
  if (!unique(assignments.map((q) => q.category)))
    issues.push('Choose one quick call per category.');
  if (!unique(assignments.map((q) => q.numberId)))
    issues.push('A phone line can have only one quick-call assignment.');
  for (const q of assignments) {
    const contact = data.contacts.find((c) => c.id === q.contactId);
    if (!contact?.numbers.some((n) => n.id === q.numberId))
      issues.push('Reassign or clear quick calls before removing their contact or phone line.');
  }
  return issues;
}
export function publicationIssues(data: Snapshot): string[] {
  const issues: string[] = [];
  if (data.fixture) issues.push('Sample records cannot be published.');
  const ids = data.contacts.map((c) => c.id);
  if (new Set(ids).size !== ids.length) issues.push('Contact identifiers must be unique.');
  for (const c of data.contacts) {
    if (c.numbers.some((n) => !matchingPhone(n.display, n.dial)))
      issues.push(`${c.agency}: the display number must match the number to dial.`);
    if (!c.approved) issues.push(`${c.agency}: approval is required.`);
    if (!c.description.hil || c.numbers.some((n) => !n.label.hil))
      issues.push(`${c.agency}: reviewed Hiligaynon wording is required.`);
    if (c.verifiedAt > philippineDate())
      issues.push(`${c.agency}: verification cannot be in the future.`);
  }
  issues.push(...quickCallIssues(data));
  for (const g of data.guidance)
    if (!g.approved || !g.title.hil || g.steps.some((s) => !s.hil))
      issues.push('Guidance requires approval and both languages.');
  if (
    data.map &&
    (!data.map.approved || !data.map.description.hil || data.map.instructions.some((s) => !s.hil))
  )
    issues.push('Map content requires approval and both languages.');
  return issues;
}
export function quickCallIssues(data: Snapshot): string[] {
  const issues: string[] = [];
  const seen = new Set<Category>();
  for (const assignment of data.quickCalls ?? []) {
    if (seen.has(assignment.category))
      issues.push(`${assignment.category}: choose one quick-call destination.`);
    seen.add(assignment.category);
    const matches = data.contacts.filter((c) => c.id === assignment.contactId);
    const contact = matches.length === 1 ? matches[0] : undefined;
    const numbers = contact?.numbers.filter((n) => n.id === assignment.numberId) ?? [];
    if (
      !contact ||
      contact.category !== assignment.category ||
      numbers.length !== 1 ||
      numbers[0].channel !== 'voice' ||
      !matchingPhone(numbers[0].display, numbers[0].dial)
    )
      issues.push(
        `${assignment.category}: quick call requires a contact in this category and its exact callable voice line. Reassign or clear it.`,
      );
  }
  return issues;
}
export function localized(value: { en: string; hil: string }, language: Language) {
  return language === 'hil' ? value.hil || `${value.en} (English)` : value.en;
}
export function searchContacts(contacts: Contact[], query: string, category = '', area = '') {
  const normalized =
    /^[+0-9 ().-]+$/.test(query.trim()) && /[0-9]/.test(query) ? compactPhone(query.trim()) : query;
  const terms = normalized.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return contacts.filter(
    (c) =>
      (!category || c.category === category) &&
      (!area || c.area === area) &&
      terms.every((term) =>
        [
          c.agency,
          c.branch,
          c.description.en,
          c.description.hil,
          ...c.aliases,
          ...c.numbers.flatMap((n) => [n.display, compactPhone(n.display)]),
        ]
          .join(' ')
          .toLocaleLowerCase()
          .includes(term),
      ),
  );
}
