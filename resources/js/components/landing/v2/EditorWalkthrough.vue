<script setup lang="ts">
import {
    Check,
    CloudCheck,
    LoaderCircle,
    MousePointer2,
    Pause,
    Play,
    RotateCcw,
} from '@lucide/vue';
import {
    useIntersectionObserver,
    usePreferredReducedMotion,
} from '@vueuse/core';
import { computed, onUnmounted, reactive, ref, useTemplateRef } from 'vue';
import AnimatedNumber from '@/components/landing/AnimatedNumber.vue';
import SectionHeading from '@/components/landing/SectionHeading.vue';
import { projectDemo } from '@/components/landing/v2/demoModel';
import type { DemoInput } from '@/components/landing/v2/demoModel';
import { currencySymbol, formatNumber } from '@/lib/format';

const { currency } = defineProps<{
    currency: string;
}>();

type FieldKey = keyof DemoInput;
type SectionKey = 'basic' | 'market' | 'costs' | 'sales' | 'swot';

type Chapter = {
    title: string;
    caption: string;
    section: SectionKey;
    edits: { field: FieldKey; value: string }[];
    /** Time to let the visitor look at the result before moving on. */
    hold: number;
};

/**
 * The same five sections as the real editor (`CalculateStudyProgressService`).
 * Only costs and sales are typed into; the others show as already done.
 */
const sections: { key: SectionKey; title: string }[] = [
    { key: 'basic', title: 'معلومات أساسية' },
    { key: 'market', title: 'دراسة السوق' },
    { key: 'costs', title: 'التكاليف' },
    { key: 'sales', title: 'المبيعات' },
    { key: 'swot', title: 'تحليل SWOT' },
];

const fields: {
    key: FieldKey;
    label: string;
    kind: 'money' | 'percent';
    section: SectionKey;
}[] = [
    {
        key: 'capital',
        label: 'رأس المال المطلوب',
        kind: 'money',
        section: 'costs',
    },
    {
        key: 'monthlyCosts',
        label: 'التكاليف الشهرية',
        kind: 'money',
        section: 'costs',
    },
    {
        key: 'loanPercent',
        label: 'نسبة التمويل بالقروض',
        kind: 'percent',
        section: 'costs',
    },
    {
        key: 'monthlyRevenue',
        label: 'الإيرادات الشهرية المتوقعة',
        kind: 'money',
        section: 'sales',
    },
    {
        key: 'growthPercent',
        label: 'نمو الإيرادات السنوي',
        kind: 'percent',
        section: 'sales',
    },
];

const chapters: Chapter[] = [
    {
        title: 'التكاليف',
        caption: 'أدخل رأس المال وتكاليفك الشهرية',
        section: 'costs',
        edits: [
            { field: 'capital', value: '350000' },
            { field: 'monthlyCosts', value: '29000' },
            { field: 'loanPercent', value: '40' },
        ],
        hold: 900,
    },
    {
        title: 'المبيعات',
        caption: 'أضف الإيرادات المتوقعة، والملخص المالي يظهر فورًا',
        section: 'sales',
        edits: [
            { field: 'monthlyRevenue', value: '35000' },
            { field: 'growthPercent', value: '12' },
        ],
        hold: 1800,
    },
    {
        title: 'ماذا لو؟',
        caption: 'ماذا لو زادت مبيعاتك؟ غيّر الرقم وشاهد الأرباح تتغير',
        section: 'sales',
        edits: [{ field: 'monthlyRevenue', value: '45000' }],
        hold: 2600,
    },
];

const lastChapter = chapters.length - 1;

const blankInput = (): Record<FieldKey, string> => ({
    capital: '',
    monthlyRevenue: '',
    monthlyCosts: '',
    growthPercent: '',
    loanPercent: '',
});

/** What is "typed" in each field right now. */
const typed = reactive(blankInput());
/** The values as of the last autosave; the results panel reads only these. */
const saved = reactive(blankInput());

const activeSection = ref<SectionKey>('sales');
const activeField = ref<FieldKey | null>(null);
const chapterIndex = ref(lastChapter);
const saveState = ref<'idle' | 'saving' | 'saved'>('saved');
const justRecalculated = ref(false);

const cursor = reactive({ x: 0, y: 0, visible: false, pressing: false });
const isPlaying = ref(false);
const hasStarted = ref(false);
let pausedByScroll = false;
let runId = 0;

