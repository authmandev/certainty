/**
 * Static, Laravel-free build of the landing page.
 *
 *   npm run build:landing-static  →  dist/landing/index.html
 *
 * The output is one self-contained HTML file (JS and CSS inlined) that can be
 * hosted anywhere. Inertia and the Wayfinder route helpers are replaced with
 * small shims, every app link becomes a `#` placeholder, and the page values
 * the server normally passes (price, currency, draft days, contact) are read
 * from `.env` at build time, with the same defaults as `config/certainty.php`.
 */
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, loadEnv } from 'vite-plus';
import { viteSingleFile } from 'vite-plugin-singlefile';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const staticRoot = fileURLToPath(
    new URL('./resources/js/static/landing', import.meta.url),
);
const shim = (file: string): string => `${staticRoot}/${file}`;

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, repoRoot, '');
    const price = Number(env.CERTAINTY_STUDY_PRICE);
    const days = Number.parseInt(env.CERTAINTY_DRAFT_DURATION_DAYS ?? '', 10);

    const landingProps = {
        price: Number.isFinite(price) && price > 0 ? price : 1200,
        currency: env.CERTAINTY_CURRENCY || 'SAR',
        draftDurationDays: Number.isFinite(days) && days > 0 ? days : 60,
        contact: {
            email: env.CERTAINTY_CONTACT_EMAIL || null,
            phone: env.CERTAINTY_CONTACT_PHONE || null,
        },
    };

    return {
        root: staticRoot,
        envDir: repoRoot,
        base: './',
        publicDir: false,
        plugins: [
            tailwindcss(),
            vue({
                template: {
                    transformAssetUrls: {
                        base: null,
                        includeAbsolute: false,
                    },
                },
            }),
            viteSingleFile(),
        ],
        resolve: {
            alias: [
                {
                    find: /^@inertiajs\/vue3$/,
                    replacement: shim('inertia-shim.ts'),
                },
                {
                    find: /^@\/routes(\/studies|\/admin)?$/,
                    replacement: shim('routes-shim.ts'),
                },
                {
                    find: /^@\//,
                    replacement: `${repoRoot}resources/js/`,
                },
            ],
        },
        define: {
            __LANDING_PROPS__: JSON.stringify(landingProps),
        },
        build: {
            outDir: `${repoRoot}dist/landing`,
            emptyOutDir: true,
        },
    };
});
