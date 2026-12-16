/**
 * Stand-in for `@inertiajs/vue3` in the static build of the landing page
 * (`vite.static.config.ts`). It covers only what the landing page and the
 * public layout use: `Link`, `usePage` and `Head`.
 */
import { defineComponent, h, reactive } from 'vue';
import type { PropType, VNode } from 'vue';

type Href = string | { url: string };

const page = reactive({
    component: 'public/Landing',
    url: '/',
    props: {
        name: import.meta.env.VITE_APP_NAME || 'Certainty',
        auth: { user: null as null | { role?: string } },
    },
});

export function usePage(): typeof page {
    return page;
}

/** Exposed as `$page` for templates that read it directly. */
export const staticPage = page;

/**
 * App links have no app to open in the static copy, so they point to `#`
 * and do nothing when clicked instead of jumping to the top of the page.
 */
export const Link = defineComponent({
    name: 'StaticLink',
    props: {
        href: { type: [String, Object] as PropType<Href>, default: '#' },
    },
    setup(props, { slots }) {
        return () => {
            const url =
                typeof props.href === 'string' ? props.href : props.href.url;

            return h(
                'a',
                {
                    href: url,
                    onClick: (event: MouseEvent) => {
                        if (url === '#') {
                            event.preventDefault();
                        }
                    },
                },
                slots.default?.(),
            );
        };
    },
});

const appName = import.meta.env.VITE_APP_NAME || 'Certainty';

/** Applies the page title and description meta, then renders nothing. */
export const Head = defineComponent({
    name: 'StaticHead',
    props: {
        title: { type: String, default: '' },
    },
    setup(props, { slots }) {
        if (props.title) {
            document.title = `${props.title} - ${appName}`;
        }

        const children = (slots.default?.() ?? []) as VNode[];

        for (const child of children) {
            const attrs = (child.props ?? {}) as Record<string, string>;

            if (child.type === 'meta' && attrs.name && attrs.content) {
                let meta = document.querySelector<HTMLMetaElement>(
                    `meta[name="${attrs.name}"]`,
                );

                if (!meta) {
                    meta = document.createElement('meta');
                    meta.name = attrs.name;
                    document.head.appendChild(meta);
                }

                meta.content = attrs.content;
            }
        }

        return () => null;
    },
});
