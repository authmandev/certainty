<script setup lang="ts">
import { useStartStudyLink } from '@/composables/useStartStudyLink';
import { Link } from '@inertiajs/vue3';
import {
    ArrowLeft,
    BadgeCheck,
    ChevronDown,
    FileText,
    MousePointerClick,
    Pause,
    Play,
    Sparkles,
    TrendingUp,
} from '@lucide/vue';
import { ref, useTemplateRef } from 'vue';
import {
    sampleCapital,
    sampleIndicators,
    sampleProfit,
    sampleRevenue,
    sampleYears,
} from '@/components/landing/sampleData';
import { Button } from '@/components/ui/button';
import { useScrollScene } from '@/composables/useScrollScene';
import { formatNumber } from '@/lib/format';

const { formattedPrice } = defineProps<{
    formattedPrice: string;
}>();

const root = useTemplateRef<HTMLElement>('root');

const inputs = [
    { label: 'رأس المال المطلوب', value: sampleCapital.total },
    { label: 'الإيرادات الشهرية المتوقعة', value: 35_000 },
    { label: 'التكاليف الشهرية', value: 29_000 },
];

const kpis = [
    {
        label: 'متوسط صافي الربح السنوي',
        value: sampleIndicators.averageProfit,
        decimals: 0,
        suffix: '',
    },
    {
        label: 'الحصة السوقية',
        value: sampleIndicators.marketShare,
        decimals: 1,
        suffix: '%',
    },
    {
        label: 'استرداد رأس المال',
        value: sampleIndicators.paybackYears,
        decimals: 0,
        suffix: ' سنوات',
    },
];

const steps = ['أدخل بيانات مشروعك', 'شاهد النتائج فورًا', 'استلم تقريرك'];

const benefits = [
    'توقعات مالية حتى 15 سنة',
    'قائمة الدخل والتدفقات والميزانية',
    'تقرير PDF جاهز للممولين',
];

const maxRevenue = Math.max(...sampleRevenue);
const maxProfit = Math.max(...sampleProfit);

/**
 * Profit trend line. Year one sits on the right to follow the reading direction.
 */
const profitLine = sampleProfit
    .map(
        (value, index) =>
            `${index === 0 ? 'M' : 'L'}${280 - index * 65},${84 - (value / maxProfit) * 70}`,
    )
    .join(' ');

const activeStep = ref(steps.length - 1);
const isPlaying = ref(true);
let playback: gsap.core.Timeline | undefined;

function formatValue(value: number, decimals: number, suffix: string): string {
    return `${formatNumber(value, decimals)}${suffix}`;
}

function togglePlayback(): void {
    if (!playback) {
        return;
    }

    isPlaying.value = !isPlaying.value;
    playback.paused(!isPlaying.value);
}

/**
 * The product "video": a looping timeline that types the inputs, grows the
 * charts and hands over the report. The markup already holds the finished
 * frame, so reduced motion (or no JavaScript) shows the end result.
 */
