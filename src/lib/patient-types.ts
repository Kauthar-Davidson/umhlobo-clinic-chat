export type VerifiedPatient = {
  firstName: string;
  nextCollectionDate: string;
  pickupPoint: { en: string; xh: string };
  instructions: { en: string; xh: string };
  reminderHistory: { date: string; channel: "sms" | "whatsapp" | "app" }[];
};
