import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import storybook from "eslint-plugin-storybook";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    { ignores: ["dist", "storybook-static"] },
    js.configs.recommended,
    tseslint.configs.recommended,
    storybook.configs["flat/recommended"],
    prettier,
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
        rules: {
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    ignoreRestSiblings: true,
                },
            ],
            "no-debugger": "warn",
            "no-console": [
                "warn",
                {
                    allow: ["warn", "error"],
                },
            ],
        },
    }
);
