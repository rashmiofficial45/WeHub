import assert from "node:assert/strict";
import test from "node:test";
import { structure } from "../src/sanity/structure.ts";
import { createStructureBuilder } from "sanity/structure";

const schemaTypes = ["course", "instructor", "student", "category", "lessonCompletion"];
const schema = {
  get: (name) => schemaTypes.includes(name) ? { name, title: name } : undefined,
  getTypeNames: () => schemaTypes,
};
const builder = createStructureBuilder({ source: { schema, templates: [], document: { resolveNewDocumentOptions: () => [] } } });
const courseList = structure(builder).getItems()[0].getChild();
const openCourse = courseList.getChild();

test("new course intents reach the form with their initial template", () => {
  const editor = openCourse("new-course-id", { params: { template: "course" } });

  assert.equal(editor.getDocumentId(), "new-course-id");
  assert.equal(editor.getSchemaType(), "course");
  assert.equal(editor.getInitialValueTemplate(), "course");
});

test("existing courses still expose an editor and student enrollments", () => {
  const options = openCourse("existing-course-id", { params: {} }).getItems();
  assert.deepEqual(options.map((option) => option.getTitle()), ["Edit Course Content", "View Students"]);
  assert.equal(options[0].getChild().getDocumentId(), "existing-course-id");
  assert.deepEqual(options[1].getChild().getParams(), { courseId: "existing-course-id" });
});
