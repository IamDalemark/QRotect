export const illustrations = {
  'fire-alarm-v1': { label: 'Raise the alarm', src: '/illustrations/fire/alarm-v1.webp' },
  'fire-smoke-v1': { label: 'Stay low under smoke', src: '/illustrations/fire/smoke-v1.webp' },
  'fire-call-v1': { label: 'Call from outside', src: '/illustrations/fire/call-v1.webp' },
  'extinguisher-assess-v1': {
    label: 'Raise the alarm and check conditions',
    src: '/illustrations/extinguisher/assess-v1.webp',
  },
  'extinguisher-twist-v1': {
    label: 'Twist the safety pin',
    src: '/illustrations/extinguisher/twist-v1.webp',
  },
  'extinguisher-pull-v1': {
    label: 'Pull the safety pin',
    src: '/illustrations/extinguisher/pull-v1.webp',
  },
  'extinguisher-aim-v1': {
    label: 'Aim at the base',
    src: '/illustrations/extinguisher/aim-v1.webp',
  },
  'extinguisher-squeeze-v1': {
    label: 'Squeeze the handle',
    src: '/illustrations/extinguisher/squeeze-v1.webp',
  },
  'extinguisher-sweep-v1': {
    label: 'Sweep side to side',
    src: '/illustrations/extinguisher/sweep-v1.webp',
  },
  'earthquake-drop-v1': { label: 'Duck', src: '/illustrations/earthquake/drop-v1.webp' },
  'earthquake-cover-v1': { label: 'Cover', src: '/illustrations/earthquake/cover-v1.webp' },
  'earthquake-hold-on-v1': { label: 'Hold', src: '/illustrations/earthquake/hold-on-v1.webp' },
  'flood-alerts-v1': { label: 'Follow alerts', src: '/illustrations/flood/alerts-v1.webp' },
  'flood-higher-ground-v1': {
    label: 'Move to higher ground',
    src: '/illustrations/flood/higher-ground-v1.webp',
  },
  'flood-avoid-water-v1': {
    label: 'Avoid floodwater',
    src: '/illustrations/flood/avoid-water-v1.webp',
  },
  'medical-check-v2': {
    label: 'Check for a response',
    src: '/illustrations/medical/check-v2.webp',
  },
  'medical-call-v1': { label: 'Call for help', src: '/illustrations/medical/call-v1.webp' },
  'medical-care-v1': { label: 'Care', src: '/illustrations/medical/care-v1.webp' },
  'hospital-triage-v1': {
    label: 'Describe symptoms',
    src: '/illustrations/hospital/triage-v1.webp',
  },
  'hospital-medicines-v1': {
    label: 'Report allergies and medicines',
    src: '/illustrations/hospital/medicines-v1.webp',
  },
  'hospital-update-v1': {
    label: 'Report worsening symptoms',
    src: '/illustrations/hospital/update-v1.webp',
  },
  'police-safe-v1': { label: 'Move to safety', src: '/illustrations/police/safe-v1.webp' },
  'police-call-v1': { label: 'Give the location', src: '/illustrations/police/call-v1.webp' },
  'police-report-v1': {
    label: 'Describe the incident',
    src: '/illustrations/police/report-v1.webp',
  },
  'campus-report-v1': { label: 'Report the incident', src: '/illustrations/campus/report-v1.webp' },
  'campus-assemble-v1': {
    label: 'Follow staff to the assembly area',
    src: '/illustrations/campus/assemble-v1.webp',
  },
  'campus-check-in-v1': {
    label: 'Check in with staff',
    src: '/illustrations/campus/check-in-v1.webp',
  },
} as const;
export type IllustrationId = keyof typeof illustrations;
export const illustrationIds = Object.keys(illustrations) as IllustrationId[];
