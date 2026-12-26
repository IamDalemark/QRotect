'use client';
import {
  guideCategories,
  topicsFor,
  guideTopics,
  topics,
  type Topic,
} from '@/lib/directory/guide-templates';
import { StepUpload } from './step-upload';
import { isLibraryImage, type StepImage } from '@/lib/directory/step-images';
import { useState, type TransitionStartFunction } from 'react';
import { type IllustrationId, illustrations } from '@/lib/directory/illustrations';
import { categoryIds, localized, type Language, type Snapshot } from '@/lib/directory/schema';
import { GuideIllustration, GuideSteps } from '../guide-steps';

export function TopicOptions() {
  return categoryIds.map((category) => (
    <optgroup key={category} label={guideCategories[category]}>
      {topicsFor(category).map((topic) => (
        <option key={topic} value={topic}>
          {guideTopics[topic].name}
        </option>
      ))}
    </optgroup>
  ));
}

export function IllustrationPicker({
  step,
  start,
  pending,
  defaultImage,
  value,
  onChange,
}: {
  step: number;
  start: TransitionStartFunction;
  pending: boolean;
  defaultImage?: StepImage;
  value?: StepImage;
  onChange: (id?: StepImage) => void;
}) {
  const [group, setGroup] = useState<Topic>(() => {
    const image = value && isLibraryImage(value) ? value : defaultImage;
    return (
      topics.find((topic) => guideTopics[topic].images.some((id) => id === image)) ?? 'earthquake'
    );
  });
  const choices: readonly IllustrationId[] = guideTopics[group].images;
  return (
    <fieldset className="illustration-picker">
      <legend>Step {step} illustration</legend>
      <label>
        Image collection
        <select value={group} onChange={(e) => setGroup(e.target.value as Topic)}>
          <TopicOptions />
        </select>
      </label>
      {value && isLibraryImage(value) && !choices.includes(value) && (
        <p className="field-hint">Current image: {illustrations[value].label}</p>
      )}
      <div className="image-library">
        <button type="button" aria-pressed={!value} onClick={() => onChange()}>
          No image
        </button>
        {choices.map((id) => (
          <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
            <GuideIllustration id={id} />
            {illustrations[id].label}
          </button>
        ))}
      </div>
      <StepUpload
        key={value ?? 'none'}
        step={step}
        start={start}
        pending={pending}
        value={value && !isLibraryImage(value) ? value : undefined}
        onChange={onChange}
      />
    </fieldset>
  );
}

export function GuidePreview({ guide }: { guide: Snapshot['guidance'][number] }) {
  const [language, setLanguage] = useState<Language>('en');
  return (
    <details className="guide-preview">
      <summary>Preview instructions</summary>
      <label>
        Preview language
        <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          <option value="en">English</option>
          <option value="hil">Hiligaynon</option>
        </select>
      </label>
      <div className="guide" lang={language}>
        <h3>{localized(guide.title, language)}</h3>
        <GuideSteps preview language={language} steps={guide.steps} />
      </div>
    </details>
  );
}
