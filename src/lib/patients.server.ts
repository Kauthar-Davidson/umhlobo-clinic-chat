// FICTIONAL demonstration patients only. Never add real patient data here.
// Collection dates are offsets from today so the prototype always shows an upcoming date.
import { addDays, formatLongDate, todayInSouthAfrica } from "./dates";
import type { VerifiedPatient } from "./patient-types";

type DemoPatient = {
  folderNumber: string;
  dateOfBirth: string;
  firstName: string;
  collectionInDays: number;
  collectionTime: string;
  pickupPoint: { en: string; xh: string };
  instructions: { en: string; xh: string };
  appointmentInDays: number;
  appointmentTime: string;
  appointmentType: { en: string; xh: string };
  lastVisitInDays: number;
  lastVisitType: { en: string; xh: string };
  staffFollowUp: { en: string; xh: string };
};

const DEMO_PATIENTS: DemoPatient[] = [
  {
    folderNumber: "PHC-1001",
    dateOfBirth: "1956-03-14",
    firstName: "Nomsa",
    collectionInDays: 5,
    collectionTime: "08:30",
    pickupPoint: { en: "Pharmacy window 2", xh: "Ifestile yekhemesti 2" },
    instructions: {
      en: "Please bring your green clinic card. Come before 11:00 to avoid the long queue.",
      xh: "Nceda uphathe ikhadi lakho eliluhlaza lekliniki. Yiza ngaphambi kwe-11:00 ukuze ungalindi ixesha elide.",
    },
    appointmentInDays: 14,
    appointmentTime: "09:00",
    appointmentType: {
      en: "Chronic care follow-up",
      xh: "Utyelelo lokulandelela ukhathalelo lwesifo esingapheliyo",
    },
    lastVisitInDays: -42,
    lastVisitType: { en: "Chronic care review", xh: "Uhlolo lokhathalelo lwesifo esingapheliyo" },
    staffFollowUp: {
      en: "Confirm the scheduled review and ask whether she needs help attending.",
      xh: "Qinisekisa uhlolo olucwangcisiweyo uze ubuze ukuba ufuna uncedo lokuya ekliniki na.",
    },
  },
  {
    folderNumber: "PHC-1002",
    dateOfBirth: "1994-08-02",
    firstName: "Thandiwe",
    collectionInDays: 12,
    collectionTime: "09:30",
    pickupPoint: { en: "Maternal care desk", xh: "Idesika yokhathalelo loomama" },
    instructions: {
      en: "Bring your maternity case record. You can collect at the maternal care desk without queuing.",
      xh: "Phatha irekhodi lakho lokukhulelwa. Ungalanda kwidesika yokhathalelo loomama ngaphandle kokuma emgceni.",
    },
    appointmentInDays: 7,
    appointmentTime: "10:30",
    appointmentType: {
      en: "Maternal care follow-up",
      xh: "Utyelelo lokulandelela ukhathalelo loomama",
    },
    lastVisitInDays: -21,
    lastVisitType: { en: "Maternal care visit", xh: "Utyelelo lokhathalelo loomama" },
    staffFollowUp: {
      en: "Confirm the appointment with maternal care and remind her to bring her maternity record.",
      xh: "Qinisekisa idinga lokhathalelo loomama uze umkhumbuze aphathe irekhodi lakhe lokukhulelwa.",
    },
  },
  {
    folderNumber: "PHC-1003",
    dateOfBirth: "1979-11-21",
    firstName: "Sipho",
    collectionInDays: 1,
    collectionTime: "10:00",
    pickupPoint: {
      en: "Pharmacy window 1 (wheelchair access)",
      xh: "Ifestile yekhemesti 1 (iyafikeleleka ngesitulo esinamavili)",
    },
    instructions: {
      en: "A family member may collect for you if they bring your clinic card and a signed note.",
      xh: "Ilungu losapho lingakulandela ukuba liphethe ikhadi lakho lekliniki nencwadi esayiniweyo.",
    },
    appointmentInDays: 3,
    appointmentTime: "08:30",
    appointmentType: { en: "General follow-up", xh: "Utyelelo lokulandelela jikelele" },
    lastVisitInDays: -90,
    lastVisitType: { en: "General clinic consultation", xh: "Uthethwano jikelele ekliniki" },
    staffFollowUp: {
      en: "Confirm the appointment details and ask a nurse to review the care plan.",
      xh: "Qinisekisa iinkcukacha zedinga uze ucele umongikazi ahlole isicwangciso sokhathalelo.",
    },
  },
];

export function normaliseFolderNumber(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^PHC(?=\d)/, "PHC-");
}

export type FolderSchedule = {
  folderNumber: string;
  firstName?: string;
  isoDate: string;
  date: { en: string; xh: string };
  time: string;
  pickupPoint: { en: string; xh: string };
  instructions: { en: string; xh: string };
};

export type StaffDemoPatient = {
  folderNumber: string;
  firstName: string;
  nextAppointment: {
    isoDate: string;
    date: { en: string; xh: string };
    time: string;
    type: { en: string; xh: string };
  };
  lastVisit: {
    isoDate: string;
    date: { en: string; xh: string };
    type: { en: string; xh: string };
  };
  staffFollowUp: { en: string; xh: string };
};

