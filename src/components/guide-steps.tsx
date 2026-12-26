'use client';
import Image from 'next/image';
import { useState } from 'react';
import { localized, type GuideStep, type Language } from '@/lib/directory/schema';
import { isLibraryImage, type StepImage } from '@/lib/directory/step-images';
import { illustrations } from '@/lib/directory/illustrations';

export function GuideIllustration({ id, preview = false }: { id: StepImage; preview?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return preview ? <span role="alert">Image unavailable. Try uploading it again.</span> : null;
  // The adjacent instruction includes the complete action, even without artwork.
  return (
    <Image
      unoptimized
      src={
        isLibraryImage(id)
          ? illustrations[id].src
          : `/api/${preview ? 'admin' : 'public'}/guide-images?id=${id}`
      }
      width={784}
      height={560}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}

export function GuideSteps({
  steps,
  language,
  preview = false,
}: {
  preview?: boolean;
  steps: GuideStep[];
  language: Language;
}) {
  const illustrated = steps.some((step) => step.illustrationId);
  return (
    <ol role="list" className={illustrated ? 'visual-steps' : 'written-steps'}>
      {steps.map((step, index) => (
        <li key={index}>
          {step.illustrationId && (
            <GuideIllustration
              preview={preview}
              key={step.illustrationId}
              id={step.illustrationId}
            />
          )}
          <div>
            <div className="step-heading">
              {illustrated && <span aria-hidden="true">{index + 1}</span>}
              {step.title && <strong>{localized(step.title, language)}</strong>}
            </div>
            {localized(step, language)}
          </div>
        </li>
      ))}
    </ol>
  );
}
