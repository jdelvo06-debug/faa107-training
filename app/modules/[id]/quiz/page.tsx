import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { QuizEngine } from "@/components/quiz-engine";
import { Button } from "@/components/ui/button";
import { courseModuleMetadata as modules, getCourseModuleMetadata } from "@/lib/course-metadata";
import { getQuestionsForModule } from "@/lib/questions";

type ModuleQuizPageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return modules.filter(({ id }) => getQuestionsForModule(id).length > 0).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: ModuleQuizPageProps): Promise<Metadata> {
  const courseModule = getCourseModuleMetadata((await params).id);
  return courseModule ? {
    title: `Module ${courseModule.number} Knowledge Check: ${courseModule.title} | FAA Part 107 Training`,
  } : {};
}

export default async function ModuleQuizPage({ params }: ModuleQuizPageProps) {
  const { id } = await params;
  const courseModule = getCourseModuleMetadata(id);
  if (!courseModule) {
    notFound();
  }

  const questions = getQuestionsForModule(courseModule.id);
  if (questions.length === 0) {
    redirect(`/modules/${courseModule.id}`);
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-normal">Module {courseModule.number} Knowledge Check</h1>
          <p className="mt-2 text-muted-foreground">{courseModule.title}</p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/modules/${courseModule.id}`}>Back to slides</Link>
        </Button>
      </div>
      <QuizEngine moduleId={courseModule.id} moduleTitle={courseModule.title} questions={questions} />
    </div>
  );
}
