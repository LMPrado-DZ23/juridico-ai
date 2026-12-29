const OUT_OF_MISSION_PREFIXES = [
    "/history",
    "/ide",
    "/playbooks",
    "/skills",
    "/tabular-reviews",
] as const;

const OUT_OF_MISSION_PROJECT_ROUTES = /^\/projects\/[^/]+\/tabular-reviews(?:\/|$)/;

/** Routes from the inherited application that are not released in the current mission. */
export function isOutOfMissionPath(pathname: string): boolean {
    const normalized = pathname.split("?", 1)[0].replace(/\/$/, "") || "/";
    return (
        OUT_OF_MISSION_PREFIXES.some(
            (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
        ) || OUT_OF_MISSION_PROJECT_ROUTES.test(normalized)
    );
}

export const PLANNING_TITLE = "Em planejamento";
export const PLANNING_MESSAGE =
    "Esta área ainda não faz parte da missão atual do DZ23 Jurídico.IA.";
