import type { Category, Snapshot } from './schema';
import { earthquakeTemplate } from './earthquake';
import { illustrations, type IllustrationId } from './illustrations';

export const topicNames = {
  earthquake: 'Earthquake',
  fire: 'Fire',
  flood: 'Flood',
  typhoon: 'Typhoon',
  medical: 'Medical',
  hospital: 'Hospital',
  electrical: 'Electrical',
  security: 'Security',
  evacuation: 'Evacuation',
} as const;
export type Topic = keyof typeof topicNames;
export const topics = Object.keys(topicNames) as Topic[];

type Template = {
  title: string;
  category: Category;
  source: string;
  steps: [IllustrationId, string][];
};

const templates: Record<Exclude<Topic, 'earthquake'>, Template> = {
  fire: {
    title: 'Escaping a building fire',
    category: 'fire',
    source:
      'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/fire/if-a-fire-starts.html',
    steps: [
      [
        'fire-exit-v1',
        'Leave immediately. Use another exit if smoke blocks your way or the door or handle feels warm.',
      ],
      [
        'fire-smoke-v1',
        'If you must pass through smoke to escape, crawl below it. If all exits are blocked, close the door, call for help and signal from a window.',
      ],
      [
        'fire-call-v1',
        'Once outside, call the fire department from a safe place. Stay outside, even if someone is missing. Tell firefighters where to look.',
      ],
    ],
  },
  flood: {
    title: 'Rising floodwater',
    category: 'disaster',
    source: 'https://www.weather.gov/mfl/flood',
    steps: [
      [
        'flood-higher-ground-v1',
        'Leave low areas while a dry route is still open. Head for higher ground.',
      ],
      [
        'flood-avoid-water-v1',
        'Turn back if water covers your route. Never walk or drive through floodwater or go around a barricade.',
      ],
      [
        'flood-alerts-v1',
        'Keep listening for local flood warnings and follow instructions from emergency officials.',
      ],
    ],
  },
  typhoon: {
    title: 'Preparing for a typhoon',
    category: 'disaster',
    source:
      'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/hurricane.html',
    steps: [
      [
        'typhoon-prepare-v1',
        'Monitor official weather alerts. Pack water, food, essential medicine, a flashlight and a battery-powered radio.',
      ],
      [
        'typhoon-evacuate-v1',
        'If authorities tell you to evacuate, leave immediately. Follow their directions to a safe shelter.',
      ],
      [
        'typhoon-shelter-v1',
        'If staying in place is safe from flooding, move to an interior room away from windows and glass doors. Keep listening for updates.',
      ],
    ],
  },
  medical: {
    title: 'Helping in a medical emergency',
    category: 'medical',
    source: 'https://www.redcross.org/take-a-class/first-aid/performing-first-aid/first-aid-steps',
    steps: [
      [
        'medical-check-v1',
        'Check that it is safe to approach. Ask permission if the person is alert. Check for a response, normal breathing and severe bleeding.',
      ],
      [
        'medical-call-v1',
        'Call emergency services immediately for a serious illness or injury, including unresponsiveness, gasping or heavy bleeding. Ask someone nearby to bring emergency equipment.',
      ],
      [
        'medical-care-v1',
        'Follow the dispatcher’s instructions. Give care within your training. If the person is unresponsive and not breathing normally, start CPR and use an AED as soon as available.',
      ],
    ],
  },
  hospital: {
    title: 'Getting emergency help for a student on campus',
    category: 'hospital',
    source: 'https://aar.slu.edu/safety/emergency-preparedness/campus-emergency-procedures.php',
    steps: [
      [
        'hospital-call-v1',
        'For a medical emergency, call emergency services immediately. Give the campus name, building, floor and room. Describe what happened.',
      ],
      [
        'hospital-guide-v1',
        'Stay with the student if it is safe. Ask someone else to meet responders at the entrance and lead them to the student.',
      ],
      [
        'hospital-handover-v1',
        'When responders arrive, tell them what you saw and what help the student has received. Follow their directions as they take over care.',
      ],
    ],
  },
  electrical: {
    title: 'Fallen power lines',
    category: 'disaster',
    source: 'https://www.esfi.org/downed-power-lines/',
    steps: [
      [
        'electrical-avoid-v1',
        'Treat every fallen wire as live. Stay away from the wire and anything it touches. Nearby ground can carry electricity.',
      ],
      [
        'electrical-shuffle-v1',
        'If you are already near the line on foot, slide away in tiny steps. Keep your feet together and both soles on the ground.',
      ],
      [
        'electrical-call-v1',
        'From a safe location, call emergency services. Do not touch anyone in contact with the wire.',
      ],
    ],
  },
  security: {
    title: 'Reporting a suspicious item',
    category: 'police',
    source:
      'https://tripwire.dhs.gov/system/files/unattended_vs_suspicious_card_for_office_printer_final_v2.1.pdf#page=2',
    steps: [
      [
        'security-recognize-v1',
        'If an object appears deliberately hidden or unusual for its location, do not touch, open or move it.',
      ],
      [
        'security-leave-v1',
        'Move away immediately. Warn others to stay clear without approaching the object.',
      ],
      [
        'security-report-v1',
        'From a safe place, notify campus security or police. Describe the item, its exact location and when you noticed it.',
      ],
    ],
  },
  evacuation: {
    title: 'Evacuating a campus building',
    category: 'school',
    source:
      'https://www.hmc.edu/emergency-preparedness/emergency-procedures/building-evacuation-procedures/',
    steps: [
      [
        'evacuation-exit-v1',
        'When an alarm sounds or officials order evacuation, leave by the nearest safe exit. Follow posted directions and instructions from responders.',
      ],
      [
        'evacuation-assemble-v1',
        'Go to the designated assembly point. Check in with the person coordinating the evacuation.',
      ],
      [
        'evacuation-wait-v1',
        'Stay at the assembly point unless directed elsewhere. Only return when officials say it is safe.',
      ],
    ],
  },
};

export function guideTemplate(topic: Topic, id: string): Snapshot['guidance'][number] {
  if (topic === 'earthquake') return earthquakeTemplate(id);
  const template = templates[topic];
  return {
    id,
    title: { en: template.title, hil: '' },
    category: template.category,
    source: template.source,
    steps: template.steps.map(([illustrationId, en]) => ({
      title: { en: illustrations[illustrationId].label, hil: '' },
      illustrationId,
      en,
      hil: '',
    })),
    approved: false,
    reviewedAt: '',
    reviewer: '',
  };
}

export const guideCategories: Record<Category, string> = {
  police: 'Police',
  fire: 'Fire',
  medical: 'Medical / Ambulance',
  hospital: 'Hospital',
  disaster: 'Disaster Response',
  school: 'Campus Emergency',
};

export function topicCategory(topic: Topic): Category {
  return topic === 'earthquake' ? 'disaster' : templates[topic].category;
}

export function topicsFor(category: Category) {
  return topics.filter((topic) => topicCategory(topic) === category);
}
