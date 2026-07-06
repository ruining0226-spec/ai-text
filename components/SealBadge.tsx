type SealBadgeProps = {
  text?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClass = {
  sm: "h-14 w-14 text-xl",
  md: "h-16 w-16 text-2xl",
  lg: "h-20 w-20 text-3xl"
};

export function SealBadge({ text = "签", size = "md", className = "" }: SealBadgeProps) {
  return (
    <div className={`seal seal-drop relative shrink-0 ${sizeClass[size]} ${className}`}>
      <span className="relative z-10 font-semibold">{text}</span>
    </div>
  );
}
