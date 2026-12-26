import type { Snapshot } from './schema';

// An editor starting point only. Reviewed translations and approval must come from the school.
export function earthquakeTemplate(id: string): Snapshot['guidance'][number] {
  return {
    id,
    title: { en: 'Earthquake safety indoors', hil: '' },
    category: 'disaster',
    steps: [
      {
        title: { en: 'Drop', hil: '' },
        en: 'Get down on your hands and knees before the shaking knocks you down.',
        hil: '',
        illustrationId: 'earthquake-drop-v1',
      },
      {
        title: { en: 'Cover', hil: '' },
        en: 'Protect your head and neck. Get under a sturdy desk or table if one is nearby. Otherwise, stay low beside an interior wall and shield your head and neck with your arms.',
        hil: '',
        illustrationId: 'earthquake-cover-v1',
      },
      {
        title: { en: 'Hold on', hil: '' },
        en: 'Hold on to the desk or table until the shaking stops. Keep your head and neck covered.',
        hil: '',
        illustrationId: 'earthquake-hold-on-v1',
      },
    ],
    source: 'https://www.cdc.gov/earthquakes/safety/stay-safe-during-an-earthquake.html',
    reviewer: '',
    reviewedAt: '',
    approved: false,
  };
}
