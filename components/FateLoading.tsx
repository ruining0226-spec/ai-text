type FateLoadingProps = {
  step: string;
};

export function FateLoading({ step }: FateLoadingProps) {
  return (
    <div className="ritual-loading ink-card mx-auto grid w-full max-w-xl place-items-center overflow-hidden p-8 text-center sm:p-12">
      <div className="floating-lights" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="closed-fate-card" aria-hidden="true">
        <span className="closed-fate-seal">签</span>
      </div>
      <div className="gold-line my-8 h-px w-full" />
      <p className="text-sm tracking-[0.28em] text-[#7e5b2c]">DRAWING</p>
      <h1 className="mt-4 min-h-16 text-2xl font-semibold text-[#1f1b17] sm:text-3xl">{step}</h1>
      <p className="mt-4 max-w-sm leading-7 text-[#554535]">请稍等，未翻开的命格卡正在被轻轻唤醒。</p>
    </div>
  );
}