const frame = useTemplateRef<HTMLElement>('frame');
const reducedMotion = usePreferredReducedMotion();
const symbol = computed(() => currencySymbol(currency));

function numeric(values: Record<FieldKey, string>): DemoInput {
    return {
        capital: Number(values.capital || 0),
        monthlyRevenue: Number(values.monthlyRevenue || 0),
        monthlyCosts: Number(values.monthlyCosts || 0),
        growthPercent: Number(values.growthPercent || 0),
        loanPercent: Number(values.loanPercent || 0),
    };
}

/**
 * Like the real editor's preview, there is nothing to show until the draft
 * has enough data to calculate.
 */
const result = computed(() => {
    const input = numeric(saved);

    return input.capital > 0 && input.monthlyRevenue > 0
        ? projectDemo(input)
        : null;
});

const progress = computed(() => {
    const done = { basic: 1, market: 1, swot: 0 } as Record<string, number>;

    for (const key of ['costs', 'sales'] as const) {
        const sectionFields = fields.filter((field) => field.section === key);
        done[key] =
            sectionFields.filter((field) => saved[field.key] !== '').length /
            sectionFields.length;
    }

    return Math.round(
        (Object.values(done).reduce((sum, value) => sum + value, 0) /
            sections.length) *
            100,
    );
});

function isSectionComplete(key: SectionKey): boolean {
    if (key === 'basic' || key === 'market') {
        return true;
    }

    return (
        key !== 'swot' &&
        fields
            .filter((field) => field.section === key)
            .every((field) => saved[field.key] !== '')
    );
}

const visibleFields = computed(() =>
    fields.filter((field) => field.section === activeSection.value),
);

function displayValue(key: FieldKey, kind: 'money' | 'percent'): string {
    if (typed[key] === '') {
        return '';
    }

    return kind === 'money'
        ? formatNumber(Number(typed[key]))
        : `${typed[key]}%`;
}

const maxBar = computed(() =>
    Math.max(
        ...(result.value?.years ?? []).flatMap((year) => [
            year.revenue,
            Math.abs(year.profit),
        ]),
        1,
    ),
);

function barHeight(value: number): string {
    return `${Math.max((Math.abs(value) / maxBar.value) * 100, 3).toFixed(2)}%`;
}

/* ------------------------------------------------------------------ */
/* Playback: a small script runner with pausable, cancellable waits.   */
/* ------------------------------------------------------------------ */

class Cancelled extends Error {}