useScrollScene(root, ({ gsap, ScrollTrigger, conditions, startSign }) => {
    if (conditions.reduceMotion || !root.value) {
        isPlaying.value = false;

        return;
    }

    gsap.from('[data-intro]', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
    });
    gsap.from('[data-scene]', {
        x: -startSign * 60,
        opacity: 0,
        duration: 1.1,
        delay: 0.2,
        ease: 'power3.out',
    });
    gsap.to('[data-float]', {
        y: -12,
        duration: 2.6,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        stagger: 0.8,
    });

    const counters = gsap.utils.toArray<HTMLElement>('[data-count]');
    const fields = gsap.utils.toArray<HTMLElement>('[data-field]');
    const fills = gsap.utils.toArray<HTMLElement>('[data-step-fill]');

    function countUp(
        timeline: gsap.core.Timeline,
        element: HTMLElement,
        position: string,
    ): void {
        const target = Number(element.dataset.count);
        const decimals = Number(element.dataset.decimals ?? 0);
        const suffix = element.dataset.suffix ?? '';
        const counter = { value: 0 };

        timeline.to(
            counter,
            {
                value: target,
                duration: 0.7,
                ease: 'power2.out',
                onUpdate: () => {
                    element.textContent = formatValue(
                        counter.value,
                        decimals,
                        suffix,
                    );
                },
            },
            position,
        );
    }

    const timeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.4,
        delay: 1,
    });

    timeline
        .call(() => {
            activeStep.value = 0;
            counters.forEach((element) => {
                element.textContent = formatValue(
                    0,
                    Number(element.dataset.decimals ?? 0),
                    element.dataset.suffix ?? '',
                );
            });
        })
        .set(fills, { scaleX: 0 })
        .set(fields, { opacity: 0.35 })
        .set('[data-bar]', { scaleY: 0 })
        .set('[data-line]', { strokeDashoffset: 1 })
        .set('[data-kpi]', { opacity: 0, y: 10 })
        .set('[data-report]', { opacity: 0, scale: 0.85, y: 16 })
        .fromTo('[data-screen]', { opacity: 0 }, { opacity: 1, duration: 0.4 })
        .addLabel('input');

    timeline.to(
        fills[0] ?? {},
        { scaleX: 1, duration: 2.6, ease: 'none' },
        'input',
    );
    fields.forEach((field, index) => {
        const position = `input+=${index * 0.8}`;
        const count = field.querySelector<HTMLElement>('[data-count]');

        timeline.to(field, { opacity: 1, duration: 0.25 }, position);

        if (count) {
            countUp(timeline, count, position);
        }
    });

    timeline
        .addLabel('results', '>+0.2')
        .call(
            () => {
                activeStep.value = 1;
            },
            [],
            'results',
        )
        .to(
            fills[1] ?? {},
            { scaleX: 1, duration: 2.4, ease: 'none' },
            'results',
        )
        .to(
            '[data-bar]',
            {
                scaleY: 1,
                duration: 0.7,
                stagger: 0.12,
                ease: 'back.out(1.6)',
            },
            'results',
        )
        .to(
            '[data-line]',
            { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' },
            'results+=0.3',
        )
        .to(
            '[data-kpi]',
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.25 },
            'results+=0.4',
        );
    gsap.utils
        .toArray<HTMLElement>('[data-kpi] [data-count]')
        .forEach((element, index) =>
            countUp(timeline, element, `results+=${0.4 + index * 0.25}`),
        );

    timeline
        .addLabel('report', '>+0.3')
        .call(
            () => {
                activeStep.value = 2;
            },
            [],
            'report',
        )
        .to(
            fills[2] ?? {},
            { scaleX: 1, duration: 1.8, ease: 'none' },
            'report',
        )
        .to(
            '[data-report]',
            {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.6,
                ease: 'back.out(1.8)',
            },
            'report',
        )
        .to({}, { duration: 2.4 })
        .to('[data-screen]', { opacity: 0, duration: 0.4 });

    playback = timeline;

    // Only play while the hero is on screen.
    ScrollTrigger.create({
        trigger: root.value,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
            if (isPlaying.value) {
                timeline.paused(!self.isActive);
            }
        },
    });

    if (!conditions.isDesktop) {
        return () => {
            playback = undefined;
        };
    }

    gsap.to('[data-scene]', {
        yPercent: -6,
        scale: 0.95,
        ease: 'none',
        scrollTrigger: {
            trigger: root.value,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
        },
    });

    const stage = root.value.querySelector<HTMLElement>('[data-stage]');
    const card = root.value.querySelector<HTMLElement>('[data-tilt]');

    if (!stage || !card || !window.matchMedia('(pointer: fine)').matches) {
        return () => {
            playback = undefined;
        };
    }

    gsap.set(card, { transformPerspective: 1400 });
    const rotateX = gsap.quickTo(card, 'rotationX', {
        duration: 0.6,
        ease: 'power3',
    });
    const rotateY = gsap.quickTo(card, 'rotationY', {
        duration: 0.6,
        ease: 'power3',
    });

    const onPointerMove = (event: PointerEvent): void => {
        const bounds = stage.getBoundingClientRect();
        rotateY(((event.clientX - bounds.left) / bounds.width - 0.5) * 10);
        rotateX(-((event.clientY - bounds.top) / bounds.height - 0.5) * 10);
    };
    const onPointerLeave = (): void => {
        rotateX(0);
        rotateY(0);
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);

    return () => {
        playback = undefined;
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
    };
});

const startStudy = useStartStudyLink();
</script>

