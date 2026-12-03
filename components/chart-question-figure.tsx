import Image from "next/image";
import { getQuestionFigure } from "@/lib/question-figures";

export function ChartQuestionFigure({ questionId }: { questionId: string }) {
  const figure = getQuestionFigure(questionId);
  if (!figure) return null;

  return (
    <figure className="min-w-0 grid gap-2">
      <Image
        src={figure.src}
        alt={figure.alt}
        width={figure.width}
        height={figure.height}
        unoptimized
        className="h-auto max-w-full rounded-md border"
      />
      <figcaption className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{figure.source.label}. For study only.</span>
        <a
          href={figure.src}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open full-size excerpt for ${figure.area} in a new tab`}
          className="inline-flex min-h-7 items-center font-medium text-primary underline underline-offset-2 focus-visible:outline focus-visible:outline-2"
        >
          Open full-size excerpt
        </a>
      </figcaption>
    </figure>
  );
}
