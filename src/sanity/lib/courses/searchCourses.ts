import { defineQuery } from "groq";
import { cache } from "react";
import type { CourseSearchEntry } from "@/lib/course-search";
import { sanityFetch } from "../live";

const searchIndexQuery = defineQuery(`*[_type == "course" && defined(slug.current) && defined(title)] {
  _id,
  title,
  "slug": slug.current,
  "category": category->name,
  description
}`);

export const getCourseSearchIndex = cache(async (): Promise<CourseSearchEntry[]> => {
  const { data } = await sanityFetch({ query: searchIndexQuery, perspective: "published" });
  // The query already excludes these, but its generated type cannot express that.
  return data.flatMap(({ title, slug, ...course }) =>
    title !== null && slug !== null ? [{ ...course, title, slug }] : [],
  );
});
