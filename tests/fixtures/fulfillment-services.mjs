export const learner = "user_synthetic_learner";
export const otherLearner = "user_synthetic_other";
export const course = {
  _id: "course-synthetic",
  slug: { current: "synthetic-course" },
  title: "Synthetic course",
  price: 12.34,
};

const profiles = new Map([[learner, { _id: "student-learner" }], [otherLearner, { _id: "student-other" }]]);
export const enrollments = new Map();
export const sessionRequests = [];
export let signedInAs = learner;

export function setSignedInAs(id) {
  signedInAs = id;
}

export async function auth() {
  return { userId: signedInAs };
}

export async function currentUser() {
  return signedInAs ? { id: signedInAs } : null;
}

export async function clerkClient() {
  return {
    users: {
      async getUser(id) {
        if (id !== signedInAs || !profiles.has(id)) throw new Error("Unexpected identity");
        return { id, emailAddresses: [{ emailAddress: "learner@example.test" }] };
      },
    },
  };
}

export const publishedClient = {
  async fetch(query, params) {
    if (query.includes('_type == "course"')) return params.courseId === course._id ? course : null;
    if (query.includes('_type == "student"')) return profiles.get(params.clerkId) ?? null;
    if (query.includes('_type == "enrollment"') && params.paymentId) {
      return [...enrollments.values()].find((document) => document.paymentId === params.paymentId) ?? null;
    }
    if (query.includes('_type == "enrollment"') && params.studentId && params.courseId) {
      return [...enrollments.values()].some((document) =>
        document.student._ref === params.studentId && document.course._ref === params.courseId);
    }
    throw new Error("Unexpected Sanity query");
  },
};

export const client = {
  async createIfNotExists(document) {
    if (document._type !== "enrollment") throw new Error("Unexpected write scope");
    enrollments.set(document._id, enrollments.get(document._id) ?? document);
    return enrollments.get(document._id);
  },
};

export default async function getCourseById(id) {
  return id === course._id ? course : null;
}

export function urlFor() {
  throw new Error("No fixture image is configured");
}
