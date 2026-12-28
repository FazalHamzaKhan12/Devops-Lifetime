export default [
    {
        files: ["**/*.js"],

        languageOptions: {
            globals: {
                console: "readonly",
                process: "readonly"
            }
        },

        rules: {
            "no-unused-vars": "error",
            "no-undef": "error",
            "semi": ["error", "always"]
        }
    }
];