function nextFrame(): Promise<void> {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Waits `ms` of playing time: the clock stops while paused, and a newer run
 * (restart, chapter jump, unmount) cancels the old one.
 */
async function wait(ms: number, id: number): Promise<void> {
    let elapsed = 0;
    let last = performance.now();

    while (elapsed < ms) {
        await nextFrame();

        if (id !== runId) {
            throw new Cancelled();
        }

        const now = performance.now();

        if (isPlaying.value) {
            elapsed += now - last;
        }

        last = now;
    }
}

async function pointAt(selector: string, id: number): Promise<void> {
    const target = frame.value?.querySelector<HTMLElement>(selector);

    if (!frame.value || !target) {
        return;
    }

    const frameBox = frame.value.getBoundingClientRect();
    const box = target.getBoundingClientRect();

    cursor.visible = true;
    cursor.x = box.left - frameBox.left + box.width * 0.35;
    cursor.y = box.top - frameBox.top + box.height * 0.6;
    await wait(700, id);
    cursor.pressing = true;
    await wait(160, id);
    cursor.pressing = false;
}

async function autosave(id: number): Promise<void> {
    saveState.value = 'saving';
    await wait(650, id);
    Object.assign(saved, typed);
    saveState.value = 'saved';
    justRecalculated.value = true;
    await wait(500, id);
    justRecalculated.value = false;
}

async function typeInto(
    field: FieldKey,
    value: string,
    id: number,
): Promise<void> {
    await pointAt(`[data-walk="${field}"]`, id);
    activeField.value = field;

    while (typed[field] !== '') {
        typed[field] = typed[field].slice(0, -1);
        await wait(55, id);
    }

    for (const character of value) {
        typed[field] += character;
        saveState.value = 'idle';
        await wait(85 + Math.random() * 70, id);
    }

    activeField.value = null;
    await autosave(id);
}

async function playChapter(index: number, id: number): Promise<void> {
    const chapter = chapters[index];

    if (!chapter) {
        return;
    }

    chapterIndex.value = index;

    if (activeSection.value !== chapter.section) {
        await pointAt(`[data-walk="step-${chapter.section}"]`, id);
        activeSection.value = chapter.section;
        await wait(450, id);
    }

    for (const edit of chapter.edits) {
        await typeInto(edit.field, edit.value, id);
    }

    await wait(chapter.hold, id);
}

/**
 * Puts the editor in the state it has at the start of a chapter, so the
 * chapter buttons can jump straight to it.
 */
function applyUpTo(index: number): void {
    Object.assign(typed, blankInput());

    chapters.slice(0, index).forEach((chapter) =>
        chapter.edits.forEach((edit) => {
            typed[edit.field] = edit.value;
        }),
    );

    Object.assign(saved, typed);
    activeSection.value = chapters[Math.max(index - 1, 0)]?.section ?? 'costs';
    activeField.value = null;
    saveState.value = index === 0 ? 'idle' : 'saved';
}

async function run(from: number, id: number): Promise<void> {
    try {
        let start = from;

        for (;;) {
            for (let index = start; index < chapters.length; index++) {
                await playChapter(index, id);
            }

            cursor.visible = false;
            await wait(1200, id);
            applyUpTo(0);
            start = 0;
            await wait(500, id);
        }
    } catch (error) {
        if (!(error instanceof Cancelled)) {
            throw error;
        }
    }
}

function startFrom(index: number): void {
    runId++;
    hasStarted.value = true;
    isPlaying.value = true;
    applyUpTo(index);
    void run(index, runId);
}

function togglePlayback(): void {
    if (!hasStarted.value) {
        startFrom(0);

        return;
    }

    pausedByScroll = false;
    isPlaying.value = !isPlaying.value;
}

/** The finished frame, shown before playback and with reduced motion. */
function showFinalFrame(): void {
    applyUpTo(chapters.length);
    activeSection.value = chapters[lastChapter]?.section ?? 'sales';
    chapterIndex.value = lastChapter;
}

showFinalFrame();

useIntersectionObserver(
    frame,
    ([entry]) => {
        if (entry?.isIntersecting) {
            if (!hasStarted.value && reducedMotion.value !== 'reduce') {
                startFrom(0);
            } else if (pausedByScroll) {
                pausedByScroll = false;
                isPlaying.value = true;
            }
        } else if (isPlaying.value) {
            pausedByScroll = true;
            isPlaying.value = false;
        }
    },
    { threshold: 0.35 },
);

onUnmounted(() => {
    runId++;
});
</script>

<template>
    <section id="walkthrough" class="relative scroll-mt-20 py-24 sm:py-32">
        <div class="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
                eyebrow="شاهدها تعمل"
                title="أدخل رقمًا واحدًا، وشاهد دراستك تتحدث"
                description="هكذا تبدو الدراسة من الداخل: كل تعديل يُحفظ تلقائيًا، والملخص المالي يُعاد حسابه أمامك."
            />

            <div class="relative mx-auto mt-14 max-w-6xl">
                <div
                    class="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-l from-primary/15 via-transparent to-gold/15 blur-2xl"
                    aria-hidden="true"
                ></div>

                <!-- The "video" frame -->
                <div
                    ref="frame"
                    class="relative overflow-hidden rounded-3xl border bg-card shadow-[0_40px_100px_-30px_rgb(15_40_60/0.4)]"
                    role="img"
                    aria-label="عرض متحرك لإدخال بيانات دراسة الجدوى وتحديث الملخص المالي تلقائيًا"
                >
                    <!-- Window bar -->
                    <div
                        class="flex items-center gap-3 border-b bg-muted/40 px-4 py-3"
                        aria-hidden="true"
                    >
                        <span class="flex gap-1.5">
                            <span
                                class="size-2.5 rounded-full bg-red-400/70"
                            ></span>
                            <span
                                class="size-2.5 rounded-full bg-amber-400/70"
                            ></span>
                            <span
                                class="size-2.5 rounded-full bg-emerald-400/70"
                            ></span>
                        </span>
                        <span
                            class="hidden flex-1 truncate rounded-md bg-background/80 px-3 py-1 text-xs text-muted-foreground sm:block"
                            dir="ltr"
                            >/studies/CS-000042/edit</span
                        >
                        <span class="ms-auto flex items-center gap-1.5 text-xs">
                            <template v-if="saveState === 'saving'">
                                <LoaderCircle
                                    class="size-3.5 animate-spin text-muted-foreground"
                                />
                                <span class="text-muted-foreground"
                                    >جارٍ الحفظ…</span
                                >
                            </template>
                            <template v-else-if="saveState === 'saved'">
                                <CloudCheck
                                    class="size-3.5 text-emerald-600 dark:text-emerald-400"
                                />
                                <span class="text-muted-foreground"
                                    >تم الحفظ</span
                                >
                            </template>
                            <span v-else class="text-muted-foreground"
                                >تعديلات غير محفوظة</span
                            >
                        </span>
                    </div>

                    <div
                        class="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 sm:p-5 lg:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1.15fr)]"
                        aria-hidden="true"
                    >
                        <!-- Stepper -->
                        <div>
                            <p class="font-display font-bold">مقهى مختص</p>
                            <div class="mt-2 flex items-center gap-2">
                                <div
                                    class="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                                >
                                    <div
                                        class="h-full rounded-full bg-primary transition-[width] duration-700"
                                        :style="{ width: `${progress}%` }"
                                    ></div>
                                </div>
                                <span
                                    class="text-xs text-muted-foreground tabular-nums"
                                    >{{ progress }}%</span
                                >
                            </div>
                            <ol class="mt-4 flex flex-wrap gap-1.5 lg:flex-col">
                                <li
                                    v-for="(section, index) in sections"
                                    :key="section.key"
                                    :data-walk="`step-${section.key}`"
                                    class="flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors"
                                    :class="
                                        activeSection === section.key
                                            ? 'bg-primary/10 font-semibold text-primary'
                                            : 'text-muted-foreground'
                                    "
                                >
                                    <span
                                        class="flex size-6 items-center justify-center rounded-full border text-[11px] font-bold transition-colors"
                                        :class="
                                            isSectionComplete(section.key)
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : ''
                                        "
                                    >
                                        <Check
                                            v-if="
                                                isSectionComplete(section.key)
                                            "
                                            class="size-3"
                                        />
                                        <template v-else>{{
                                            index + 1
                                        }}</template>
                                    </span>
                                    {{ section.title }}
                                </li>
                            </ol>
                        </div>

                        <!-- Form -->
                        <div class="rounded-2xl border bg-background/60 p-4">
                            <Transition
                                mode="out-in"
                                enter-active-class="transition duration-300 ease-out"
                                enter-from-class="opacity-0 translate-y-2"
                                leave-active-class="transition duration-150 ease-in"
                                leave-to-class="opacity-0"
                            >
                                <div :key="activeSection">
                                    <p class="font-display font-bold">
                                        {{
                                            sections.find(
                                                (section) =>
                                                    section.key ===
                                                    activeSection,
                                            )?.title
                                        }}
                                    </p>
                                    <div class="mt-4 space-y-4">
                                        <div
                                            v-for="field in visibleFields"
                                            :key="field.key"
                                        >
                                            <p class="text-xs font-medium">
                                                {{ field.label }}
                                            </p>
                                            <div
                                                :data-walk="field.key"
                                                class="mt-1.5 flex h-10 items-center rounded-lg border bg-background px-3 text-sm transition-shadow"
                                                :class="
                                                    activeField === field.key
                                                        ? 'border-primary ring-3 ring-primary/20'
                                                        : ''
                                                "
                                            >
                                                <span
                                                    class="font-semibold tabular-nums"
                                                    >{{
                                                        displayValue(
                                                            field.key,
                                                            field.kind,
                                                        )
                                                    }}</span
                                                >
                                                <span
                                                    v-if="
                                                        activeField ===
                                                        field.key
                                                    "
                                                    class="ms-0.5 inline-block h-4 w-px animate-pulse bg-primary"
                                                ></span>
                                                <span
                                                    v-if="
                                                        typed[field.key] ===
                                                            '' &&
                                                        activeField !==
                                                            field.key
                                                    "
                                                    class="text-muted-foreground/60"
                                                    >—</span
                                                >
                                                <span
                                                    v-if="
                                                        field.kind === 'money'
                                                    "
                                                    class="ms-auto text-xs text-muted-foreground"
                                                    >{{ symbol }}</span
                                                >
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Transition>
                        </div>

                        <!-- Live results -->
                        <div
                            class="rounded-2xl border p-4 transition-shadow duration-500"
                            :class="
                                justRecalculated
                                    ? 'shadow-lg ring-2 shadow-primary/10 ring-primary/30'
                                    : ''
                            "
                        >
                            <div class="flex items-center justify-between">
                                <p class="font-display font-bold">
                                    الملخص المالي
                                </p>
                                <span class="text-[11px] text-muted-foreground"
                                    >مثال توضيحي</span
                                >
                            </div>

                            <div
                                v-if="!result"
                                class="mt-4 flex h-[16.5rem] flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center"
                            >
                                <div class="flex h-14 items-end gap-1.5">
                                    <span
                                        v-for="bar in 5"
                                        :key="bar"
                                        class="w-3 animate-pulse rounded-t bg-muted"
                                        :style="{ height: `${bar * 18}%` }"
                                    ></span>
                                </div>
                                <p
                                    class="max-w-[14rem] text-xs text-muted-foreground"
                                >
                                    أكمل بيانات التكاليف والمبيعات لعرض الملخص
                                    المالي
                                </p>
                            </div>

                            <template v-else>
                                <div class="mt-4 grid grid-cols-3 gap-2">
                                    <div class="rounded-xl bg-primary/5 p-2.5">
                                        <p
                                            class="text-[10px] text-muted-foreground"
                                        >
                                            متوسط صافي الربح
                                        </p>
                                        <p
                                            class="mt-1 font-display text-base font-bold sm:text-lg"
                                            :class="
                                                result.averageProfit < 0
                                                    ? 'text-destructive'
                                                    : 'text-primary'
                                            "
                                        >
                                            <AnimatedNumber
                                                :value="
                                                    Math.round(
                                                        result.averageProfit,
                                                    )
                                                "
                                                :duration="700"
                                            />
                                        </p>
                                    </div>
                                    <div class="rounded-xl bg-primary/5 p-2.5">
                                        <p
                                            class="text-[10px] text-muted-foreground"
                                        >
                                            التمويل الذاتي
                                        </p>
                                        <p
                                            class="mt-1 font-display text-base font-bold sm:text-lg"
                                        >
                                            <AnimatedNumber
                                                :value="
                                                    Math.round(
                                                        result.selfFinanced,
                                                    )
                                                "
                                                :duration="700"
                                            />
                                        </p>
                                    </div>
                                    <div class="rounded-xl bg-primary/5 p-2.5">
                                        <p
                                            class="text-[10px] text-muted-foreground"
                                        >
                                            استرداد رأس المال
                                        </p>
                                        <p
                                            class="mt-1 font-display text-base font-bold sm:text-lg"
                                        >
                                            <template
                                                v-if="
                                                    result.paybackYears !== null
                                                "
                                            >
                                                <AnimatedNumber
                                                    :value="result.paybackYears"
                                                    :decimals="1"
                                                    :duration="700"
                                                />
                                                <span
                                                    class="ms-0.5 text-xs font-medium text-muted-foreground"
                                                    >سنة</span
                                                >
                                            </template>
                                            <span v-else class="text-xs"
                                                >أكثر من 5 سنوات</span
                                            >
                                        </p>
                                    </div>
                                </div>

                                <div class="mt-4 flex h-36 items-end gap-2.5">
                                    <div
                                        v-for="year in result.years"
                                        :key="year.year"
                                        class="flex h-full flex-1 flex-col justify-end"
                                    >
                                        <div
                                            class="flex h-full items-end gap-0.5"
                                        >
                                            <div
                                                class="flex-1 rounded-t bg-primary/30 transition-[height] duration-700 ease-out"
                                                :style="{
                                                    height: barHeight(
                                                        year.revenue,
                                                    ),
                                                }"
                                            ></div>
                                            <div
                                                class="flex-1 rounded-t transition-[height,background-color] duration-700 ease-out"
                                                :class="
                                                    year.profit < 0
                                                        ? 'bg-destructive/70'
                                                        : 'bg-gold'
                                                "
                                                :style="{
                                                    height: barHeight(
                                                        year.profit,
                                                    ),
                                                }"
                                            ></div>
                                        </div>
                                        <p
                                            class="mt-1.5 text-center text-[10px] text-muted-foreground"
                                        >
                                            س{{ year.year }}
                                        </p>
                                    </div>
                                </div>
                                <div
                                    class="mt-3 flex gap-3 text-[11px] text-muted-foreground"
                                >
                                    <span class="flex items-center gap-1.5"
                                        ><span
                                            class="size-2 rounded-full bg-primary/30"
                                        ></span
                                        >الإيرادات</span
                                    >
                                    <span class="flex items-center gap-1.5"
                                        ><span
                                            class="size-2 rounded-full bg-gold"
                                        ></span
                                        >صافي الربح</span
                                    >
                                </div>
                            </template>
                        </div>
                    </div>

                    <!-- Caption, like video subtitles -->
                    <div
                        class="pointer-events-none flex justify-center px-4 pb-5"
                    >
                        <Transition
                            mode="out-in"
                            enter-active-class="transition duration-300 ease-out"
                            enter-from-class="opacity-0 translate-y-2"
                            leave-active-class="transition duration-200 ease-in"
                            leave-to-class="opacity-0"
                        >
                            <p
                                :key="chapterIndex"
                                class="rounded-full bg-ink/90 px-4 py-2 text-center text-sm text-white shadow-lg backdrop-blur dark:bg-white/10"
                                aria-live="polite"
                            >
                                {{ chapters[chapterIndex]?.caption }}
                            </p>
                        </Transition>
                    </div>

                    <!--
                        The pointer is placed with physical left/top offsets on
                        purpose: its position comes from measured screen
                        coordinates, not from the text direction.
                    -->
                    <div
                        v-show="cursor.visible"
                        class="pointer-events-none absolute top-0 left-0 z-20 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        :style="{
                            transform: `translate(${cursor.x}px, ${cursor.y}px)`,
                        }"
                        aria-hidden="true"
                    >
                        <span
                            v-if="cursor.pressing"
                            class="absolute -top-3 -left-3 size-6 animate-ping rounded-full bg-primary/40"
                        ></span>
                        <MousePointer2
                            class="size-6 fill-foreground text-background drop-shadow-md transition-transform duration-150"
                            :class="cursor.pressing ? 'scale-90' : ''"
                        />
                    </div>
                </div>

                <!-- Player controls -->
                <div class="mt-5 flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        class="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform hover:scale-105"
                        :aria-label="
                            isPlaying ? 'إيقاف العرض مؤقتًا' : 'تشغيل العرض'
                        "
                        @click="togglePlayback"
                    >
                        <Pause v-if="isPlaying" class="size-4" />
                        <Play v-else class="size-4" />
                    </button>
                    <button
                        type="button"
                        class="flex size-10 items-center justify-center rounded-full border bg-card transition-colors hover:bg-muted"
                        aria-label="إعادة العرض من البداية"
                        @click="startFrom(0)"
                    >
                        <RotateCcw class="size-4" />
                    </button>
                    <ol class="flex flex-1 gap-2" aria-label="مقاطع العرض">
                        <li
                            v-for="(chapter, index) in chapters"
                            :key="chapter.title"
                            class="flex-1"
                        >
                            <button
                                type="button"
                                class="group w-full text-start"
                                :aria-current="
                                    index === chapterIndex ? 'step' : undefined
                                "
                                @click="startFrom(index)"
                            >
                                <span
                                    class="block h-1 overflow-hidden rounded-full bg-muted"
                                >
                                    <span
                                        class="block h-full rounded-full transition-all duration-500"
                                        :class="
                                            index < chapterIndex ||
                                            (index === chapterIndex &&
                                                !isPlaying)
                                                ? 'w-full bg-primary'
                                                : index === chapterIndex
                                                  ? 'w-full animate-pulse bg-primary/70'
                                                  : 'w-0 bg-primary'
                                        "
                                    ></span>
                                </span>
                                <span
                                    class="mt-1.5 block text-xs transition-colors group-hover:text-foreground"
                                    :class="
                                        index === chapterIndex
                                            ? 'font-semibold text-foreground'
                                            : 'text-muted-foreground'
                                    "
                                    >{{ index + 1 }}. {{ chapter.title }}</span
                                >
                            </button>
                        </li>
                    </ol>
                </div>
            </div>
        </div>
    </section>
</template>
