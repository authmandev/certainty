import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onMounted, onUnmounted } from 'vue';
import type { Ref } from 'vue';

export type SceneConditions = {
    /** Wide screen (lg and up) where pinned, scroll-scrubbed scenes run. */
    isDesktop: boolean;
    /** The visitor asked the system to reduce motion. */
    reduceMotion: boolean;
};

export type SceneTools = {
    gsap: typeof gsap;
    ScrollTrigger: typeof ScrollTrigger;
    conditions: SceneConditions;
    /**
     * Sign of a horizontal offset toward the inline start. In RTL the start is
     * on the right, so it is +1 there and -1 in LTR.
     */
    startSign: 1 | -1;
};

/**
 * Builds a GSAP scene scoped to one element. The setup runs inside
 * `gsap.matchMedia()`, so it is rebuilt when the breakpoint or the
 * reduced-motion preference changes, and everything it created (tweens,
 * ScrollTriggers, pins, inline styles) is reverted when the component
 * unmounts during an Inertia visit. GSAP is only touched after mount, which
 * keeps the page safe to render on the server.
 *
 * The setup may return a cleanup function for listeners it added itself.
 */
export function useScrollScene(
    scope: Ref<HTMLElement | null>,
    setup: (tools: SceneTools) => void | (() => void),
): void {
    let media: gsap.MatchMedia | undefined;

    onMounted(() => {
        if (!scope.value) {
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        const startSign =
            getComputedStyle(scope.value).direction === 'rtl' ? 1 : -1;

        media = gsap.matchMedia(scope.value);
        // GSAP only calls the setup while at least one condition matches, so
        // the two width queries make sure it always runs.
        media.add(
            {
                isDesktop: '(min-width: 1024px)',
                isMobile: '(max-width: 1023.98px)',
                reduceMotion: '(prefers-reduced-motion: reduce)',
            },
            (context) =>
                setup({
                    gsap,
                    ScrollTrigger,
                    conditions: context.conditions as SceneConditions,
                    startSign,
                }),
        );
    });

    onUnmounted(() => {
        media?.revert();
    });
}