<template>
    <section
        ref="root"
        class="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden"
    >
        <div class="absolute inset-0 -z-10" aria-hidden="true">
            <div
                class="bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
            ></div>
            <div
                class="absolute start-[-10%] -top-40 size-[40rem] animate-aurora rounded-full bg-primary/25 blur-3xl dark:bg-primary/20"
            ></div>
            <div
                class="absolute end-[-15%] top-1/3 size-[32rem] animate-aurora rounded-full bg-gold/20 blur-3xl [animation-delay:-6s] dark:bg-gold/10"
            ></div>
            <div
                class="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background"
            ></div>
        </div>

        <div
            class="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:py-16"
        >
            <div class="text-center lg:text-start">
                <span
                    data-intro
                    class="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1.5 text-sm font-medium text-primary shadow-sm backdrop-blur"
                >
                    <Sparkles class="size-4" />
                    دراسة جدوى مالية كاملة بسعر واحد
                </span>

                <h1
                    data-intro
                    class="mt-6 font-display text-4xl leading-[1.25] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl"
                >
                    اعرف هل سيربح مشروعك
                    <span
                        class="bg-gradient-to-l from-primary via-glow to-glow-end bg-clip-text text-transparent"
                        >قبل أن تستثمر فيه</span
                    >
                </h1>

                <p
                    data-intro
                    class="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground lg:mx-0"
                >
                    أدخل أرقام مشروعك، وشاهد الأرباح وفترة استرداد رأس المال
                    تتشكل أمامك لحظة بلحظة، ثم احصل على تقرير جدوى احترافي
                    بقوائمه المالية، جاهز للممولين والشركاء.
                </p>

                <div
                    data-intro
                    class="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
                >
                    <Button
                        size="lg"
                        class="group h-12 w-full px-7 text-base shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 sm:w-auto"
                        as-child
                    >
                        <Link :href="startStudy.href">
                            {{
                                startStudy.isAdmin
                                    ? 'الانتقال إلى لوحة الإدارة'
                                    : 'ابدأ دراستك الآن'
                            }}
                            <ArrowLeft
                                class="size-4 transition-transform group-hover:-translate-x-1"
                            />
                        </Link>
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        class="h-12 w-full bg-background/60 px-7 text-base backdrop-blur sm:w-auto"
                        as-child
                    >
                        <a href="#try">
                            <MousePointerClick class="size-4" />
                            جرّبها بأرقامك
                        </a>
                    </Button>
                </div>

                <p data-intro class="mt-6 text-sm text-muted-foreground">
                    <span class="font-semibold text-foreground tabular-nums">{{
                        formattedPrice
                    }}</span>
                    لدراسة كاملة · ابدأ مجانًا وادفع فقط قبل إصدار التقرير
                </p>

                <ul
                    data-intro
                    class="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground lg:justify-start"
                >
                    <li
                        v-for="benefit in benefits"
                        :key="benefit"
                        class="flex items-center gap-2"
                    >
                        <BadgeCheck class="size-4 text-primary" />
                        {{ benefit }}
                    </li>
                </ul>
            </div>

            <!-- The looping product scene -->
            <div data-scene class="relative px-2 sm:px-8 lg:px-0">
                <div
                    data-stage
                    class="relative mx-auto w-full max-w-[620px] [--chart-rev:var(--primary)]"
                >
                    <div
                        data-tilt
                        class="relative z-10 overflow-hidden rounded-2xl border border-white/60 bg-card/90 shadow-[0_30px_80px_-20px_rgb(15_40_60/0.35)] ring-1 ring-black/5 backdrop-blur-xl will-change-transform dark:border-white/10 dark:ring-white/5"
                    >
                        <div
                            class="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3"
                        >
                            <div class="flex items-center gap-2">
                                <span
                                    class="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary"
                                >
                                    <TrendingUp class="size-4" />
                                </span>
                                <span class="text-sm font-semibold"
                                    >دراسة: مقهى مختص</span
                                >
                            </div>
                            <span
                                class="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                                aria-live="polite"
                                >{{ steps[activeStep] }}</span
                            >
                        </div>

                        <div data-screen class="grid gap-4 p-4 sm:grid-cols-2">
                            <div class="space-y-2.5">
                                <p
                                    class="text-xs font-semibold text-muted-foreground"
                                >
                                    بيانات المشروع
                                </p>
                                <div
                                    v-for="input in inputs"
                                    :key="input.label"
                                    data-field
                                    class="rounded-xl border bg-background/70 px-3 py-2"
                                >
                                    <p
                                        class="text-[11px] text-muted-foreground"
                                    >
                                        {{ input.label }}
                                    </p>
                                    <p
                                        class="mt-0.5 font-display text-lg font-bold tabular-nums"
                                    >
                                        <span :data-count="input.value">{{
                                            formatNumber(input.value)
                                        }}</span>
                                        <span
                                            class="ms-0.5 inline-block h-4 w-px animate-pulse bg-primary align-middle"
                                        ></span>
                                    </p>
                                </div>
                            </div>

                            <div class="space-y-2.5">
                                <p
                                    class="text-xs font-semibold text-muted-foreground"
                                >
                                    النتائج المالية
                                </p>
                                <div
                                    v-for="kpi in kpis"
                                    :key="kpi.label"
                                    data-kpi
                                    class="flex items-center justify-between gap-2 rounded-xl bg-primary/5 px-3 py-2"
                                >
                                    <span
                                        class="text-[11px] text-muted-foreground"
                                        >{{ kpi.label }}</span
                                    >
                                    <span
                                        class="font-display text-base font-bold text-primary tabular-nums"
                                        :data-count="kpi.value"
                                        :data-decimals="kpi.decimals"
                                        :data-suffix="kpi.suffix"
                                        >{{
                                            formatValue(
                                                kpi.value,
                                                kpi.decimals,
                                                kpi.suffix,
                                            )
                                        }}</span
                                    >
                                </div>
                            </div>

                            <div
                                class="relative rounded-xl border bg-background/60 p-3 sm:col-span-2"
                            >
                                <div
                                    class="mb-2 flex items-center justify-between text-[11px] text-muted-foreground"
                                >
                                    <span
                                        >الإيرادات وصافي الربح لخمس سنوات</span
                                    >
                                    <span>مثال توضيحي</span>
                                </div>
                                <div class="relative h-24">
                                    <div
                                        class="absolute inset-0 flex items-end justify-between gap-3 px-2"
                                    >
                                        <div
                                            v-for="(
                                                revenue, index
                                            ) in sampleRevenue"
                                            :key="index"
                                            data-bar
                                            class="w-full origin-bottom rounded-t-md bg-primary/25"
                                            :style="{
                                                height: `${(revenue / maxRevenue) * 100}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <svg
                                        viewBox="0 0 300 90"
                                        preserveAspectRatio="none"
                                        class="absolute inset-0 size-full overflow-visible"
                                        style="direction: ltr"
                                        aria-hidden="true"
                                    >
                                        <path
                                            data-line
                                            :d="profitLine"
                                            fill="none"
                                            stroke="var(--gold)"
                                            stroke-width="3"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            vector-effect="non-scaling-stroke"
                                            pathLength="1"
                                            stroke-dasharray="1"
                                        />
                                    </svg>
                                </div>
                                <div
                                    class="mt-1 flex justify-between px-2 text-[10px] text-muted-foreground"
                                >
                                    <span
                                        v-for="year in sampleYears"
                                        :key="year"
                                        class="w-full text-center"
                                        >س{{ year }}</span
                                    >
                                </div>

                                <div
                                    data-report
                                    class="absolute end-3 top-9 flex items-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-lg sm:-top-3"
                                >
                                    <span
                                        class="flex size-8 items-center justify-center rounded-lg bg-gold/15 text-gold"
                                    >
                                        <FileText class="size-4" />
                                    </span>
                                    <span class="text-xs">
                                        <span class="block font-semibold"
                                            >تقرير الجدوى جاهز</span
                                        >
                                        <span class="text-muted-foreground"
                                            >PDF جاهز للطباعة</span
                                        >
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Video-style progress, with a pause control -->
                    <div
                        class="relative z-10 mx-auto mt-4 flex max-w-[620px] items-center gap-3"
                    >
                        <button
                            type="button"
                            class="flex size-9 shrink-0 items-center justify-center rounded-full border bg-card/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted"
                            :aria-label="
                                isPlaying ? 'إيقاف العرض مؤقتًا' : 'تشغيل العرض'
                            "
                            @click="togglePlayback"
                        >
                            <Pause v-if="isPlaying" class="size-4" />
                            <Play v-else class="size-4" />
                        </button>
                        <ol class="grid flex-1 grid-cols-3 gap-2">
                            <li v-for="(step, index) in steps" :key="step">
                                <div
                                    class="h-1 overflow-hidden rounded-full bg-muted"
                                >
                                    <div
                                        data-step-fill
                                        class="h-full rounded-full bg-primary ltr:origin-left rtl:origin-right"
                                    ></div>
                                </div>
                                <p
                                    class="mt-1.5 truncate text-[11px] transition-colors"
                                    :class="
                                        index === activeStep
                                            ? 'font-semibold text-foreground'
                                            : 'text-muted-foreground'
                                    "
                                >
                                    {{ index + 1 }}. {{ step }}
                                </p>
                            </li>
                        </ol>
                    </div>

                    <div
                        data-float
                        class="absolute -start-4 -top-7 z-20 hidden items-center gap-2 rounded-2xl border bg-card/90 px-3 py-2 text-xs shadow-xl backdrop-blur sm:flex lg:-start-8"
                        aria-hidden="true"
                    >
                        <span
                            class="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        >
                            <TrendingUp class="size-4" />
                        </span>
                        <span>
                            <span class="block text-muted-foreground"
                                >نمو الإيرادات</span
                            >
                            <span class="font-bold tabular-nums">+12%</span>
                        </span>
                    </div>
                    <div
                        data-float
                        class="absolute -end-3 bottom-24 z-20 hidden items-center gap-2 rounded-2xl border bg-card/90 px-3 py-2 text-xs shadow-xl backdrop-blur sm:flex lg:-end-8"
                        aria-hidden="true"
                    >
                        <BadgeCheck class="size-4 text-primary" />
                        <span class="font-semibold">قوائم مالية لكل سنة</span>
                    </div>
                </div>
            </div>
        </div>

        <a
            href="#features"
            class="absolute inset-x-0 bottom-5 mx-auto hidden w-fit flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground lg:flex"
        >
            مرّر لاكتشاف المزايا
            <ChevronDown class="size-4 animate-bounce" />
        </a>
    </section>
</template>
