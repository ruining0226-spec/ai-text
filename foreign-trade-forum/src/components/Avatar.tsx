export function Avatar({ label, size = "md" }: { label: string; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-9 w-9 text-sm",
    md: "h-11 w-11 text-base",
    lg: "h-16 w-16 text-xl"
  };

  return (
    <div
      className={`${sizes[size]} grid shrink-0 place-items-center rounded-full bg-trade-100 font-semibold text-trade-700`}
    >
      {label}
    </div>
  );
}
