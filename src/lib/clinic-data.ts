// Philani Clinic details. Hours and contacts are DEMONSTRATION values until the clinic confirms them.
import type { Language } from "./i18n";

type Bilingual = Record<Language, string>;

export const clinicHours: { day: Bilingual; time: Bilingual }[] = [
  { day: { en: "Monday – Friday", xh: "NgoMvulo – NgoLwesihlanu" }, time: { en: "07:00 – 16:00", xh: "07:00 – 16:00" } },
  { day: { en: "Saturday", xh: "NgoMgqibelo" }, time: { en: "08:00 – 12:00", xh: "08:00 – 12:00" } },
  { day: { en: "Sunday & public holidays", xh: "NgeCawa neeholide zikawonke-wonke" }, time: { en: "Closed", xh: "Ivaliwe" } },
];

export const clinicContact = {
  phone: "021 000 0000",
  whatsapp: "Not set up yet",
  email: "info@philaniclinic.example",
  address: { en: "Main Road, Khayelitsha, Cape Town", xh: "Main Road, Khayelitsha, eKapa" } as Bilingual,
};

export const clinicServices: { id: string; name: Bilingual }[] = [
  { id: "child", name: { en: "Child health", xh: "Impilo yabantwana" } },
  { id: "family", name: { en: "Family planning", xh: "Ucwangciso-ntsapho" } },
  { id: "hiv", name: { en: "HIV testing and care", xh: "Uvavanyo nonyango lwe-HIV" } },
  { id: "sti", name: { en: "STI assessment and treatment", xh: "Uvavanyo nonyango lwe-STI" } },
  { id: "tb", name: { en: "TB screening and treatment", xh: "Ukuhlolwa nonyango lwe-TB" } },
  { id: "chronic", name: { en: "Chronic disease management", xh: "Ulawulo lwezifo ezingapheliyo" } },
  { id: "general", name: { en: "General consultations", xh: "Ukubonana jikelele nomongikazi" } },
  { id: "medication", name: { en: "Medication collection", xh: "Ukulanda amayeza" } },
  { id: "mental", name: { en: "Mental health support", xh: "Inkxaso yempilo yengqondo" } },
  { id: "wellness", name: { en: "Women's and men's health", xh: "Impilo yabafazi neyamadoda" } },
];

export const whatToBring: Bilingual[] = [
  { en: "Your clinic card or folder number", xh: "Ikhadi lakho lekliniki okanye inombolo yefayile" },
  { en: "Your ID document or birth certificate", xh: "Isazisi sakho okanye isatifikethi sokuzalwa" },
  { en: "All the medicine you are currently taking", xh: "Onke amayeza owasebenzisayo ngoku" },
  { en: "Your Road to Health booklet (for children)", xh: "Incwadana yeRoad to Health (yabantwana)" },
  { en: "Your maternity case record (if pregnant)", xh: "Irekhodi lakho lokukhulelwa (ukuba ukhulelwe)" },
  { en: "Water and something small to eat while you wait", xh: "Amanzi nento encinci yokutya ngelixa ulindile" },
];

export const clinicFaq: { q: Bilingual; a: Bilingual }[] = [
  {
    q: { en: "Do I need an appointment?", xh: "Ingaba ndifuna idinga?" },
    a: {
      en: "Many services are walk-in. For follow-up visits, the clinic may give you a date. Please ask at reception.",
      xh: "Iinkonzo ezininzi awufuni dinga. Kutyelelo lokulandela, ikliniki inokukunika umhla. Nceda ubuze kwi-reception.",
    },
  },
  {
    q: { en: "Can someone else collect my medicine?", xh: "Ingaba omnye umntu angandilandela amayeza?" },
    a: {
      en: "This depends on clinic rules. Please ask clinic staff what is needed before sending someone.",
      xh: "Oku kuxhomekeke kwimithetho yekliniki. Nceda ubuze abasebenzi ukuba yintoni efunekayo ngaphambi kokuthumela umntu.",
    },
  },
  {
    q: { en: "What if I miss my collection date?", xh: "Kuthekani ukuba ndiphoswe ngumhla wokulanda?" },
    a: {
      en: "Please visit or contact the clinic as soon as you can. Do not stop your medicine without speaking to a nurse.",
      xh: "Nceda undwendwele okanye uqhagamshelane nekliniki ngokukhawuleza. Musa ukuyeka amayeza akho ungakhange uthethe nomongikazi.",
    },
  },
  {
    q: { en: "Are services free?", xh: "Ingaba iinkonzo zisimahla?" },
    a: {
      en: "Public primary healthcare clinics in South Africa offer services free of charge.",
      xh: "Iikliniki zikawonke-wonke zempilo eMzantsi Afrika zinika iinkonzo simahla.",
    },
  },
  {
    q: { en: "Is my information kept private?", xh: "Ingaba ulwazi lwam lugcinwa luyimfihlo?" },
    a: {
      en: "Yes. Your medication information is only shown after you confirm who you are, and health questions are handled by qualified staff.",
      xh: "Ewe. Ulwazi lwamayeza akho luboniswa kuphela emva kokuqinisekisa ukuba ungubani, kwaye imibuzo yempilo iphendulwa ngabasebenzi abafanelekileyo.",
    },
  },
];
