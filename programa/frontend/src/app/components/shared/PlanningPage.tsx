import { LIQUID_GLASS_FLAT_CLASS } from "@/app/components/ui/liquid-surface";

/** The neutral boundary shown for product areas that are not in the mission yet. */
export function PlanningPage() {
    return (
        <div className="flex h-full min-h-0 p-2 md:p-3">
            <section
                aria-labelledby="planning-page-title"
                className={`${LIQUID_GLASS_FLAT_CLASS} flex min-h-0 flex-1 items-center justify-center rounded-2xl px-6 py-16 text-center md:px-10`}
            >
                <div className="max-w-lg">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
                        DZ23 Jurídico.IA
                    </p>
                    <h1
                        id="planning-page-title"
                        className="text-2xl font-semibold tracking-tight text-gray-950 md:text-3xl"
                    >
                        Em planejamento
                    </h1>
                    <p className="mt-4 text-sm leading-6 text-gray-600 md:text-base">
                        Esta área ainda não faz parte da missão atual. Ela será
                        liberada quando houver uma entrega verificável, com
                        revisão humana e rastreabilidade.
                    </p>
                </div>
            </section>
        </div>
    );
}
