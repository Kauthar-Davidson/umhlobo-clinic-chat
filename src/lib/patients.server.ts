// FICTIONAL demonstration patients only. Never add real patient data here.
// Collection dates are offsets from today so the prototype always shows an upcoming date.
import { addDays, todayInSouthAfrica } from "./dates";
import type { VerifiedPatient } from "./patient-types";

type DemoPatient = {
  folderNumber: string;
  dateOfBirth: string;
  firstName: string;
  collectionInDays: number;
  pickupPoint: { en: string; xh: string };
  instructions: { en: string; xh: string };
};

const DEMO_PATIENTS: DemoPatient[] = [
  {
    folderNumber: "PHC-1001",
    dateOfBirth: "1956-03-14",
    firstName: "Nomsa",
    collectionInDays: 5,
    pickupPoint: { en: "Pharmacy window 2", xh: "Ifestile yekhemesti 2" },
    instructions: {
      en: "Please bring your green clinic card. Come before 11:00 to avoid the long queue.",
      xh: "Nceda uphathe ikhadi lakho eliluhlaza lekliniki. Yiza ngaphambi kwe-11:00 ukuze ungalindi ixesha elide.",
    },
  },
  {
    folderNumber: "PHC-1002",
    dateOfBirth: "1994-08-02",
    firstName: "Thandiwe",
    collectionInDays: 12,
    pickupPoint: { en: "Maternal care desk", xh: "Idesika yokhathalelo loomama" },
    instructions: {
      en: "Bring your maternity case record. You can collect at the maternal care desk without queuing.",
      xh: "Phatha irekhodi lakho lokukhulelwa. Ungalanda kwidesika yokhathalelo loomama ngaphandle kokuma emgceni.",
    },
  },
  {
    folderNumber: "PHC-1003",
    dateOfBirth: "1979-11-21",
    firstName: "Sipho",
    collectionInDays: 1,
    pickupPoint: { en: "Pharmacy window 1 (wheelchair access)", xh: "Ifestile yekhemesti 1 (iyafikeleleka ngesitulo esinamavili)" },
    instructions: {
      en: "A family member may collect for you if they bring your clinic card and a signed note.",
      xh: "Ilungu losapho lingakulandela ukuba liphethe ikhadi lakho lekliniki nencwadi esayiniweyo.",
    },
  },
];

export function normaliseFolderNumber(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "").replace(/^PHC(?=\d)/, "PHC-");
}

/** Returns the patient only when BOTH the folder number and date of birth match. */
export function findDemoPatient(
  folderNumber: string,
  dateOfBirth: string,
  today: string = todayInSouthAfrica(),
): VerifiedPatient | null {
  const folder = normaliseFolderNumber(folderNumber);
  const match = DEMO_PATIENTS.find(
    (p) => p.folderNumber === folder && p.dateOfBirth === dateOfBirth.trim(),
  );
  if (!match) return null;
  const next = addDays(today, match.collectionInDays);
  return {
    firstName: match.firstName,
    nextCollectionDate: next,
    pickupPoint: match.pickupPoint,
    instructions: match.instructions,
    reminderHistory: [
      { date: addDays(next, -28 - 3), channel: "sms" },
      { date: addDays(next, -28 - 1), channel: "app" },
    ],
  };
}
