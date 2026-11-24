import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, ClipboardList, EyeOff, MapPin, Pill, ShieldCheck } from "lucide-react";
import { CollectionCountdown } from "@/components/umhlobo/collection-countdown";
import { DemoBadge, PageTitle, Panel } from "@/components/umhlobo/bits";
import { VerifyCard } from "@/components/umhlobo/verify-card";
import { useAppState } from "@/lib/preferences";

export const Route = createFileRoute("/medication")({
  head: () => ({
    meta: [
      { title: "My Medication Collection | Umhlobo – Philani Clinic" },
      {
        name: "description",
        content: "Securely check your next medication collection date at Philani Clinic.",
      },
      { property: "og:title", content: "My Medication Collection | Umhlobo" },
      { property: "og:description", content: "Securely check your next medication collection date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MedicationPage,
});

function MedicationPage() {
  const { t, patient, setPatient, language } = useAppState();

  return (
    <div className="space-y-5 px-4 pt-5">
      <PageTitle title={t("medTitle")} icon={<Pill className="size-8" aria-hidden />} />

      {!patient ? (
        <VerifyCard />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-2xl font-extrabold">
              {t("medHello")} {patient.firstName}!
            </p>
            <DemoBadge />
          </div>

          <CollectionCountdown date={patient.nextCollectionDate} />

          <div className="flex gap-3 rounded-3xl bg-mint-soft p-5 text-lg font-bold text-secondary-foreground">
            <BellRing className="mt-0.5 size-6 shrink-0" aria-hidden />
            <p>{t("medReminderMsg")}</p>
          </div>

          <Panel>
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <MapPin className="size-6 text-primary" aria-hidden />
              {t("medPickup")}
            </h2>
            <p className="mt-2 text-lg font-semibold">{patient.pickupPoint[language]}</p>
          </Panel>

          <Panel>
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <ClipboardList className="size-6 text-primary" aria-hidden />
              {t("medInstructions")}
            </h2>
            <p className="mt-2 text-lg leading-relaxed">{patient.instructions[language]}</p>
          </Panel>

          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/reminders"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-5 text-lg font-extrabold text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              <BellRing className="size-6" aria-hidden />
              {t("medSetReminders")}
            </Link>
            <button
              type="button"
              onClick={() => setPatient(null)}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full border-2 border-border bg-background px-5 text-lg font-extrabold hover:bg-muted"
            >
              <EyeOff className="size-6" aria-hidden />
              {t("medLock")}
            </button>
          </div>

          <div className="flex gap-3 rounded-2xl bg-muted p-4 text-base text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
            <div className="space-y-1">
              <p>{t("medPrivacy")}</p>
              <p>{t("medSource")}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
