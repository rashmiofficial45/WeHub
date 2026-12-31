import { cache } from "react";
import { client } from "../adminClient";
import { defineQuery } from "groq";

const completionReader = client.withConfig({ useCdn: false });

export const getCompletedLessonIds = cache(async function getCompletedLessonIds(
    studentId: string,
    courseId: string
) {
    const completedLessonIdsQuery = defineQuery(`*[
      _type == "lessonCompletion" && student._ref == $studentId && course._ref == $courseId
    ]{"lessonId": lesson->_id}`);

    const completions = await completionReader.fetch(
        completedLessonIdsQuery,
        { studentId, courseId },
        { cache: "no-store" }
    );

    return completions.map(({ lessonId }) => lessonId);
});
