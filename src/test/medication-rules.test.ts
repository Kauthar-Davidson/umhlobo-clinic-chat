import { describe, expect, it } from "vitest";
import { addDays, daysBetween } from "@/lib/dates";
import { extractFolderNumber, findDemoPatient, lookupFolderSchedule } from "@/lib/patients.server";
import { buildUmhloboInstructions } from "@/lib/umhlobo-prompt.server";

describe("medication collection verification", () => {
  it("shows the collection date only when folder number and date of birth both match", () => {
    const patient = findDemoPatient("PHC-1001", "1956-03-14", "2026-11-24");
    expect(patient?.firstName).toBe("Nomsa");
    expect(patient?.nextCollectionDate).toBe("2026-11-29");
  });

  it("refuses a correct folder number with the wrong date of birth", () => {
    expect(findDemoPatient("PHC-1001", "1960-01-01", "2026-11-24")).toBeNull();
  });

  it("refuses an unknown folder number", () => {
    expect(findDemoPatient("PHC-9999", "1956-03-14", "2026-11-24")).toBeNull();
  });

  it("accepts the folder number typed in lower case or without the dash", () => {
    expect(findDemoPatient("phc1001", "1956-03-14", "2026-11-24")?.firstName).toBe("Nomsa");
  });
});

describe("collection countdown", () => {
  it("counts whole calendar days until the collection date", () => {
    expect(daysBetween("2026-11-24", "2026-11-29")).toBe(5);
    expect(daysBetween("2026-12-30", addDays("2026-12-30", 3))).toBe(3);
  });

  it("is zero on the collection day and negative once it has passed", () => {
    expect(daysBetween("2026-11-24", "2026-11-24")).toBe(0);
    expect(daysBetween("2026-11-25", "2026-11-24")).toBe(-1);
  });
});

describe("chat folder number lookup for medication and appointments", () => {
  it("extracts clinic folder numbers in English and isiXhosa and ignores emergency or ID numbers", () => {
    expect(extractFolderNumber([{ role: "user", text: "My folder number is phc 1001, when do I collect?" }])).toBe(
      "PHC-1001",
    );
    expect(extractFolderNumber([{ role: "user", text: "Inombolo yam yefayile ngu 48210" }])).toBe("48210");
    expect(extractFolderNumber([{ role: "user", text: "Should I call 10177?" }])).toBeNull();
    expect(extractFolderNumber([{ role: "user", text: "My ID is 9001015009087" }])).toBeNull();
  });

  it("returns an open-clinic upcoming date, time, and bring-list instructions for known and unknown folders", () => {
    // 2026-11-24 + 5 days is Sunday 2026-11-29; chat schedule bumps to Monday 2026-11-30.
    const nomsa = lookupFolderSchedule("PHC-1001", "2026-11-24");
    expect(nomsa.isoDate).toBe("2026-11-30");
    expect(nomsa.time).toBe("08:30");
    expect(nomsa.instructions.en).toContain("clinic card");
    expect(nomsa.instructions.xh).toContain("ikhadi");

    const other = lookupFolderSchedule("PHC-2045", "2026-11-26");
    expect(daysBetween("2026-11-26", other.isoDate)).toBeGreaterThanOrEqual(2);
    expect(other.time).toMatch(/^\d{2}:\d{2}$/);
    const [y, m, d] = other.isoDate.split("-").map(Number);
    expect(new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1)).getUTCDay()).not.toBe(0);
  });

  it("injects the schedule and what-to-bring list into both English and isiXhosa prompts", () => {
    const enPrompt = buildUmhloboInstructions("en", {
      today: "2026-11-26",
      messages: [{ role: "user", text: "PHC-1002 when is my next appointment?" }],
    });
    expect(enPrompt).toContain("PHC-1002");
    expect(enPrompt).toContain("09:30");
    expect(enPrompt).toContain("maternity case record");

    const xhPrompt = buildUmhloboInstructions("xh", {
      today: "2026-11-26",
      messages: [{ role: "user", text: "PHC-1002 ndimele ndize nini?" }],
    });
    expect(xhPrompt).toContain("PHC-1002");
    expect(xhPrompt).toContain("09:30");
    expect(xhPrompt).toContain("irekhodi lakho lokukhulelwa");
  });
});
