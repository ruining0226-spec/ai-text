"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";

type PreviewImage = {
  id: string;
  name: string;
  url: string;
};

type ImageUploaderProps = {
  onChange?: (images: PreviewImage[]) => void;
};

export default function ImageUploader({ onChange }: ImageUploaderProps) {
  const [images, setImages] = useState<PreviewImage[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imagesRef = useRef<PreviewImage[]>([]);

  useEffect(() => {
    imagesRef.current = images;
    onChange?.(images);
  }, [images, onChange]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const accepted = files
      .filter((file) => ["image/jpeg", "image/png"].includes(file.type))
      .slice(0, 3 - images.length)
      .map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        name: file.name,
        url: URL.createObjectURL(file),
      }));

    setImages((current) => [...current, ...accepted].slice(0, 3));
    event.target.value = "";
  }

  function removeImage(id: string) {
    setImages((current) => {
      const target = current.find((image) => image.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
      }
      return current.filter((image) => image.id !== id);
    });
  }

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">上传参考图</h2>
          <p className="mt-1 text-sm text-steel">支持 jpg、jpeg、png，最多 3 张。</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-steel">
          {images.length}/3
        </span>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={images.length >= 3}
        className="flex min-h-36 w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm font-medium text-ink transition hover:border-pipe hover:bg-blue-50 disabled:opacity-50"
      >
        上传空压机产品图 / 工厂参考图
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
        <div className="mt-4 grid grid-cols-3 gap-3">
          {images.map((image) => (
            <div key={image.id} className="group relative overflow-hidden rounded-lg border border-line bg-slate-100">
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
