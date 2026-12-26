'use client';
import Image from 'next/image';
import { useState } from 'react';
import { localized, type GuideStep, type Language } from '@/lib/directory/schema';
import { illustrations, type IllustrationId } from '@/lib/directory/illustrations';

export function GuideIllustration({ id }: { id: IllustrationId }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  // The adjacent instruction includes the complete action, even without artwork.
  return (
    <Image
      unoptimized
      src={illustrations[id].src}
      width={784}
      height={560}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}

export function GuideSteps({ steps, language }: { steps: GuideStep[]; language: Language }) {
  const illustrated = steps.some((step) => step.illustrationId);
  return (
    <ol role="list" className={illustrated ? 'visual-steps' : 'written-steps'}>
      {steps.map((step, index) => (
        <li key={index}>
          {step.illustrationId && (
            <GuideIllustration key={step.illustrationId} id={step.illustrationId} />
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
