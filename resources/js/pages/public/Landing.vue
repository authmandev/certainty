<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { computed } from 'vue';
import FaqSection from '@/components/landing/FaqSection.vue';
import FinalCta from '@/components/landing/FinalCta.vue';
import { landingFaqs } from '@/components/landing/landingFaqs';
import PricingSection from '@/components/landing/PricingSection.vue';
import BenefitsScroller from '@/components/landing/v2/BenefitsScroller.vue';
import EditorWalkthrough from '@/components/landing/v2/EditorWalkthrough.vue';
import MotionHero from '@/components/landing/v2/MotionHero.vue';
import StickyOfferBar from '@/components/landing/v2/StickyOfferBar.vue';
import TryItDemo from '@/components/landing/v2/TryItDemo.vue';
import { formatCurrency } from '@/lib/format';

const props = defineProps<{
    price: number;
    currency: string;
    draftDurationDays: number;
    contact: {
        email: string | null;
        phone: string | null;
    };
}>();

const formattedPrice = computed(() =>
    formatCurrency(props.price, props.currency),
);

const faqs = computed(() =>
    landingFaqs(formattedPrice.value, props.draftDurationDays),
);
</script>

<template>
    <Head title="دراسة جدوى مالية لمشروعك">
        <meta
            head-key="description"
            name="description"
            content="اعرف هل سيربح مشروعك قبل أن تستثمر فيه: جرّب أرقامك مباشرة، ثم احصل على دراسة جدوى مالية كاملة وتقرير PDF احترافي بسعر واحد."
        />
    </Head>

    <div class="overflow-x-clip">
        <MotionHero :formatted-price="formattedPrice" />
        <BenefitsScroller />
        <EditorWalkthrough :currency="currency" />
        <TryItDemo :currency="currency" />
        <PricingSection
            :formatted-price="formattedPrice"
            :draft-duration-days="draftDurationDays"
        />
        <FaqSection :faqs="faqs" :contact="contact" />
        <FinalCta />
        <StickyOfferBar :formatted-price="formattedPrice" />
    </div>
</template>
