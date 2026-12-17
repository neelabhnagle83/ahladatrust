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
    <div className="flex w-full flex-col gap-[1.25rem]">
      <div className="flex flex-col gap-[0.25rem]">
        <h1 className="font-heading-display text-[1.375rem] font-bold leading-[1.75rem] tracking-[-0.015em] text-[#181818] sm:text-[1.5rem] sm:leading-[1.875rem]">
          {title}
        </h1>
        <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#6d6d6d]">
          {subtitle}
        </p>
      </div>

      <section className="flex w-full flex-col items-start gap-[0.625rem] rounded-[16px] border border-[#e8e8e8] bg-white p-[1.25rem]">
        <span className="inline-flex items-center rounded-[16px] bg-[#fedfbb3d] px-[0.625rem] py-[0.25rem] text-[0.75rem] font-semibold text-[#b23801]">
          Pending Requirements
        </span>
        <p className="text-[0.875rem] font-normal leading-[1.25rem] text-[#5b5b5b]">
          {message}
        </p>
      </section>
    </div>
  );
}
