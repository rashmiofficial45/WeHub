import Link from "next/link";
import { redirect } from "next/navigation";
import { toCourseCardData } from "@/components/CourseCard";
import { CourseCatalogBrowser } from "@/components/home/CourseCatalogBrowser";
import styles from "@/components/home/course-catalog.module.css";
import { courseSearchMaxLength, findCourses } from "@/lib/course-search";
import { getCourses } from "@/sanity/lib/courses/getCourses";

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ term?: string | string[] }>;
}) {
  const rawTerm = (await searchParams).term;
  if (typeof rawTerm !== "string" || !rawTerm.trim()) redirect("/");

  const term = rawTerm.trim().slice(0, courseSearchMaxLength);
  const catalog = (await getCourses("published")).flatMap((course) =>
    course.title && course.slug ? [{
      _id: course._id,
      title: course.title,
      slug: course.slug,
      category: course.category?.name ?? null,
      description: course.description ?? null,
      course,
    }] : [],
  );
  const entries = findCourses(catalog, term).map(({ course, slug }) => ({
    id: course._id,
    href: `/courses/${encodeURIComponent(slug)}`,
    ...toCourseCardData(course),
  }));

  return (
    <section className={styles.catalog} aria-labelledby="search-title">
      <div className={styles.container}>
        <Link href="/#courses" className="text-sm font-medium hover:underline">← All courses</Link>
        <h1 id="search-title" className="mt-6 mb-3 text-3xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">
          Search results for “{term}”
        </h1>
        {entries.length ? (
          <>
            <p className="mb-6 text-muted-foreground">
              {entries.length} {entries.length === 1 ? "course" : "courses"} found
            </p>
            <CourseCatalogBrowser key={term} entries={entries} />
          </>
        ) : (
          <p className="text-muted-foreground">No courses found. Try a shorter keyword or browse all courses.</p>
        )}
      </div>
    </section>
  );
}
