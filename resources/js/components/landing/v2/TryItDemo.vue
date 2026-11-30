<script setup lang="ts">
import { useStartStudyLink } from '@/composables/useStartStudyLink';
import { Link } from '@inertiajs/vue3';
import {
    ArrowLeft,
    Coffee,
    Info,
    ShoppingBag,
    UtensilsCrossed,
    Wrench,
} from '@lucide/vue';
import { computed, reactive } from 'vue';
import AnimatedNumber from '@/components/landing/AnimatedNumber.vue';
import DonutChart from '@/components/landing/DonutChart.vue';
import Reveal from '@/components/landing/Reveal.vue';
import SectionHeading from '@/components/landing/SectionHeading.vue';
import {
    defaultDemoInput,
    DEMO_YEARS,
    projectDemo,
} from '@/components/landing/v2/demoModel';
import type { DemoInput } from '@/components/landing/v2/demoModel';
import { Button } from '@/components/ui/button';
import {
    currencySymbol,
    formatCurrency,
    formatNumber,
    formatPercent,
} from '@/lib/format';

const { currency } = defineProps<{
    currency: string;
}>();

type Field = {
    key: keyof DemoInput;
    label: string;
    min: number;
    max: number;
    step: number;
    kind: 'money' | 'percent';
};

const fields: Field[] = [
    {
        key: 'capital',
        label: 'رأس المال المطلوب',
        min: 50_000,
        max: 2_000_000,
        step: 10_000,
        kind: 'money',
    },
    {
        key: 'monthlyRevenue',
        label: 'الإيرادات الشهرية المتوقعة',
        min: 5_000,
        max: 300_000,
        step: 1_000,
        kind: 'money',
    },
    {
        key: 'monthlyCosts',
        label: 'التكاليف الشهرية (رواتب، إيجار، مواد)',
        min: 2_000,
        max: 250_000,
        step: 1_000,
        kind: 'money',
    },
    {
        key: 'growthPercent',
        label: 'نمو الإيرادات السنوي',
        min: 0,
        max: 40,
        step: 1,
        kind: 'percent',
    },
    {
        key: 'loanPercent',
        label: 'نسبة التمويل بالقروض',
        min: 0,
        max: 80,
        step: 5,
        kind: 'percent',
    },
];

const presets: { label: string; icon: typeof Coffee; input: DemoInput }[] = [
    { label: 'مقهى', icon: Coffee, input: defaultDemoInput },
    {
        label: 'متجر إلكتروني',
        icon: ShoppingBag,
        input: {
            capital: 120_000,
            monthlyRevenue: 28_000,
            monthlyCosts: 22_000,
            growthPercent: 20,
            loanPercent: 0,
        },
    },
    {
        label: 'مطعم',
        icon: UtensilsCrossed,
        input: {
            capital: 600_000,
            monthlyRevenue: 70_000,
            monthlyCosts: 60_000,
            growthPercent: 8,
            loanPercent: 50,
        },
    },
    {
        label: 'ورشة صيانة',
        icon: Wrench,
        input: {
            capital: 200_000,
            monthlyRevenue: 30_000,
            monthlyCosts: 24_000,
            growthPercent: 6,
            loanPercent: 30,
        },
    },
];

const input = reactive<DemoInput>({ ...defaultDemoInput });
const result = computed(() => projectDemo(input));
const symbol = computed(() => currencySymbol(currency));

const activePreset = computed(
    () =>
        presets.find((preset) =>
            fields.every(
                (field) => preset.input[field.key] === input[field.key],
            ),
        )?.label,
);

function applyPreset(preset: DemoInput): void {
    Object.assign(input, preset);
}

function onSlide(key: keyof DemoInput, event: Event): void {
    input[key] = Number((event.target as HTMLInputElement).value);
}

function display(field: Field): string {
    return field.kind === 'money'
        ? formatCurrency(input[field.key], currency)
        : formatPercent(input[field.key], 0);
}

/**
 * The filled part of a slider track. It is measured from the inline start,
 * so it grows from the right in RTL like the thumb does.
 */
function fillPercent(field: Field): string {
    return `${((input[field.key] - field.min) / (field.max - field.min)) * 100}%`;
}

const chartMax = computed(() =>
    Math.max(
        ...result.value.years.flatMap((year) => [
            year.revenue,
            Math.abs(year.profit),
        ]),
        1,
    ),
);

function barHeight(value: number): string {
    const percent = Math.max((Math.abs(value) / chartMax.value) * 100, 2);

    return `${percent.toFixed(2)}%`;
}

const fundingSegments = computed(() => [
    {
        label: 'تمويل ذاتي',
        value: Math.max(result.value.selfFinanced, 0.0001),
        color: 'var(--primary)',
    },
    {
        label: 'قروض',
        value: Math.max(result.value.loan, 0.0001),
        color: 'var(--gold)',
    },
]);

