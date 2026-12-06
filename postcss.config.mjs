/**
 * @file postcss.config.mjs
 * @author Asifur Rahman
 * @description PostCSS config. Its only plugin is Tailwind CSS v4, which reads its tokens from
 * `src/app/globals.css`.
 */

const config = {
  plugins: { '@tailwindcss/postcss': {} },
};

export default config;
