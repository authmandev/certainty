<script setup lang="ts">
import {
    CalendarRange,
    Check,
    Download,
    FileText,
    Table2,
    Target,
} from '@lucide/vue';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import { computed, ref, useTemplateRef } from 'vue';
import AppLogoIcon from '@/components/AppLogoIcon.vue';
import DonutChart from '@/components/landing/DonutChart.vue';
import {
    sampleCapital,
    sampleCosts,
    sampleIndicators,
    sampleProfit,
    sampleRevenue,
    sampleStatements,
    sampleYears,
} from '@/components/landing/sampleData';
import SectionHeading from '@/components/landing/SectionHeading.vue';
import TrendChart from '@/components/landing/TrendChart.vue';
import { useScrollScene } from '@/composables/useScrollScene';
import { formatNumber, formatPercent } from '@/lib/format';

type Benefit = {
    key: 'projections' | 'statements' | 'pricing' | 'report';
    icon: typeof CalendarRange;
    tab: string;
    title: string;
    text: string;
    points: string[];
};

const benefits: Benefit[] = [
    {
        key: 'projections',
        icon: CalendarRange,
        tab: 'التوقعات',
        title: 'توقعات مالية حتى 15 سنة',
        text: 'اختر مدة الدراسة وشاهد الإيرادات والتكاليف وصافي الربح لكل سنة، بنسب النمو التي تحددها أنت.',
        points: ['نمو سنوي للإيرادات والتكاليف', 'صافي ربح كل سنة بوضوح'],
    },
    {
        key: 'statements',
        icon: Table2,
        tab: 'القوائم المالية',
        title: 'القوائم المالية الثلاث لكل سنة',
        text: 'قائمة الدخل والتدفقات النقدية والميزانية تُبنى تلقائيًا من بياناتك وتصلك في التقرير النهائي، دون جداول أو معادلات.',
        points: ['قائمة الدخل', 'التدفقات النقدية', 'الميزانية'],
    },
    {
        key: 'pricing',
        icon: Target,
        tab: 'التسعير والتمويل',
        title: 'تسعير مبني على التكلفة',
        text: 'اعرف سعر التعادل لكل منتج وهامش ربحك وحصتك السوقية، وكيف يتوزع رأس المال بين التمويل الذاتي والقروض.',
        points: ['سعر التعادل وهامش الربح', 'فترة استرداد رأس المال'],
    },
    {
        key: 'report',
        icon: FileText,
        tab: 'التقرير',
        title: 'تقرير جدوى احترافي بصيغة PDF',
        text: 'عند الانتهاء تحصل على تقرير متكامل جاهز للطباعة والمشاركة مع البنوك والممولين والشركاء.',
        points: ['جاهز للطباعة والمشاركة', 'يُحفظ بنسخ عند كل إصدار'],
    },
];

const chartSeries = [
    {
        label: 'الإيرادات',
        values: sampleRevenue,
        color: 'var(--primary)',
        fill: true,
    },
    {
        label: 'التكاليف',
        values: sampleCosts,
        color: 'oklch(0.65 0.03 250)',
    },
    {
        label: 'صافي الربح',
        values: sampleProfit,
        color: 'var(--gold)',
        fill: true,
    },
];

const chartLabels = sampleYears.map((year) => `السنة ${year}`);

const capitalSegments = [
    {
        label: 'تمويل ذاتي',
        value: sampleCapital.selfFinanced,
        color: 'var(--primary)',
    },
    { label: 'قروض', value: sampleCapital.loan, color: 'var(--gold)' },
];

const root = useTemplateRef<HTMLElement>('root');
const stage = useTemplateRef<HTMLElement>('stage');
const activeIndex = ref(0);
const progress = ref(0);
const isPinned = ref(false);
let trigger: ScrollTrigger | undefined;

/**
 * Remounting the active screen replays its entrance animations every time
 * the visitor reaches it.
 */
const activationCount = ref(0);

function activate(index: number): void {
    if (index !== activeIndex.value) {
        activeIndex.value = index;
        activationCount.value++;
    }
}

function selectBenefit(index: number): void {
    if (!trigger) {
        activate(index);

        return;
    }

    const span = trigger.end - trigger.start;

    window.scrollTo({
        top: trigger.start + (span * index) / (benefits.length - 1) + 1,
        behavior: 'smooth',
    });
}

const progressStyle = computed(() => ({
    transform: `scaleX(${isPinned.value ? progress.value : (activeIndex.value + 1) / benefits.length})`,
}));

/**
 * On wide screens the section pins under the header and scrolling moves
 * through the benefits while the product screen changes in place. Phones and
 * reduced motion get the same content stacked (or switched with the tabs).
 */
