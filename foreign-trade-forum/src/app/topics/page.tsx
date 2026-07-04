import { PageHeader } from "@/components/PageHeader";
import { TopicCard } from "@/components/TopicCard";
import { topics } from "@/data/mock";

export default function TopicsPage() {
  return (
    <section>
      <PageHeader title="话题广场" description="按客户开发、运营渠道、行业品类和工具方法浏览外贸讨论。" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
      </div>
    </section>
  );
}
