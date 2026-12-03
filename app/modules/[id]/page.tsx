import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SlideViewer } from "@/components/slide-viewer";
import { getModule, modules } from "@/lib/course-data";
import { getFlashcardsForModule } from "@/lib/flashcards";
import { getQuestionsForModule } from "@/lib/questions";

type ModulePageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return modules.map((courseModule) => ({ id: courseModule.id }));
}

export async function generateMetadata({ params }: ModulePageProps): Promise<Metadata> {
  const courseModule = getModule((await params).id);
  return courseModule ? {
    title: `Module ${courseModule.number}: ${courseModule.title} | FAA Part 107 Training`,
    description: courseModule.description,
  } : {};
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { id } = await params;
  const courseModule = getModule(id);
  if (!courseModule) {
    notFound();
  }

  return (
    <SlideViewer
      courseModule={courseModule}
      hasFlashcards={getFlashcardsForModule(id).length > 0}
      hasQuiz={getQuestionsForModule(id).length > 0}
    />
  );
}
