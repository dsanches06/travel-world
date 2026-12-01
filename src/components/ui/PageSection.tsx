import type { ReactNode } from "react";

type PageSectionProps = {
  id: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  headingLevel?: 1 | 2;
};

export default function PageSection({
  id,
  title,
  children,
  className = "",
  titleClassName = "",
  headingLevel = 2,
}: PageSectionProps) {
  const headingId = `${id}-heading`;
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <section
      className={`page-section ${className}`.trim()}
      id={id}
      aria-labelledby={headingId}
    >
      <Heading
        className={`section-title ${titleClassName}`.trim()}
        id={headingId}
      >
        {title}
      </Heading>
      {children}
    </section>
  );
}
