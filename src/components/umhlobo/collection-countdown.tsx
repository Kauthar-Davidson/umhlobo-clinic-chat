import { CalendarDays } from "lucide-react";
import { daysBetween, formatLongDate, todayInSouthAfrica } from "@/lib/dates";
import { useAppState } from "@/lib/preferences";

export function CollectionCountdown({ date }: { date: string }) {
  const { t, language } = useAppState();
  const days = daysBetween(todayInSouthAfrica(), date);

  return (
    <div className="rounded-3xl bg-hero p-5 shadow-soft">
      <p className="flex items-center gap-2 text-lg font-bold text-foreground">
        <CalendarDays className="size-6 text-primary" aria-hidden />
        {t("medNextDate")}
      </p>
      <p className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">{formatLongDate(date, language)}</p>
      <div className="mt-4 flex items-center gap-4 rounded-2xl bg-background/85 p-4">
        {days > 0 ? (
          <>
            <span className="text-5xl font-extrabold leading-none text-primary" data-testid="days-left">
              {days}
            </span>
            <span className="text-xl font-bold">{days === 1 ? t("medDayLeft") : t("medDaysLeft")}</span>
          </>
        ) : (
          <span className="text-xl font-extrabold text-primary">{days === 0 ? t("medToday") : t("medOverdue")}</span>
        )}
      </div>
    </div>
  );
}