useScrollScene(root, ({ ScrollTrigger: Trigger, conditions }) => {
    if (!conditions.isDesktop || conditions.reduceMotion || !stage.value) {
        return;
    }

    isPinned.value = true;

    trigger = Trigger.create({
        trigger: stage.value,
        pin: true,
        start: 'top top+=64',
        end: () => `+=${window.innerHeight * (benefits.length - 1) * 0.9}`,
        snap: {
            snapTo: 1 / (benefits.length - 1),
            duration: { min: 0.2, max: 0.6 },
            ease: 'power1.inOut',
        },
        onUpdate: (self) => {
            progress.value = self.progress;
            activate(Math.round(self.progress * (benefits.length - 1)));
        },
    });

    return () => {
        trigger = undefined;
        isPinned.value = false;
    };
});
</script>

<template>
    <section id="features" ref="root" class="relative scroll-mt-16">
        <div
            ref="stage"
            class="py-24 sm:py-28 lg:flex lg:min-h-[calc(100svh-4rem)] lg:flex-col lg:justify-center lg:py-10"
        >
            <div class="mx-auto w-full max-w-7xl px-4 sm:px-6">
                <SectionHeading
                    eyebrow="المزايا"
                    title="كل ما يحتاجه قرارك الاستثماري في دراسة واحدة"
                    description="مرّر لتشاهد المنتج يعمل أمامك، أو اختر الميزة التي تهمك."
                />

                <div
                    class="mx-auto mt-8 hidden w-fit gap-1 rounded-full border bg-muted/40 p-1 lg:flex"
                    role="group"
                    aria-label="مزايا الدراسة"
                >
                    <button
                        v-for="(benefit, index) in benefits"
                        :key="benefit.key"
                        type="button"
                        class="flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all"
                        :class="
                            index === activeIndex
                                ? 'bg-background font-semibold text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                        "
                        :aria-pressed="index === activeIndex"
                        @click="selectBenefit(index)"
                    >
                        <component :is="benefit.icon" class="size-4" />
                        {{ benefit.tab }}
                    </button>
                </div>

                <div
                    class="relative mt-14 space-y-20 lg:mt-10 lg:h-[27rem] lg:space-y-0"
                >
                    <article
                        v-for="(benefit, index) in benefits"
                        :key="benefit.key"
                        class="grid items-center gap-8 transition-all duration-700 ease-out lg:absolute lg:inset-0 lg:grid-cols-[1fr_1.25fr] lg:gap-14"
                        :class="
                            index === activeIndex
                                ? 'lg:translate-y-0 lg:opacity-100'
                                : 'lg:pointer-events-none lg:translate-y-8 lg:opacity-0'
                        "
                    >
                        <div>
                            <p
                                class="text-sm font-semibold text-primary tabular-nums"
                            >
                                الميزة {{ index + 1 }} من {{ benefits.length }}
                            </p>
                            <div class="mt-3 flex items-center gap-3">
                                <span
                                    class="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"
                                >
                                    <component
                                        :is="benefit.icon"
                                        class="size-5"
                                    />
                                </span>
                                <h3
                                    class="font-display text-2xl leading-snug font-bold sm:text-3xl"
                                >
                                    {{ benefit.title }}
                                </h3>
                            </div>
                            <p
                                class="mt-5 text-lg leading-relaxed text-pretty text-muted-foreground"
                            >
                                {{ benefit.text }}
                            </p>
                            <ul class="mt-6 space-y-2.5">
                                <li
                                    v-for="point in benefit.points"
                                    :key="point"
                                    class="flex items-center gap-2.5 text-sm"
                                >
                                    <span
                                        class="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                    >
                                        <Check class="size-3" />
                                    </span>
                                    {{ point }}
                                </li>
                            </ul>
                        </div>

                        <!-- Product screen for this benefit -->
                        <div
                            :key="
                                index === activeIndex
                                    ? `active-${activationCount}`
                                    : 'idle'
                            "
                            class="relative overflow-hidden rounded-3xl border bg-card/90 p-5 shadow-[0_30px_80px_-30px_rgb(15_40_60/0.35)] sm:p-6"
                        >
                            <div
                                class="absolute -end-20 -top-20 size-56 rounded-full bg-primary/10 blur-3xl"
                                aria-hidden="true"
                            ></div>

                            <template v-if="benefit.key === 'projections'">
                                <div
                                    class="relative mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
                                >
                                    <span
                                        v-for="item in chartSeries"
                                        :key="item.label"
                                        class="flex items-center gap-1.5"
                                    >
                                        <span
                                            class="size-2.5 rounded-full"
                                            :style="{ background: item.color }"
                                        ></span>
                                        {{ item.label }}
                                    </span>
                                    <span class="ms-auto">مثال توضيحي</span>
                                </div>
                                <TrendChart
                                    :series="chartSeries"
                                    :labels="chartLabels"
                                    :height="260"
                                />
                            </template>

                            <template v-else-if="benefit.key === 'statements'">
                                <div
                                    class="relative mb-4 flex items-center justify-between"
                                >
                                    <p class="font-display font-bold">
                                        {{ sampleStatements.income.title }}
                                    </p>
                                    <span class="text-xs text-muted-foreground"
                                        >مثال توضيحي</span
                                    >
                                </div>
                                <div class="relative overflow-x-auto">
                                    <table class="w-full text-sm">
                                        <thead>
                                            <tr
                                                class="border-b text-xs text-muted-foreground"
                                            >
                                                <th
                                                    class="py-2 text-start font-medium"
                                                >
                                                    البند
                                                </th>
                                                <th
                                                    v-for="year in 3"
                                                    :key="year"
                                                    class="py-2 text-end font-medium"
                                                >
                                                    السنة {{ year }}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr
                                                v-for="(
                                                    row, rowIndex
                                                ) in sampleStatements.income
                                                    .rows"
                                                :key="row.label"
                                                class="animate-in border-b duration-500 fill-mode-both fade-in slide-in-from-bottom-2 last:border-0"
                                                :class="
                                                    row.emphasis
                                                        ? 'font-bold text-primary'
                                                        : ''
                                                "
                                                :style="{
                                                    animationDelay: `${rowIndex * 90}ms`,
                                                }"
                                            >
                                                <td class="py-2.5">
                                                    {{ row.label }}
                                                </td>
                                                <td
                                                    v-for="(
                                                        value, valueIndex
                                                    ) in row.values"
                                                    :key="valueIndex"
                                                    class="num py-2.5 text-end tabular-nums"
                                                >
                                                    {{ formatNumber(value) }}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="relative mt-4 flex gap-2">
                                    <span
                                        v-for="statement in sampleStatements"
                                        :key="statement.title"
                                        class="rounded-full border px-3 py-1 text-xs"
                                        :class="
                                            statement.title ===
                                            sampleStatements.income.title
                                                ? 'border-primary/30 bg-primary/10 text-primary'
                                                : 'text-muted-foreground'
                                        "
                                        >{{ statement.title }}</span
                                    >
                                </div>
                            </template>

                            <template v-else-if="benefit.key === 'pricing'">
                                <div
                                    class="relative grid gap-6 sm:grid-cols-[1fr_auto]"
                                >
                                    <div class="space-y-5">
                                        <p class="font-display font-bold">
                                            تسعير منتج: كوب قهوة مختصة
                                        </p>
                                        <div>
                                            <div
                                                class="mb-1.5 flex justify-between text-sm text-muted-foreground"
                                            >
                                                <span>سعر التعادل</span
                                                ><span class="tabular-nums"
                                                    >11.40</span
                                                >
                                            </div>
                                            <div
                                                class="h-2.5 rounded-full bg-muted"
                                            >
                                                <div
                                                    class="h-full w-[57%] animate-in rounded-full bg-gold duration-1000 fill-mode-both slide-in-from-start"
                                                ></div>
                                            </div>
                                        </div>
                                        <div>
                                            <div
                                                class="mb-1.5 flex justify-between text-sm text-muted-foreground"
                                            >
                                                <span>سعر البيع</span
                                                ><span class="tabular-nums"
                                                    >18.00</span
                                                >
                                            </div>
                                            <div
                                                class="h-2.5 rounded-full bg-muted"
                                            >
                                                <div
                                                    class="h-full w-[90%] animate-in rounded-full bg-primary delay-200 duration-1000 fill-mode-both slide-in-from-start"
                                                ></div>
                                            </div>
                                        </div>
                                        <div
                                            class="grid grid-cols-3 gap-2 pt-2"
                                        >
                                            <div
                                                class="rounded-xl bg-primary/5 p-3"
                                            >
                                                <p
                                                    class="text-[11px] text-muted-foreground"
                                                >
                                                    هامش الربح
                                                </p>
                                                <p
                                                    class="mt-1 font-display font-bold tabular-nums"
                                                >
                                                    {{
                                                        formatPercent(
                                                            sampleIndicators.profitMargin,
                                                        )
                                                    }}
                                                </p>
                                            </div>
                                            <div
                                                class="rounded-xl bg-primary/5 p-3"
                                            >
                                                <p
                                                    class="text-[11px] text-muted-foreground"
                                                >
                                                    الحصة السوقية
                                                </p>
                                                <p
                                                    class="mt-1 font-display font-bold tabular-nums"
                                                >
                                                    {{
                                                        formatPercent(
                                                            sampleIndicators.marketShare,
                                                        )
                                                    }}
                                                </p>
                                            </div>
                                            <div
                                                class="rounded-xl bg-primary/5 p-3"
                                            >
                                                <p
                                                    class="text-[11px] text-muted-foreground"
                                                >
                                                    الاسترداد
                                                </p>
                                                <p
                                                    class="mt-1 font-display font-bold tabular-nums"
                                                >
                                                    {{
                                                        sampleIndicators.paybackYears
                                                    }}
                                                    سنوات
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="text-center">
                                        <div class="relative mx-auto size-36">
                                            <DonutChart
                                                :segments="capitalSegments"
                                                :thickness="16"
                                            />
                                            <div
                                                class="absolute inset-0 flex flex-col items-center justify-center"
                                            >
                                                <span
                                                    class="text-[11px] text-muted-foreground"
                                                    >رأس المال</span
                                                >
                                                <span
                                                    class="font-display font-bold tabular-nums"
                                                    >{{
                                                        formatNumber(
                                                            sampleCapital.total,
                                                        )
                                                    }}</span
                                                >
                                            </div>
                                        </div>
                                        <ul
                                            class="mt-3 space-y-1 text-xs text-muted-foreground"
                                        >
                                            <li
                                                v-for="segment in capitalSegments"
                                                :key="segment.label"
                                                class="flex items-center justify-center gap-1.5"
                                            >
                                                <span
                                                    class="size-2.5 rounded-full"
                                                    :style="{
                                                        background:
                                                            segment.color,
                                                    }"
                                                ></span>
                                                {{ segment.label }}
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </template>

                            <template v-else>
                                <div
                                    class="relative grid items-center gap-6 sm:grid-cols-[1.2fr_1fr]"
                                >
                                    <div
                                        class="relative mx-auto w-full max-w-xs animate-in rounded-lg border bg-background p-5 shadow-xl duration-700 fill-mode-both zoom-in-95 fade-in"
                                    >
                                        <div class="flex items-center gap-2">
                                            <AppLogoIcon
                                                class="size-6 fill-current text-primary"
                                            />
                                            <span
                                                class="text-xs font-semibold text-muted-foreground"
                                                >تقرير دراسة الجدوى</span
                                            >
                                        </div>
                                        <p
                                            class="mt-4 font-display text-lg font-bold"
                                        >
                                            مقهى مختص
                                        </p>
                                        <div class="mt-3 space-y-1.5">
                                            <div
                                                class="h-1.5 w-full rounded-full bg-muted"
                                            ></div>
                                            <div
                                                class="h-1.5 w-5/6 rounded-full bg-muted"
                                            ></div>
                                            <div
                                                class="h-1.5 w-2/3 rounded-full bg-muted"
                                            ></div>
                                        </div>
                                        <div
                                            class="mt-4 flex h-16 items-end gap-1.5"
                                        >
                                            <div
                                                v-for="(
                                                    value, barIndex
                                                ) in sampleRevenue"
                                                :key="barIndex"
                                                class="w-full animate-in rounded-t bg-primary/30 duration-700 fill-mode-both slide-in-from-bottom-4"
                                                :style="{
                                                    height: `${(value / Math.max(...sampleRevenue)) * 100}%`,
                                                    animationDelay: `${300 + barIndex * 80}ms`,
                                                }"
                                            ></div>
                                        </div>
                                        <div class="mt-4 space-y-1.5">
                                            <div
                                                class="h-1.5 w-full rounded-full bg-muted"
                                            ></div>
                                            <div
                                                class="h-1.5 w-3/4 rounded-full bg-muted"
                                            ></div>
                                        </div>
                                    </div>
                                    <div class="space-y-3">
                                        <div
                                            v-for="(section, sectionIndex) in [
                                                'ملخص المشروع والسوق',
                                                'القوائم المالية لكل سنة',
                                                'المؤشرات وتحليل SWOT',
                                            ]"
                                            :key="section"
                                            class="flex animate-in items-center gap-2 rounded-xl border bg-background/70 px-3 py-2.5 text-sm duration-500 fill-mode-both fade-in slide-in-from-bottom-2"
                                            :style="{
                                                animationDelay: `${400 + sectionIndex * 150}ms`,
                                            }"
                                        >
                                            <Check
                                                class="size-4 text-primary"
                                            />
                                            {{ section }}
                                        </div>
                                        <div
                                            class="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"
                                        >
                                            <Download class="size-4" />
                                            تحميل التقرير PDF
                                        </div>
                                    </div>
                                </div>
                            </template>
                        </div>
                    </article>
                </div>

                <div
                    class="mx-auto mt-10 hidden h-1 max-w-md overflow-hidden rounded-full bg-muted lg:block"
                    aria-hidden="true"
                >
                    <div
                        class="h-full rounded-full bg-gradient-to-l from-primary to-gold transition-transform duration-300 ltr:origin-left rtl:origin-right"
                        :style="progressStyle"
                    ></div>
                </div>
            </div>
        </div>
    </section>
</template>
