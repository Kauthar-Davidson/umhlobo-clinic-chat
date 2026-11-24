import { createFileRoute } from "@tanstack/react-router";
import {
  Baby,
  Brain,
  CheckCircle2,
  Clock,
  HeartPulse,
  Hospital,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Pill,
  ShieldPlus,
  Stethoscope,
  TestTube,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DemoBadge, PageTitle, Panel } from "@/components/umhlobo/bits";
import { clinicContact, clinicFaq, clinicHours, clinicServices, whatToBring } from "@/lib/clinic-data";
import { useAppState } from "@/lib/preferences";

export const Route = createFileRoute("/clinic")({
  head: () => ({
    meta: [
      { title: "Clinic Information – Philani Clinic | Umhlobo" },
      {
        name: "description",
        content: "Opening hours, services, contact details and what to bring to Philani Clinic in Khayelitsha.",
      },
      { property: "og:title", content: "Clinic Information – Philani Clinic" },
      { property: "og:description", content: "Opening hours, services and what to bring to Philani Clinic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClinicPage,
});

const SERVICE_ICONS: Record<string, LucideIcon> = {
  child: Baby,
  family: Users,
  hiv: ShieldPlus,
  sti: TestTube,
  tb: HeartPulse,
  chronic: HeartPulse,
  general: Stethoscope,
  medication: Pill,
  mental: Brain,
  wellness: Users,
};

function ClinicPage() {
  const { t, language } = useAppState();

  return (
    <div className="space-y-5 px-4 pt-5">
      <PageTitle title={t("clinicTitle")} icon={<Hospital className="size-8" aria-hidden />} />

      <Panel className="bg-hero">
        <h2 className="text-2xl font-extrabold">{t("clinicName")}</h2>
        <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
          <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
          {t("clinicLocation")}
        </p>
      </Panel>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <Clock className="size-6 text-primary" aria-hidden />
            {t("clinicHours")}
          </h2>
          <DemoBadge />
        </div>
        <dl className="mt-4 divide-y divide-border">
          {clinicHours.map((h) => (
            <div key={h.day.en} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-lg">
              <dt className="font-semibold">{h.day[language]}</dt>
              <dd className="font-extrabold">{h.time[language]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-base text-muted-foreground">{t("clinicHoursNote")}</p>
      </Panel>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold">{t("clinicContact")}</h2>
          <DemoBadge kind="placeholder" />
        </div>
        <ul className="mt-4 space-y-3 text-lg">
          <ContactRow icon={Phone} label={t("clinicPhone")} value={clinicContact.phone} />
          <ContactRow icon={MessageSquare} label={t("clinicWhatsapp")} value={t("helpWhatsappOff")} />
          <ContactRow icon={Mail} label={t("clinicEmail")} value={clinicContact.email} />
          <ContactRow icon={MapPin} label={t("clinicAddress")} value={clinicContact.address[language]} />
        </ul>
        <p className="mt-3 text-base text-muted-foreground">{t("clinicContactNote")}</p>
      </Panel>

      <Panel>
        <h2 className="text-xl font-extrabold">{t("clinicServices")}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {clinicServices.map((s, i) => {
            const Icon = SERVICE_ICONS[s.id] ?? Stethoscope;
            return (
              <li
                key={s.id}
                className={
                  "flex items-center gap-3 rounded-2xl p-3 text-lg font-bold " +
                  (i % 2 === 0 ? "bg-sky-soft" : "bg-mint-soft")
                }
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background text-primary">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="min-w-0">{s.name[language]}</span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel>
        <h2 className="text-xl font-extrabold">{t("clinicBring")}</h2>
        <ul className="mt-4 space-y-3">
          {whatToBring.map((item) => (
            <li key={item.en} className="flex items-start gap-3 text-lg">
              <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
              <span>{item[language]}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <h2 className="text-xl font-extrabold">{t("clinicFaq")}</h2>
        <Accordion type="single" collapsible className="mt-2">
          {clinicFaq.map((f) => (
            <AccordionItem key={f.q.en} value={f.q.en}>
              <AccordionTrigger className="py-4 text-left text-lg font-bold">{f.q[language]}</AccordionTrigger>
              <AccordionContent className="text-lg leading-relaxed text-muted-foreground">
                {f.a[language]}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Panel>
    </div>
  );
}

function ContactRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-sky-soft text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-muted-foreground">{label}</span>
        <span className="block break-words font-semibold">{value}</span>
      </span>
    </li>
  );
}
