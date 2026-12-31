"use client";

import dynamic from "next/dynamic";

// Studio only runs in the browser. Rendering it on the server also loads a bundled jsdom, which fails.
const StudioLoader = dynamic(() => import("./studio"), { ssr: false });

export default StudioLoader;
