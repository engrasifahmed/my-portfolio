import { FadeIn } from "@/components/motion/FadeIn";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  id?: string;
}

/** Editorial numbered heading: `// 01 · Label` + large title. */
export function SectionHeading({ index, label, title, description, id }: SectionHeadingProps) {
  return (
    <FadeIn className="mb-12 border-t border-line pt-6 md:mb-16">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-subtle">
          <span className="text-cyan">{`// ${index}`}</span> · {label}
        </p>
        <div>
          <h2 id={id} className="text-balance text-3xl font-semibold tracking-[-0.03em] text-fg md:text-[2.75rem] md:leading-[1.1]">
            {title}
          </h2>
          {description && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{description}</p>}
        </div>
      </div>
    </FadeIn>
  );
}
