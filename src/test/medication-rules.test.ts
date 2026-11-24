import { describe, expect, it } from "vitest";
import { addDays, daysBetween } from "@/lib/dates";
import { findDemoPatient } from "@/lib/patients.server";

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
