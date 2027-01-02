import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SettingsLayout from "./layout";
import BackupsPage from "./backups/page";
import ConnectedProgramsPage from "./connected-programs/page";
import AboutPage from "./about/page";
import HelpPage from "./help/page";

const state = vi.hoisted(() => ({
    pathname: "/settings/backups",
    auth: {
        isAuthenticated: true,
        authLoading: false,
        user: { id: "me", email: "me@example.test" } as { id: string; email: string } | null,
    },
    push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    usePathname: () => state.pathname,
    useRouter: () => ({ push: state.push }),
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => state.auth,
}));

vi.mock("@/app/hooks/useOrganizationInvitationCount", () => ({
    useOrganizationInvitationCount: () => 0,
}));

vi.mock("@/app/hooks/useMemberDataActions", () => ({
    useMemberDataActions: () => ({ canExport: true, canDelete: true }),
}));

vi.mock("@/app/hooks/useWorkspaceSettingsScope", () => ({
    useWorkspaceSettingsScope: () => ({ kind: "personal" }),
}));

vi.mock("@/app/lib/authEvents", () => ({ authenticatedFetch: vi.fn() }));

const routes = [
    { path: "/settings/backups", testId: "backup-settings", Page: BackupsPage },
    { path: "/settings/connected-programs", testId: "connected-programs-settings", Page: ConnectedProgramsPage },
    { path: "/settings/about", testId: "about-settings", Page: AboutPage },
    { path: "/settings/help", testId: "help-settings", Page: HelpPage },
] as const;

function renderRoute(Page: (typeof routes)[number]["Page"]) {
    return render(
        <SettingsLayout>
            <Page />
        </SettingsLayout>,
    );
}

describe("rotas novas de Configurações", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        state.pathname = "/settings/backups";
        state.auth = {
            isAuthenticated: true,
            authLoading: false,
            user: { id: "me", email: "me@example.test" },
        };
        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: true,
        });
    });

    for (const route of routes) {
        it(`${route.path} não renderiza sem autenticação e redireciona`, async () => {
            state.pathname = route.path;
            state.auth = { isAuthenticated: false, authLoading: false, user: null };

            renderRoute(route.Page);

            expect(screen.queryByTestId(route.testId)).toBeNull();
            await waitFor(() => expect(state.push).toHaveBeenCalledWith("/"));
        });

        it(`${route.path} mantém a proteção durante o carregamento da sessão`, () => {
            state.pathname = route.path;
            state.auth = { isAuthenticated: false, authLoading: true, user: null };
            const { container } = renderRoute(route.Page);

            expect(screen.queryByTestId(route.testId)).toBeNull();
            expect(container.querySelector(".animate-spin")).not.toBeNull();
            expect(state.push).not.toHaveBeenCalled();
        });

        it(`${route.path} renderiza somente depois de autenticada`, () => {
            state.pathname = route.path;

            renderRoute(route.Page);

            expect(screen.getByTestId(route.testId)).toBeInTheDocument();
        });
    }
});
