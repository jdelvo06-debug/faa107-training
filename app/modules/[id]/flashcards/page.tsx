import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FlashcardDeck } from "@/components/flashcard-deck";
import { Button } from "@/components/ui/button";
import { courseModuleMetadata as modules, getCourseModuleMetadata } from "@/lib/course-metadata";
import { getFlashcardsForModule } from "@/lib/flashcards";

type ModuleFlashcardsPageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return modules.filter(({ id }) => getFlashcardsForModule(id).length > 0).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: ModuleFlashcardsPageProps): Promise<Metadata> {
  const courseModule = getCourseModuleMetadata((await params).id);
  return courseModule ? {
    title: `Module ${courseModule.number} Flashcards: ${courseModule.title} | FAA Part 107 Training`,
  } : {};
}

export default async function ModuleFlashcardsPage({ params }: ModuleFlashcardsPageProps) {
  const { id } = await params;
  const courseModule = getCourseModuleMetadata(id);
  if (!courseModule) {
    notFound();
  }
  const cards = getFlashcardsForModule(courseModule.id);
  if (cards.length === 0) {
    redirect(`/modules/${courseModule.id}`);
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-normal">Module {courseModule.number} Flashcards</h1>
        <Button asChild variant="outline">
          <Link href={`/modules/${courseModule.id}`}>Back to slides</Link>
        </Button>
      </div>
      <FlashcardDeck title={courseModule.title} headingLevel={2} cards={cards} />
    </div>
  );
}