function toStaffDemoPatient(patient: DemoPatient, today: string): StaffDemoPatient {
  const appointmentDate = nextOpenClinicDate(addDays(today, patient.appointmentInDays));
  const lastVisitDate = addDays(today, patient.lastVisitInDays);
  return {
    folderNumber: patient.folderNumber,
    firstName: patient.firstName,
    nextAppointment: {
      isoDate: appointmentDate,
      date: {
        en: formatLongDate(appointmentDate, "en"),
        xh: formatLongDate(appointmentDate, "xh"),
      },
      time: patient.appointmentTime,
      type: patient.appointmentType,
    },
    lastVisit: {
      isoDate: lastVisitDate,
      date: { en: formatLongDate(lastVisitDate, "en"), xh: formatLongDate(lastVisitDate, "xh") },
      type: patient.lastVisitType,
    },
    staffFollowUp: patient.staffFollowUp,
  };
}

/** Fictional staff-facing records for the public demo only. */
export function listStaffDemoPatients(today: string = todayInSouthAfrica()): StaffDemoPatient[] {
  return DEMO_PATIENTS.map((patient) => toStaffDemoPatient(patient, today));
}

/** Returns a fictional staff demo record by clinic folder number. */
export function findStaffDemoPatient(
  folderNumber: string,
  today: string = todayInSouthAfrica(),
): StaffDemoPatient | null {
  const folder = normaliseFolderNumber(folderNumber);
  const match = DEMO_PATIENTS.find((patient) => patient.folderNumber === folder);
  return match ? toStaffDemoPatient(match, today) : null;
}

const FALLBACK_TIMES = ["08:30", "09:00", "09:30", "10:00", "10:30", "11:00"];
const FALLBACK_DESKS: { en: string; xh: string }[] = [
  { en: "Pharmacy window 1", xh: "Ifestile yekhemesti 1" },
  { en: "Pharmacy window 2", xh: "Ifestile yekhemesti 2" },
  { en: "Main reception desk", xh: "Idesika yolwamkelo ephambili" },
];

function nextOpenClinicDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1)).getUTCDay();
  // Philani Clinic is closed on Sundays (0); move to Monday.
  return dayOfWeek === 0 ? addDays(isoDate, 1) : isoDate;
}

function hashFolder(folder: string): number {
  let hash = 0;
  for (let i = 0; i < folder.length; i++) {
    hash = (hash * 31 + folder.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Extract the most recent clinic folder number mentioned by the user in chat. */
export function extractFolderNumber(
  messages: { role: "user" | "assistant"; text: string }[],
): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (!msg || msg.role !== "user") continue;
    const text = msg.text.trim();
    if (!text) continue;

    const phc = text.match(/\b(PHC[-\s]?\d{3,8})\b/i);
    if (phc?.[1]) return normaliseFolderNumber(phc[1]);

    const prefixed = text.match(/\b([A-Za-z]{2,5}-?\d{3,8})\b/);
    if (prefixed?.[1]) return normaliseFolderNumber(prefixed[1]);

    const labelled = text.match(
      /(?:folder|file|card|fayile|ikhadi|inombolo)[^0-9\n]{0,24}(\d{3,9})\b/i,
    );
    if (labelled?.[1] && labelled[1] !== "10177") return normaliseFolderNumber(labelled[1]);

    const standalone = text.match(/^#?(\d{4,9})$/);
    if (standalone?.[1] && standalone[1] !== "10177") return normaliseFolderNumber(standalone[1]);
  }
  return null;
}

/** Returns an upcoming open-clinic date, time, desk, and bring-list note for any clinic folder number. */
export function lookupFolderSchedule(
  folderNumber: string,
  today: string = todayInSouthAfrica(),
): FolderSchedule {
  const folder = normaliseFolderNumber(folderNumber);
  const match = DEMO_PATIENTS.find((p) => p.folderNumber === folder);
  if (match) {
    const isoDate = nextOpenClinicDate(addDays(today, match.collectionInDays));
    return {
      folderNumber: match.folderNumber,
      firstName: match.firstName,
      isoDate,
      date: { en: formatLongDate(isoDate, "en"), xh: formatLongDate(isoDate, "xh") },
      time: match.collectionTime,
      pickupPoint: match.pickupPoint,
      instructions: match.instructions,
    };
  }

  const hash = hashFolder(folder);
  const offsetDays = 2 + (hash % 10);
  const isoDate = nextOpenClinicDate(addDays(today, offsetDays));
  const time = FALLBACK_TIMES[hash % FALLBACK_TIMES.length] ?? "09:00";
  const pickupPoint = FALLBACK_DESKS[hash % FALLBACK_DESKS.length] ?? {
    en: "Pharmacy window 1",
    xh: "Ifestile yekhemesti 1",
  };

  return {
    folderNumber: folder,
    isoDate,
    date: { en: formatLongDate(isoDate, "en"), xh: formatLongDate(isoDate, "xh") },
    time,
    pickupPoint,
    instructions: {
      en: "Please bring your green clinic card, your ID document, and any medicine you are currently taking.",
      xh: "Nceda uphathe ikhadi lakho eliluhlaza lekliniki, isazisi sakho, nawo onke amayeza owasebenzisayo ngoku.",
    },
  };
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
