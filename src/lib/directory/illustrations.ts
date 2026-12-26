// Keep old keys and files available for restored publications. Revise artwork under a new ID.
export const illustrations = {
  'earthquake-drop-v1': { label: 'Drop', src: '/illustrations/earthquake/drop-v1.webp' },
  'earthquake-cover-v1': { label: 'Cover', src: '/illustrations/earthquake/cover-v1.webp' },
  'earthquake-hold-on-v1': { label: 'Hold on', src: '/illustrations/earthquake/hold-on-v1.webp' },
  'fire-exit-v1': { label: 'Get out', src: '/illustrations/fire/exit-v1.webp' },
  'fire-smoke-v1': { label: 'Stay low under smoke', src: '/illustrations/fire/smoke-v1.webp' },
  'fire-call-v1': { label: 'Call from outside', src: '/illustrations/fire/call-v1.webp' },
  'flood-higher-ground-v1': {
    label: 'Move to higher ground',
    src: '/illustrations/flood/higher-ground-v1.webp',
  },
  'flood-avoid-water-v1': {
    label: 'Avoid floodwater',
    src: '/illustrations/flood/avoid-water-v1.webp',
  },
  'flood-alerts-v1': { label: 'Follow alerts', src: '/illustrations/flood/alerts-v1.webp' },
  'typhoon-prepare-v1': { label: 'Get ready', src: '/illustrations/typhoon/prepare-v1.webp' },
  'typhoon-evacuate-v1': {
    label: 'Evacuate when directed',
    src: '/illustrations/typhoon/evacuate-v1.webp',
  },
  'typhoon-shelter-v1': {
    label: 'Shelter from wind',
    src: '/illustrations/typhoon/shelter-v1.webp',
  },
  'medical-check-v1': { label: 'Check for danger', src: '/illustrations/medical/check-v1.webp' },
  'medical-call-v1': { label: 'Call for help', src: '/illustrations/medical/call-v1.webp' },
  'medical-care-v1': { label: 'Give first aid', src: '/illustrations/medical/care-v1.webp' },
  'hospital-call-v1': {
    label: 'Call for an ambulance',
    src: '/illustrations/hospital/call-v1.webp',
  },
  'hospital-guide-v1': { label: 'Guide responders', src: '/illustrations/hospital/guide-v1.webp' },
  'hospital-handover-v1': {
    label: 'Hand over care',
    src: '/illustrations/hospital/handover-v1.webp',
  },
  'electrical-avoid-v1': { label: 'Stay clear', src: '/illustrations/electrical/avoid-v1.webp' },
  'electrical-shuffle-v1': {
    label: 'Shuffle away',
    src: '/illustrations/electrical/shuffle-v1.webp',
  },
  'electrical-call-v1': { label: 'Report the line', src: '/illustrations/electrical/call-v1.webp' },
  'security-recognize-v1': {
    label: 'Leave it alone',
    src: '/illustrations/security/recognize-v1.webp',
  },
  'security-leave-v1': { label: 'Move away', src: '/illustrations/security/leave-v1.webp' },
  'security-report-v1': { label: 'Report the item', src: '/illustrations/security/report-v1.webp' },
  'evacuation-exit-v1': { label: 'Use a safe exit', src: '/illustrations/evacuation/exit-v1.webp' },
  'evacuation-assemble-v1': {
    label: 'Go to the assembly point',
    src: '/illustrations/evacuation/assemble-v1.webp',
  },
  'evacuation-wait-v1': {
    label: 'Wait for clearance',
    src: '/illustrations/evacuation/wait-v1.webp',
  },
} as const;
export type IllustrationId = keyof typeof illustrations;
export const illustrationIds = Object.keys(illustrations) as IllustrationId[];
