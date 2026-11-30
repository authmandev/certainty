import { usePage } from '@inertiajs/vue3';
import type { RouteDefinition } from '@/wayfinder';
import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { dashboard as adminDashboard } from '@/routes/admin';
import { create as createStudy } from '@/routes/studies';

/**
 * Where the landing pages' "start a study" buttons go. Admins cannot create
 * studies (`StudyPolicy::create`), so for them the button leads to the admin
 * panel instead of a 403. Guests still go to the create page, which sends
 * them to log in first.
 */
export function useStartStudyLink(): ComputedRef<{
    href: RouteDefinition<'get'>;
    isAdmin: boolean;
}> {
    const page = usePage();

    return computed(() => {
        const isAdmin = page.props.auth.user?.role === 'admin';

        return {
            href: isAdmin ? adminDashboard() : createStudy(),
            isAdmin,
        };
    });
}
