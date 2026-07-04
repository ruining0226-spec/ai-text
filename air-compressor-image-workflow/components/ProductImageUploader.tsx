"use client";

import ReferenceImageUploader from "@/components/ReferenceImageUploader";
import type { UploadedReferenceImage } from "@/types/generator";

type ProductImageUploaderProps = {
  images: UploadedReferenceImage[];
  onChange: (images: UploadedReferenceImage[]) => void;
};

export default function ProductImageUploader({ images, onChange }: ProductImageUploaderProps) {
  return (
    <ReferenceImageUploader
      title="产品图上传"
      description="用于保留空压机外观、颜色、LOGO、控制面板、比例和结构。支持 jpg、jpeg、png，最多 3 张。"
      uploadText="上传空压机产品图"
      maxImages={3}
      images={images}
      onChange={onChange}
    />
  );
}
