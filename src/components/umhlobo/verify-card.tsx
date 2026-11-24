import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Lock, UserCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { DemoBadge, Panel } from "@/components/umhlobo/bits";
import { demoLogins } from "@/lib/demo-patients";
import { verifyPatient } from "@/lib/patients.functions";
import { useAppState } from "@/lib/preferences";

export function VerifyCard() {
  const { t, setPatient } = useAppState();
  const verify = useServerFn(verifyPatient);
  const [folderNumber, setFolderNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [notFound, setNotFound] = useState(false);

  const mutation = useMutation({
    mutationFn: (input: { folderNumber: string; dateOfBirth: string }) => verify({ data: input }),
    onSuccess: (result) => {
      if (result.ok) {
        setNotFound(false);
        setPatient(result.patient);
      } else {
        setNotFound(true);
      }
    },
    onError: () => setNotFound(true),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!folderNumber.trim() || !dateOfBirth) return;
    mutation.mutate({ folderNumber, dateOfBirth });
  };

  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex items-center gap-2 text-lg font-bold text-success">
          <Lock className="size-5" aria-hidden />
          {t("medIntro")}
        </div>
        <form onSubmit={onSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="folder" className="block text-lg font-extrabold">
              {t("medFolder")}
            </label>
            <p id="folder-hint" className="text-base text-muted-foreground">
              {t("medFolderHint")}
            </p>
            <input
              id="folder"
              name="folder"
              value={folderNumber}
              onChange={(e) => setFolderNumber(e.target.value)}
              aria-describedby="folder-hint"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="PHC-1001"
              required
              className="mt-2 h-14 w-full rounded-2xl border-2 border-input bg-background px-4 text-xl font-bold tracking-wide outline-hidden focus:border-primary"
            />
          </div>
          <div>
            <label htmlFor="dob" className="block text-lg font-extrabold">
              {t("medDob")}
            </label>
            <input
              id="dob"
              name="dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              required
              className="mt-2 h-14 w-full rounded-2xl border-2 border-input bg-background px-4 text-xl font-bold outline-hidden focus:border-primary"
            />
          </div>
          {notFound && (
            <p role="alert" className="rounded-2xl bg-warning p-3 text-base font-semibold text-warning-foreground">
              {t("medNotFound")}
            </p>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-lg font-extrabold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60"
          >
            <UserCheck className="size-6" aria-hidden />
            {mutation.isPending ? t("medChecking") : t("medVerify")}
          </button>
        </form>
      </Panel>

      <section className="rounded-3xl border-2 border-dashed border-demo-foreground/30 bg-demo p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-extrabold text-demo-foreground">{t("medDemoTitle")}</h2>
          <DemoBadge />
        </div>
        <p className="mt-1 text-base text-foreground">{t("medDemoBody")}</p>
        <ul className="mt-3 space-y-2">
          {demoLogins.map((d) => (
            <li key={d.folderNumber}>
              <button
                type="button"
                onClick={() => {
                  setFolderNumber(d.folderNumber);
                  setDateOfBirth(d.dateOfBirth);
                  setNotFound(false);
                }}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-background px-4 py-3 text-left hover:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block font-extrabold">{d.label}</span>
                  <span className="block text-sm text-muted-foreground">
                    {d.folderNumber} · {d.dateOfBirth}
                  </span>
                </span>
                <span className="text-sm font-bold text-primary">Use</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
