<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { computed } from 'vue';
import DashboardShowcase from '@/components/landing/DashboardShowcase.vue';
import FaqSection from '@/components/landing/FaqSection.vue';
import FeatureBento from '@/components/landing/FeatureBento.vue';
import FinalCta from '@/components/landing/FinalCta.vue';
import HeroSection from '@/components/landing/HeroSection.vue';
import { landingFaqs } from '@/components/landing/landingFaqs';
import PricingSection from '@/components/landing/PricingSection.vue';
import ProcessTimeline from '@/components/landing/ProcessTimeline.vue';
import ReportPreview from '@/components/landing/ReportPreview.vue';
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
    <Head title="دراسات جدوى مالية احترافية">
        <meta
            head-key="description"
            name="description"
            content="أنشئ دراسة جدوى مالية متكاملة لمشروعك خطوة بخطوة: قوائم مالية، تحليل سوق، تسعير بالتكلفة، وتقرير PDF احترافي."
        />
    </Head>

    <div class="overflow-x-clip">
        <HeroSection />
        <FeatureBento :draft-duration-days="draftDurationDays" />
        <ProcessTimeline
            :draft-duration-days="draftDurationDays"
            :formatted-price="formattedPrice"
        />
        <DashboardShowcase />
        <ReportPreview />
        <PricingSection
            :formatted-price="formattedPrice"
            :draft-duration-days="draftDurationDays"
        />
        <FaqSection :faqs="faqs" :contact="contact" />
        <FinalCta />
    </div>
</template>
