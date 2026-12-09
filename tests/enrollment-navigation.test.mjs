import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/components/EnrollButton.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
});

async function clickEnroll(url) {
    const calls = [];
    const exports = {};
    let pending;
    const element = (type, props) => ({ type, props });
    const modules = {
        "@clerk/nextjs": { useUser: () => ({ user: { id: "synthetic-student" }, isLoaded: true }) },
        "lucide-react": {},
        "next/link": () => {},
        "next/navigation": { useRouter: () => ({ push: (href) => calls.push(["router", href]) }) },
        "react/jsx-runtime": { jsx: element, jsxs: element },
        react: {
            useState: (value) => [value, () => {}],
            useTransition: () => [false, (callback) => { pending = callback(); }],
        },
        "../../action/createStripeCheckout": { default: async () => ({ url }) },
    };
    runInNewContext(outputText, {
        exports,
        require: (name) => modules[name],
        window: { location: { assign: (href) => calls.push(["document", href]) } },
    });
    const tree = exports.default({ courseId: "synthetic-course", isEnrolled: false });
    tree.props.children.find((child) => child?.type === "button").props.onClick();
    await pending;
    return calls;
}

test("free enrollment leaves the active router via document navigation", async () => {
    const url = "/dashboard/courses/synthetic-course";
    assert.deepEqual(await clickEnroll(url), [["document", url]]);
});

test("Stripe Sandbox checkout still opens through document navigation", async () => {
    const url = "https://checkout.stripe.com/c/pay/cs_test_synthetic";
    assert.deepEqual(await clickEnroll(url), [["document", url]]);
});