const outlook = computed(() => {
    const { averageProfit, paybackYears } = result.value;

    if (averageProfit <= 0) {
        return {
            label: 'التكاليف أعلى من الإيرادات بهذه الأرقام',
            tone: 'bg-destructive/10 text-destructive',
        };
    }

    if (paybackYears === null) {
        return {
            label: `مربح، لكن الاسترداد يتجاوز ${DEMO_YEARS} سنوات`,
            tone: 'bg-gold/15 text-amber-700 dark:text-gold',
        };
    }

    return {
        label: `يسترد رأس المال خلال ${formatNumber(paybackYears, 1)} سنة تقريبًا`,
        tone: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    };
});

const startStudy = useStartStudyLink();
</script>

<template>
    <section
        id="try"
        class="relative scroll-mt-20 overflow-hidden bg-muted/30 py-24 sm:py-32"
    >
        <div
            class="bg-grid-pattern absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
            aria-hidden="true"
        ></div>

        <div class="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
                eyebrow="جرّبها الآن"
                title="حرّك الأرقام وشاهد مشروعك يتغير أمامك"
                description="بدون حساب وبدون تسجيل. هذه تجربة مبسطة لما ستراه داخل الدراسة الكاملة."
            />

            <Reveal class="mt-14 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
                <!-- Inputs -->
                <div class="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
                    <p class="text-sm font-semibold text-muted-foreground">
                        ابدأ بمثال جاهز
                    </p>
                    <div class="mt-3 flex flex-wrap gap-2">
                        <button
                            v-for="preset in presets"
                            :key="preset.label"
                            type="button"
                            class="flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-all"
                            :class="
                                activePreset === preset.label
                                    ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
                                    : 'hover:border-primary/40 hover:bg-primary/5'
                            "
                            :aria-pressed="activePreset === preset.label"
                            @click="applyPreset(preset.input)"
                        >
                            <component :is="preset.icon" class="size-4" />
                            {{ preset.label }}
                        </button>
                    </div>

                    <div class="mt-8 space-y-7">
                        <div v-for="field in fields" :key="field.key">
                            <div
                                class="flex items-baseline justify-between gap-3"
                            >
                                <label
                                    :for="`demo-${field.key}`"
                                    class="text-sm font-medium"
                                    >{{ field.label }}</label
                                >
                                <span
                                    class="font-display text-base font-bold text-primary tabular-nums"
                                    >{{ display(field) }}</span
                                >
                            </div>
                            <input
                                :id="`demo-${field.key}`"
                                type="range"
                                class="demo-range mt-3 w-full"
                                :min="field.min"
                                :max="field.max"
                                :step="field.step"
                                :value="input[field.key]"
                                :aria-valuetext="display(field)"
                                :style="{ '--fill': fillPercent(field) }"
                                @input="onSlide(field.key, $event)"
                            />
                        </div>
                    </div>
                </div>

                <!-- Live results -->
                <div
                    class="relative overflow-hidden rounded-3xl border bg-card p-6 shadow-[0_30px_80px_-30px_rgb(15_40_60/0.35)] sm:p-8"
                    aria-live="polite"
                >
                    <div
                        class="absolute -end-24 -top-24 size-64 rounded-full bg-primary/10 blur-3xl"
                        aria-hidden="true"
                    ></div>

                    <div class="relative flex flex-wrap items-center gap-2">
                        <span
                            class="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-gold"
                        >
                            <Info class="size-3.5" />
                            مثال توضيحي — الأرقام التقديرية للتجربة فقط
                        </span>
                        <span
                            class="rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                            :class="outlook.tone"
                            >{{ outlook.label }}</span
                        >
                    </div>

                    <div class="relative mt-6 grid grid-cols-2 gap-3">
                        <div class="rounded-2xl bg-primary/5 p-4">
                            <p class="text-xs text-muted-foreground">
                                متوسط صافي الربح السنوي
                            </p>
                            <p
                                class="mt-1 font-display text-2xl font-bold sm:text-3xl"
                                :class="
                                    result.averageProfit < 0
                                        ? 'text-destructive'
                                        : 'text-primary'
                                "
                            >
                                <AnimatedNumber
                                    :value="Math.round(result.averageProfit)"
                                    :duration="600"
                                />
                                <span
                                    class="ms-1 text-sm font-medium text-muted-foreground"
                                    >{{ symbol }}</span
                                >
                            </p>
                        </div>
                        <div class="rounded-2xl bg-primary/5 p-4">
                            <p class="text-xs text-muted-foreground">
                                هامش الربح
                            </p>
                            <p
                                class="mt-1 font-display text-2xl font-bold sm:text-3xl"
                            >
                                <AnimatedNumber
                                    :value="result.profitMargin"
                                    :decimals="1"
                                    :duration="600"
                                />%
                            </p>
                        </div>
                        <div class="rounded-2xl bg-primary/5 p-4">
                            <p class="text-xs text-muted-foreground">
                                استرداد رأس المال
                            </p>
                            <p
                                class="mt-1 font-display text-2xl font-bold sm:text-3xl"
                            >
                                <template v-if="result.paybackYears !== null">
                                    <AnimatedNumber
                                        :value="result.paybackYears"
                                        :decimals="1"
                                        :duration="600"
                                    />
                                    <span
                                        class="ms-1 text-sm font-medium text-muted-foreground"
                                        >سنة</span
                                    >
                                </template>
                                <span v-else class="text-lg"
                                    >أكثر من {{ DEMO_YEARS }} سنوات</span
                                >
                            </p>
                        </div>
                        <div
                            class="flex items-center gap-3 rounded-2xl bg-primary/5 p-4"
                        >
                            <div class="size-14 shrink-0">
                                <DonutChart
                                    :segments="fundingSegments"
                                    :thickness="18"
                                />
                            </div>
                            <div class="text-xs">
                                <p class="text-muted-foreground">التمويل</p>
                                <p class="mt-1 font-semibold tabular-nums">
                                    قروض
                                    {{ formatPercent(input.loanPercent, 0) }}
                                </p>
                                <p class="text-muted-foreground tabular-nums">
                                    ذاتي
                                    {{
                                        formatPercent(
                                            100 - input.loanPercent,
                                            0,
                                        )
                                    }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="relative mt-6 rounded-2xl border p-4">
                        <div
                            class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
                        >
                            <span class="font-semibold text-foreground"
                                >أول {{ DEMO_YEARS }} سنوات</span
                            >
                            <span class="flex items-center gap-3">
                                <span class="flex items-center gap-1.5"
                                    ><span
                                        class="size-2.5 rounded-full bg-primary/30"
                                    ></span
                                    >الإيرادات</span
                                >
                                <span class="flex items-center gap-1.5"
                                    ><span
                                        class="size-2.5 rounded-full bg-gold"
                                    ></span
                                    >صافي الربح</span
                                >
                            </span>
                        </div>
                        <div class="mt-4 flex h-40 items-end gap-3">
                            <div
                                v-for="year in result.years"
                                :key="year.year"
                                class="flex h-full flex-1 flex-col justify-end"
                            >
                                <div class="flex h-full items-end gap-1">
                                    <div
                                        class="flex-1 rounded-t-md bg-primary/30 transition-[height] duration-500 ease-out"
                                        :style="{
                                            height: barHeight(year.revenue),
                                        }"
                                        :title="
                                            formatCurrency(
                                                year.revenue,
                                                currency,
                                            )
                                        "
                                    ></div>
                                    <div
                                        class="flex-1 rounded-t-md transition-[height,background-color] duration-500 ease-out"
                                        :class="
                                            year.profit < 0
                                                ? 'bg-destructive/70'
                                                : 'bg-gold'
                                        "
                                        :style="{
                                            height: barHeight(year.profit),
                                        }"
                                        :title="
                                            formatCurrency(
                                                year.profit,
                                                currency,
                                            )
                                        "
                                    ></div>
                                </div>
                                <p
                                    class="mt-2 text-center text-[11px] text-muted-foreground"
                                >
                                    السنة {{ year.year }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div
                        class="relative mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row"
                    >
                        <p class="text-sm text-muted-foreground">
                            الدراسة الكاملة تحسب كل بند بالتفصيل حتى 15 سنة، مع
                            القوائم المالية والتقرير.
                        </p>
                        <Button
                            size="lg"
                            class="group h-11 w-full shrink-0 px-6 shadow-lg shadow-primary/25 sm:w-auto"
                            as-child
                        >
                            <Link :href="startStudy.href">
                                {{
                                    startStudy.isAdmin
                                        ? 'الانتقال إلى لوحة الإدارة'
                                        : 'احصل على الدراسة الكاملة'
                                }}
                                <ArrowLeft
                                    class="size-4 transition-transform group-hover:-translate-x-1"
                                />
                            </Link>
                        </Button>
                    </div>
                </div>
            </Reveal>
        </div>
    </section>
</template>

<style scoped>
/*
 * A themed native slider. The filled track is painted from the inline start,
 * which is the right edge in RTL, matching where the thumb starts.
 */
.demo-range {
    appearance: none;
    height: 0.5rem;
    border-radius: 9999px;
    background: linear-gradient(
        to left,
        var(--primary) var(--fill),
        var(--muted) var(--fill)
    );
    cursor: pointer;
}

.demo-range:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 4px;
}

.demo-range::-webkit-slider-thumb {
    appearance: none;
    width: 1.375rem;
    height: 1.375rem;
    border-radius: 9999px;
    background: var(--background);
    border: 3px solid var(--primary);
    box-shadow: 0 4px 12px -2px
        color-mix(in oklab, var(--primary) 45%, transparent);
    transition: transform 0.15s ease;
}

.demo-range:active::-webkit-slider-thumb {
    transform: scale(1.15);
}

.demo-range::-moz-range-thumb {
    width: 1.375rem;
    height: 1.375rem;
    border-radius: 9999px;
    background: var(--background);
    border: 3px solid var(--primary);
    box-shadow: 0 4px 12px -2px
        color-mix(in oklab, var(--primary) 45%, transparent);
}
</style>
