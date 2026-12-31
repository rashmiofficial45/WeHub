import { sanityFetch } from "../live";
import { defineQuery } from "groq";

export async function getCourses(perspective?: "published") {
  const getCoursesQuery = defineQuery(`*[_type == "course"] {
    ...,
    "slug": slug.current,
    "category": category->{...},
    "instructor": instructor->{...}
  }`);

  const courses = await sanityFetch({ query: getCoursesQuery, perspective });
  return courses.data;
}
