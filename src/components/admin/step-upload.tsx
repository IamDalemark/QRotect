'use client';
import { useRef, useState, type TransitionStartFunction } from 'react';
import { uploadStepImage } from '@/app/admin/content-actions';
import { imageHint, imageTypes, validImageFile, type StepImage } from '@/lib/directory/step-images';
import { GuideIllustration } from '../guide-steps';

// Keep large originals below the hosting request limit. The server always decodes again.
async function prepareUpload(file: File) {
  if (file.size <= 4 * 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1200 / bitmap.width, 900 / bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Cannot resize');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.94),
    );
    if (!blob) throw new Error('Cannot encode');
    return blob;
  } finally {
    bitmap.close();
  }
}

export function StepUpload({
  step,
  value,
  onChange,
  start,
  pending,
}: {
  step: number;
  value?: StepImage;
  onChange: (id?: StepImage) => void;
  start: TransitionStartFunction;
  pending: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function upload(files: FileList | null) {
    if (pending || busy || !files?.length) return;
    const file = files[0];
    if (files.length !== 1 || !validImageFile(file)) {
      setError(imageHint);
      return;
    }
    setError('');
    setBusy(true);
    start(async () => {
      try {
        const form = new FormData();
        form.set('file', await prepareUpload(file), file.name);
        const result = await uploadStepImage(form);
        if (result.id) onChange(result.id);
        else setError(result.error);
      } catch {
        setError(
          'Could not upload this image. Check the file and your connection, then try again.',
        );
      } finally {
        setBusy(false);
      }
    });
  }
  return (
    <>
      <div
        className={'step-upload' + (dragging ? ' is-dragging' : '')}
        onDragOver={(e) => {
          e.preventDefault();
          if (!pending) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files);
        }}
      >
        <input
          hidden
          ref={input}
          type="file"
          aria-label={`Choose step ${step} image`}
          accept={imageTypes.join(',')}
          onChange={(e) => {
            upload(e.target.files);
            e.target.value = '';
          }}
        />
        {value && <GuideIllustration id={value} preview />}
        <div className="upload-copy">
          <p role="status">
            {busy
              ? 'Uploading image…'
              : value
                ? 'Review the image before publishing.'
                : 'Drop an image here or choose a file.'}
          </p>
          <p>PNG, JPEG or WebP up to 5 MB</p>
        </div>
        <button type="button" onClick={() => input.current?.click()}>
          {value ? 'Replace image' : 'Upload image'}
        </button>
        {value && (
          <button type="button" onClick={() => onChange()}>
            Remove image
          </button>
        )}
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
