import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { Page } from "@/components/shell/page";
import { LESSONS, LESSON_BY_ID } from "@/lib/curriculum";

type Props = { params: Promise<{ lessonId: string }> };

export function generateStaticParams() {
  return LESSONS.map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = LESSON_BY_ID[lessonId];
  return { title: lesson ? lesson.title : "Lesson" };
}

// The params read lives inside Suspense so every lesson link shares one
// prefetched shell and navigations stay instant.
export default function LessonPage({ params }: Props) {
  return (
    <Page>
      <Suspense fallback={<LessonSkeleton />}>
        <Lesson params={params} />
      </Suspense>
    </Page>
  );
}

async function Lesson({ params }: Props) {
  const { lessonId } = await params;
  if (!LESSON_BY_ID[lessonId]) notFound();
  return <LessonPlayer key={lessonId} id={lessonId} />;
}

function LessonSkeleton() {
  return (
    <div>
      <div className="skeleton h-4 w-28 rounded" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <div>
          <div className="skeleton h-7 w-32 rounded-full" />
          <div className="skeleton mt-5 h-12 w-4/5 rounded-xl md:h-14" />
          <div className="skeleton mt-3 h-7 w-3/5 rounded-lg" />
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton h-8 w-24 rounded-full" />
            ))}
          </div>
          <div className="mt-8 space-y-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="skeleton h-4 w-2/3 rounded" />
            ))}
          </div>
          <div className="skeleton mt-9 h-12 w-44 rounded-full" />
        </div>
        <div className="skeleton h-[300px] rounded-[28px]" />
      </div>
    </div>
  );
}
