import { describe, expect, it } from "vitest";
import { buildStaffAssistantInstructions } from "@/lib/staff-assistant-prompt.server";
import { findStaffDemoPatient, listStaffDemoPatients } from "@/lib/patients.server";

describe("staff assistant demo records", () => {
  it("lists fictional patient appointments and last visit dates", () => {
    const patients = listStaffDemoPatients("2026-11-26");
    const nomsa = patients.find((patient) => patient.folderNumber === "PHC-1001");

    expect(patients).toHaveLength(3);
    expect(nomsa?.nextAppointment.isoDate).toBe("2026-12-10");
    expect(nomsa?.lastVisit.isoDate).toBe("2026-10-15");
  });

  it("looks up only known fictional folder numbers", () => {
    expect(findStaffDemoPatient("phc1002", "2026-11-26")?.firstName).toBe("Thandiwe");
    expect(findStaffDemoPatient("PHC-2000", "2026-11-26")).toBeNull();
  });

  it("limits the assistant to the selected record and safe administrative support", () => {
    const patient = findStaffDemoPatient("PHC-1001", "2026-11-26");
    expect(patient).not.toBeNull();
    const prompt = buildStaffAssistantInstructions("en", patient!, "2026-11-26");

    expect(prompt).toContain("fictional patient data only");
    expect(prompt).toContain(patient!.nextAppointment.date.en);
    expect(prompt).toContain(patient!.lastVisit.date.en);
    expect(prompt).toContain("Never claim a reminder was sent");
    expect(prompt).toContain("Do not diagnose");
  });
});
