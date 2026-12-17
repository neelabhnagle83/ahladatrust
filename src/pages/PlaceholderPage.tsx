interface PlaceholderPageProps {
  title: string;
  subtitle: string;
  message: string;
}

export function PlaceholderPage({
  title,
  subtitle,
  message,
}: PlaceholderPageProps) {
  return (
    <div className="flex w-full flex-col gap-[20px]">
      <div className="flex flex-col gap-[4px]">
        <h1 className="font-heading-display text-[22px] font-bold leading-[28px] tracking-[-0.015em] text-[#181818] sm:text-[24px] sm:leading-[30px]">
          {title}
        </h1>
        <p className="text-[14px] font-normal leading-[20px] text-[#6d6d6d]">
          {subtitle}
        </p>
      </div>

      <section className="flex w-full flex-col items-start gap-[10px] rounded-[16px] border border-[#e8e8e8] bg-white p-[20px]">
        <span className="inline-flex items-center rounded-[16px] bg-[#fedfbb3d] px-[10px] py-[4px] text-[12px] font-semibold text-[#b23801]">
          Pending Requirements
        </span>
        <p className="text-[14px] font-normal leading-[20px] text-[#5b5b5b]">
          {message}
        </p>
      </section>
    </div>
  );
}
