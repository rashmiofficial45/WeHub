import { cache } from "react";
import { sanityFetch } from "../live";
import { defineQuery } from "groq";

// Share one lookup between the page and its metadata within a request.
const getCourseBySlug = cache(async (slug: string) => {
  const getCourseBySlugQuery =
    defineQuery(`*[_type == "course" && slug.current == $slug][0] {
      ...,
      "category": category->{name},
      "instructor": instructor->{name, bio, photo},
      "modules": modules[]-> {
        _id, title,
        "lessons": lessons[]->{_id, title}
      }
    }`);

  const course = await sanityFetch({
    query: getCourseBySlugQuery,
    params: { slug },
  });

  return course.data;
});

export default getCourseBySlug;
