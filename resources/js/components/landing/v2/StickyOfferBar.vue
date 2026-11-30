<script setup lang="ts">
import { useStartStudyLink } from '@/composables/useStartStudyLink';
import { Link } from '@inertiajs/vue3';
import { ArrowLeft } from '@lucide/vue';
import { useMediaQuery, useWindowScroll, useWindowSize } from '@vueuse/core';
import { computed } from 'vue';
import { Button } from '@/components/ui/button';

const { formattedPrice } = defineProps<{
    formattedPrice: string;
}>();

const { y } = useWindowScroll();
const { height } = useWindowSize();
const isDesktop = useMediaQuery('(min-width: 1024px)');

/**
 * The one offer stays one tap away. On phones the bar appears once the hero is
 * scrolled past; on wide screens it waits until the pinned features scene is
 * done so it never covers it. It steps aside near the closing call to action.
 */
const isVisible = computed(() => {
    if (typeof document === 'undefined') {
        return false;
    }

    const pageHeight = document.documentElement.scrollHeight;
    const demoTop = document.getElementById('try')?.offsetTop ?? 0;
    const showFrom = isDesktop.value
        ? demoTop - height.value * 0.5
        : height.value * 0.85;

    return y.value > showFrom && y.value + height.value < pageHeight - 700;
});

const startStudy = useStartStudyLink();
</script>

<template>
    <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-y-full opacity-0"
        leave-active-class="transition duration-200 ease-in"
        leave-to-class="translate-y-full opacity-0"
    >
        <div
            v-if="isVisible"
            class="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:bottom-4 sm:px-0 sm:pb-0"
        >
            <div
                class="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border bg-background/90 p-2 ps-4 shadow-2xl shadow-primary/10 backdrop-blur-xl"
            >
                <p class="text-sm leading-tight">
                    <span class="block font-semibold">دراسة جدوى كاملة</span>
                    <span class="text-muted-foreground tabular-nums"
                        >{{ formattedPrice }} · ابدأ مجانًا</span
                    >
                </p>
                <Button class="group shrink-0 rounded-xl" as-child>
                    <Link :href="startStudy.href">
                        {{ startStudy.isAdmin ? 'لوحة الإدارة' : 'ابدأ الآن' }}
                        <ArrowLeft
                            class="size-4 transition-transform group-hover:-translate-x-1"
                        />
                    </Link>
                </Button>
            </div>
        </div>
    </Transition>
</template>
