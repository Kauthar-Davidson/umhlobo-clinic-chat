import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { findDemoPatient, listStaffDemoPatients } from "./patients.server";

const verifySchema = z.object({
  folderNumber: z.string().trim().min(1).max(30),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const verifyPatient = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => verifySchema.parse(data))
  .handler(async ({ data }) => {
    const patient = findDemoPatient(data.folderNumber, data.dateOfBirth);
    if (!patient) return { ok: false as const };
    return { ok: true as const, patient };
  });

export const getStaffDemoPatients = createServerFn({ method: "GET" }).handler(async () =>
  listStaffDemoPatients(),
);
