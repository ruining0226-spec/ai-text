import { PageHeader } from "@/components/PageHeader";
import { ProfileEditForm } from "@/components/ProfileEditForm";

export default function ProfileEditPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="编辑个人资料" description="完善身份、公司、行业和外贸经验，方便同行了解你的背景。" />
      <ProfileEditForm />
    </div>
  );
}
