/**
 * A deliberately simple projection for the landing-page "try it" demo. It is
 * NOT the Cassandra engine (`CassandraLegacyEngine`): it only shows visitors
 * the kind of answers the full study gives, and every place that shows it is
 * labelled as illustrative.
 */
export type DemoInput = {
    /** Total setup capital. */
    capital: number;
    /** Expected monthly revenue in year one. */
    monthlyRevenue: number;
    /** Monthly operating costs in year one (salaries, rent, materials...). */
    monthlyCosts: number;
    /** Expected yearly revenue growth, in percent. */
    growthPercent: number;
    /** Share of the capital financed by a loan, in percent. */
    loanPercent: number;
};

export type DemoYear = {
    year: number;
    revenue: number;
    costs: number;
    profit: number;
};

export type DemoResult = {
    years: DemoYear[];
    averageProfit: number;
    profitMargin: number;
    /** Years until cumulative cash covers the capital, or null if beyond the horizon. */
    paybackYears: number | null;
    loan: number;
    selfFinanced: number;
};

export const DEMO_YEARS = 5;

/** Assets are written off evenly over this many years. */
const DEPRECIATION_YEARS = 10;

/** Costs grow at this fraction of the revenue growth rate. */
const COST_GROWTH_FACTOR = 0.5;

export const defaultDemoInput: DemoInput = {
    capital: 350_000,
    monthlyRevenue: 35_000,
    monthlyCosts: 29_000,
    growthPercent: 12,
    loanPercent: 40,
};

export function projectDemo(input: DemoInput): DemoResult {
    const growth = input.growthPercent / 100;
    const depreciation = input.capital / DEPRECIATION_YEARS;

    const years: DemoYear[] = Array.from({ length: DEMO_YEARS }, (_, index) => {
        const revenue = input.monthlyRevenue * 12 * (1 + growth) ** index;
        const costs =
            input.monthlyCosts *
                12 *
                (1 + growth * COST_GROWTH_FACTOR) ** index +
            depreciation;

        return { year: index + 1, revenue, costs, profit: revenue - costs };
    });

    const totalRevenue = years.reduce((sum, year) => sum + year.revenue, 0);
    const totalProfit = years.reduce((sum, year) => sum + year.profit, 0);

    return {
        years,
        averageProfit: totalProfit / DEMO_YEARS,
        profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
        paybackYears: paybackYears(input.capital, years, depreciation),
        loan: (input.capital * input.loanPercent) / 100,
        selfFinanced: (input.capital * (100 - input.loanPercent)) / 100,
    };
}

/**
 * Cash generated each year is profit plus the non-cash depreciation. The
 * payback point is interpolated inside the year it is reached.
 */
function paybackYears(
    capital: number,
    years: DemoYear[],
    depreciation: number,
): number | null {
    if (capital <= 0) {
        return 0;
    }

    let recovered = 0;

    for (const [index, year] of years.entries()) {
        const cash = year.profit + depreciation;

        if (cash > 0 && recovered + cash >= capital) {
            return index + (capital - recovered) / cash;
        }

        recovered += cash;
    }

    return null;
}
