# Illustrated emergency guides

Each template links to its source. The earthquake text follows the [CDC indoor earthquake guidance](https://www.cdc.gov/earthquakes/safety/stay-safe-during-an-earthquake.html). The template is unpublished. It supplies no Hiligaynon translation, review date or reviewer. The school must review the instructions, translations and artwork before publication.

## Local review

With local Supabase running and the local migrations applied, run `pnpm review:admin`. The server binds to 127.0.0.1 on port 3102. The local-only [earthquake preview](http://127.0.0.1:3102/guidance?preview=earthquake) displays the example without writing a publication. The regular Guide page displays approved topics only.

The preview uses the six contact categories. Choose **Disaster Response** to switch between Earthquake, Flood, Typhoon and Electrical. The same four topics are grouped under Disaster Response in the admin template and image selectors. The Hospital guide covers calling for an ambulance, guiding responders to the student and handing over care on campus. Campus Emergency covers evacuation. The examples focus on specific situations. They do not define campus routes, assembly points or emergency contact numbers.

In [Admin → Guidance](http://127.0.0.1:3102/admin/guidance), select a **Guide template** and choose the matching button, such as **Use earthquake template**, to start a new topic. This uses the normal unsaved editor. Use **Image collection** to browse artwork by topic. Choose an image on each step or select **No image**. Both optional title fields can be cleared together. **Preview instructions** shows the current edits and allows language switching. Missing Hiligaynon content falls back to English in preview only. Editing clears approval. Leaving without publishing discards the edits after confirmation.

## Data and assets

The optional `title` and `illustrationId` live on each bilingual step in `guidance.steps`. The existing snapshot format supports text-only steps. Migrations `202612260001_illustrated_guidance.sql`, `202612260002_emergency_illustrations.sql` and `202612260003_hospital_illustrations.sql` update the database validator without seeding any guide. Deploy compatible readers before publishing any illustrated content. Older strict readers reject unexpected keys.

Keep essential actions in the written instruction. The corresponding image is decorative for screen readers. Each illustration is a local WebP with a 7:5 aspect ratio. The earthquake sheets were exported at 784 × 560. When revising artwork, add a new file and registry key in `src/lib/directory/illustrations.ts`. Retain old keys for history. Generate a new timestamped validation migration with `scripts/write-schema.ts` whenever the registry changes.
