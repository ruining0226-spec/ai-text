"use client";

import { ChangeEvent, useEffect, useRef } from "react";
import type { UploadedReferenceImage } from "@/types/generator";

type ReferenceImageUploaderProps = {
  title: string;
  description: string;
  uploadText: string;
  maxImages: number;
  images: UploadedReferenceImage[];
  onChange: (images: UploadedReferenceImage[]) => void;
};

function createSafeId(prefix = "image") {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function ReferenceImageUploader({
  title,
  description,
  uploadText,
  maxImages,
  images,
  onChange,
}: ReferenceImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imagesRef = useRef<UploadedReferenceImage[]>(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const accepted = files
      .filter((file) => ["image/jpeg", "image/png"].includes(file.type))
      .slice(0, maxImages - images.length)
      .map((file) => ({
        id: createSafeId(file.name),
        name: file.name,
        url: URL.createObjectURL(file),
        file,
      }));

    onChange([...images, ...accepted].slice(0, maxImages));
    event.target.value = "";
  }

  function removeImage(id: string) {
    const target = images.find((image) => image.id === id);
    if (target) {
      URL.revokeObjectURL(target.url);
    }
    onChange(images.filter((image) => image.id !== id));
  }

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-steel">{description}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-steel">
          {images.length}/{maxImages}
        </span>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={images.length >= maxImages}
        className="flex min-h-32 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm font-medium text-ink transition hover:border-pipe hover:bg-blue-50 disabled:opacity-50"
      >
        {uploadText}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        multiple
        className="hidden"
        onChange={handleFiles}
      />

      {images.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((image) => (
            <div key={image.id} className="relative overflow-hidden rounded-lg border border-line bg-slate-100">
              <img src={image.url} alt={image.name} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(image.id)}
                className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs font-medium text-ink shadow-sm"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
