# Illustrated emergency guides

The eight demo templates use the bilingual titles, instructions and source links from `directory.json`. The demo sources are placeholders. The illustrations and demo content require school review before publication. New admin copies start without approval or reviewer information.

## Local review

With local Supabase running and the local migrations applied, run `pnpm review:admin`. The server binds to 127.0.0.1 on port 3102. The local-only [earthquake preview](http://127.0.0.1:3102/guidance?preview=earthquake) displays the example without writing a publication. The regular Guide page displays approved topics only.

The preview, admin templates and image picker use the same six categories. Fire includes evacuation and the six T-PASS steps. Disaster Response includes earthquake and flood. Police covers incident reporting, Medical covers Check, Call, Care, Hospital covers communication with emergency department staff, and Campus Emergency covers incident reporting, evacuation and check-in.

In [Admin → Guidance](http://127.0.0.1:3102/admin/guidance), select a **Guide template** and choose the matching button, such as **Use earthquake template**, to start a new topic. This uses the normal unsaved editor. Use **Image collection** to browse artwork by topic. Choose an image on each step or select **No image**. Both optional title fields can be cleared together. **Preview instructions** shows the current edits and allows language switching. Missing Hiligaynon content falls back to English in preview only. Editing clears approval. Leaving without publishing discards the edits after confirmation.

## Upload a step image

Use **Upload image** or drop one PNG, JPEG or WebP file up to 5 MB into the step. Use a still image without student information. Keep every essential detail in both written instructions so the guide works without the image. Check **Preview instructions** in both languages. Choose **Replace image**, **Remove image**, or a library image to change the selection. A successful change clears approval for the topic. Review and publish the topic to make the change public.

Apply `202612260005_step_images.sql` before enabling uploads. It creates the private `guide-images` bucket, extends validation and checks that referenced uploads exist. Uploaded steps use a generated UUID filename ending in `.webp` as their `illustrationId`. The server re-encodes images without metadata and fits them within 1200 × 900 pixels without cropping. The admin preview uses an authenticated route. Anonymous reads require an approved guide in the current publication.

Removing or replacing an image changes the reference. Files stay private when no current approved guide uses them. Retain files used by historical publications for restores. Discarded uploads also remain private and consume storage. Include the bucket when backing up or moving a directory.

## Data and assets

The optional `title` and `illustrationId` live on each bilingual step in `guidance.steps`. The existing snapshot format supports text-only steps. Migrations `202612260001_illustrated_guidance.sql`, `202612260002_emergency_illustrations.sql`, `202612260003_hospital_illustrations.sql` and `202612260004_demo_illustrations.sql` update the database validator without seeding any guide. Deploy compatible readers before publishing any illustrated content. Older strict readers reject unexpected keys.

Keep essential actions in the written instruction. The corresponding image is decorative for screen readers. Each built-in illustration is a local WebP with a 7:5 aspect ratio. The earthquake sheets were exported at 784 × 560. When revising artwork, add a new file and registry key in `src/lib/directory/illustrations.ts`. The current registry contains only the 27 original demo steps. Earlier experimental fixtures with retired image IDs require replacement before using this version. Generate a new timestamped validation migration with `scripts/write-schema.ts` whenever the registry changes.
