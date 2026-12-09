const mock = new URL("./fulfillment-services.mjs", import.meta.url).href;

const stubs = new Set([
  "@/sanity/lib/adminClient",
  "@/sanity/lib/courses/getCourseById",
  "@/sanity/lib/image",
  "../adminClient",
  "@clerk/nextjs/server",
  "server-only",
]);

export function resolve(specifier, context, nextResolve) {
  if (stubs.has(specifier)) {
    return { url: mock, shortCircuit: true };
  }
  if (specifier === "next/cache" || specifier === "next/server") {
    return nextResolve(`${specifier}.js`, context);
  }
  if (specifier.startsWith("@/")) {
    const source = new URL(`../../src/${specifier.slice(2)}.ts`, import.meta.url);
    return nextResolve(source.href, context);
  }
  if (specifier.startsWith("./") && !specifier.endsWith(".ts") &&
      context.parentURL?.includes("/src/sanity/lib/student/")) {
    return nextResolve(`${specifier}.ts`, context);
  }
  return nextResolve(specifier, context);
}
