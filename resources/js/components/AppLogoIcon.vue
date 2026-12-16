<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import logoUrl from '../../images/certainty-icon.png';

defineOptions({
    inheritAttrs: false,
});

type Props = {
    className?: HTMLAttributes['class'];
};

defineProps<Props>();
</script>

<template>
    <!-- The logo has its own colours, so `fill-*` / `text-*` classes passed in have no effect. -->
    <img
        :src="logoUrl"
        alt=""
        aria-hidden="true"
        draggable="false"
        class="object-contain select-none"
        :class="className"
        v-bind="$attrs"
    />
</template>
