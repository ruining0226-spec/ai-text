import { cn } from "@/lib/utils";

type SectionProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
};

export function Section({ children, className, id }: SectionProps) {
  return (
    <section id={id} className={cn("px-5 py-20 sm:px-8 lg:px-12", className)}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  );
}
