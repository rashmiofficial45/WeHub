import type { Metadata } from "next";

export const siteTitle = "WeHub";
export const siteDescription = "Online courses for creators, educators, and learners.";

const shareImage = {
  url: "/wehub/share.png",
  width: 1200,
  height: 630,
  alt: "WeHub. Teach what you know. Learn by doing.",
};

// Next.js replaces nested metadata objects instead of merging them, so every page builds the full set.
export function shareMetadata(title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      siteName: siteTitle,
      title,
      description,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}
