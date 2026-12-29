import { describe, expect, it } from "vitest";
import { isOutOfMissionPath, PLANNING_MESSAGE, PLANNING_TITLE } from "./missionRoutes";

describe("mission route gate", () => {
    it.each([
        "/ide",
        "/ide/",
        "/skills/addons",
        "/playbooks/abc",
        "/history",
        "/tabular-reviews/abc",
        "/projects/case-1/tabular-reviews/review-1",
    ])("marks %s as outside the released mission", (pathname) => {
        expect(isOutOfMissionPath(pathname)).toBe(true);
    });

    it.each(["/dz23", "/assistant", "/projects", "/projects/case-1", "/library", "/settings"])(
        "keeps %s available to the mission",
        (pathname) => {
            expect(isOutOfMissionPath(pathname)).toBe(false);
        },
    );

    it("provides a non-functional planning message", () => {
        expect(PLANNING_TITLE).toBe("Em planejamento");
        expect(PLANNING_MESSAGE).toContain("missão atual");
    });
});
