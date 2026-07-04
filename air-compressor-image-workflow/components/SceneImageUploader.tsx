"use client";

import ReferenceImageUploader from "@/components/ReferenceImageUploader";
import type { UploadedReferenceImage } from "@/types/generator";

type SceneImageUploaderProps = {
  images: UploadedReferenceImage[];
  onChange: (images: UploadedReferenceImage[]) => void;
};

export default function SceneImageUploader({ images, onChange }: SceneImageUploaderProps) {
  return (
    <ReferenceImageUploader
      title="场景图上传"
      description="用于参考工厂环境、光线、地面材质、管道、设备布局和工业细节。支持 jpg、jpeg、png，最多 5 张。"
      uploadText="上传工厂场景参考图"
      maxImages={5}
      images={images}
      onChange={onChange}
    />
  );
}
