/**
 * Entry of the static, Laravel-free build of the landing page. Built with
 * `npm run build:landing-static` (see `vite.static.config.ts`) into one
 * self-contained HTML file.
 */
import './styles.css';
import { createApp, h } from 'vue';
import { initializeTheme } from '@/composables/useAppearance';
import PublicLayout from '@/layouts/public/PublicLayout.vue';
import Landing from '@/pages/public/Landing.vue';
import { staticPage } from './inertia-shim';

const app = createApp({
    render: () =>
        h(PublicLayout, null, {
            default: () => h(Landing, __LANDING_PROPS__),
        }),
});

app.config.globalProperties.$page = staticPage as never;

app.directive('focus', {
    mounted: (el: HTMLElement, shouldFocus) => {
        if (shouldFocus.value !== false) {
            el.focus();
        }
    },
});

initializeTheme();

app.mount('#app');
