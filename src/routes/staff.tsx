import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarClock,
  Clock3,
  Loader2,
  LogOut,
  Send,
  ShieldAlert,
  UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppState } from "@/lib/preferences";
import { getStaffDemoPatients } from "@/lib/patients.functions";
import { CHAT_ERROR_MARKER } from "@/lib/chat-stream";
import type { StaffDemoPatient } from "@/lib/patients.server";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Staff Assistant Demo | Philani Clinic" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StaffPage,
});

type StaffMessage = { role: "user" | "assistant"; text: string };
const DEMO_STAFF_ID = "STAFF-DEMO";
const DEMO_STAFF_PIN = "UMHLOBO-DEMO";

async function streamStaffChat(
  body: { language: "en" | "xh"; folderNumber: string; messages: StaffMessage[] },
  signal: AbortSignal,
  onText: (text: string) => void,
): Promise<boolean> {
  const response = await fetch("/api/staff-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok || !response.body) return false;

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (text.includes(CHAT_ERROR_MARKER)) return false;
    onText(text);
  }
  return true;
}

function StaffPage() {
  const { language } = useAppState();
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [patients, setPatients] = useState<StaffDemoPatient[]>([]);
  const [selectedFolder, setSelectedFolder] = useState("");
  const [messages, setMessages] = useState<StaffMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const requestRef = useRef<AbortController | null>(null);

  const selectedPatient = patients.find((patient) => patient.folderNumber === selectedFolder);

  useEffect(() => () => requestRef.current?.abort(), []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (staffId.trim().toUpperCase() !== DEMO_STAFF_ID || pin !== DEMO_STAFF_PIN) {
      toast.error("Demo sign-in failed. Use the displayed demo credentials.");
      return;
    }

    try {
      const demoPatients = await getStaffDemoPatients();
      if (demoPatients.length === 0) {
        toast.error("No fictional demo records are available.");
        return;
      }
      setPatients(demoPatients);
      setSelectedFolder(demoPatients[0]?.folderNumber ?? "");
      setSignedIn(true);
      setPin("");
    } catch (error) {
      console.error("Could not load staff demo records", error);
      toast.error("The staff demo could not be loaded. Please try again.");
    }
  };

  const signOut = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setBusy(false);
    setSignedIn(false);
    setStaffId("");
    setPin("");
    setPatients([]);
    setSelectedFolder("");
    setMessages([]);
    setInput("");
  };

  const selectPatient = (patient: StaffDemoPatient) => {
    requestRef.current?.abort();
    requestRef.current = null;
    setBusy(false);
    setSelectedFolder(patient.folderNumber);
    setMessages([]);
  };

  const send = async (event?: FormEvent<HTMLFormElement>, prompt?: string) => {
    event?.preventDefault();
    if (!selectedPatient || busy) return;
    const text = (prompt ?? input).trim();
    if (!text) return;

    const nextMessages = [...messages, { role: "user" as const, text }];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    requestRef.current = controller;
    let responseText = "";
    setMessages([...nextMessages, { role: "assistant", text: "" }]);

    try {
      const completed = await streamStaffChat(
        { language, folderNumber: selectedPatient.folderNumber, messages: nextMessages },
        controller.signal,
        (fullText) => {
          responseText = fullText;
          setMessages([...nextMessages, { role: "assistant", text: fullText }]);
        },
      );
      if (!completed) {
        setMessages(
          responseText
            ? [...nextMessages, { role: "assistant", text: responseText }]
            : nextMessages,
        );
        toast.error("Umhlobo could not answer just now. Please try again.");
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error("Staff demo assistant request failed", error);
      setMessages(nextMessages);
      toast.error("Umhlobo could not answer just now. Please try again.");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setBusy(false);
      }
    }
  };

  return (
    <div className="space-y-5 px-4 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide text-primary">
            Staff workspace · demo
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Umhlobo staff assistant</h1>
        </div>
        {signedIn && (
          <Button
            type="button"
            variant="outline"
            onClick={signOut}
            className="shrink-0 rounded-full"
          >
            <LogOut aria-hidden />
            Sign out
          </Button>
        )}
      </div>

      <div
        role="alert"
        className="flex gap-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-4 text-amber-950"
      >
        <ShieldAlert className="mt-0.5 size-6 shrink-0" aria-hidden />
        <div>
          <p className="font-extrabold">Prototype only — not real staff authentication</p>
          <p className="mt-1 text-sm leading-relaxed">
            Anyone can use this demo. All records are fictional. Never enter real staff credentials
            or patient information. No reminders are sent, and this assistant must not be used for
            clinical decisions.
          </p>
        </div>
      </div>

      {!signedIn ? (
        <Card className="mx-auto max-w-lg rounded-3xl">
          <CardHeader>
            <CardTitle className="text-xl">Demo staff sign-in</CardTitle>
            <p className="text-sm text-muted-foreground">
              Simulated access only. This does not verify a clinic staff card.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={(event) => void signIn(event)} className="space-y-4">
              <label className="block space-y-1.5 text-sm font-bold" htmlFor="staff-demo-id">
                Demo staff ID
                <Input
                  id="staff-demo-id"
                  value={staffId}
                  onChange={(event) => setStaffId(event.target.value)}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-bold" htmlFor="staff-demo-pin">
                Demo PIN
                <Input
                  id="staff-demo-pin"
                  type="password"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>
              <p className="rounded-xl bg-muted p-3 text-sm">
                Demo credentials: <strong>{DEMO_STAFF_ID}</strong> /{" "}
                <strong>{DEMO_STAFF_PIN}</strong>
              </p>
              <Button type="submit" className="h-12 w-full rounded-full text-base font-extrabold">
                Open demo workspace
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(14rem,0.8fr)_minmax(0,1.5fr)]">
            <Card className="rounded-3xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UsersRound className="size-5 text-primary" aria-hidden />
                  Fictional patients
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Select a demo record to view its timeline.
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {patients.map((patient) => (
                  <button
                    type="button"
                    key={patient.folderNumber}
                    onClick={() => selectPatient(patient)}
                    aria-pressed={selectedFolder === patient.folderNumber}
                    className={`w-full rounded-2xl border-2 p-3 text-left transition-colors ${
                      selectedFolder === patient.folderNumber
                        ? "border-primary bg-sky-soft"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <span className="block font-extrabold">{patient.firstName}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      {patient.folderNumber}
                    </span>
                    <span className="mt-1 block text-sm font-semibold">
                      Next: {patient.nextAppointment.date[language]}
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {selectedPatient ? (
              <Card className="rounded-3xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl">
                    {selectedPatient.firstName}{" "}
                    <span className="font-semibold text-muted-foreground">
                      · {selectedPatient.folderNumber}
                    </span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Fictional record for product demonstration
                  </p>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-sky-soft p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-primary">
                      <CalendarClock className="size-5" aria-hidden /> Next appointment
                    </p>
                    <p className="mt-2 text-lg font-extrabold">
                      {selectedPatient.nextAppointment.date[language]}
                    </p>
                    <p className="font-semibold">
                      {selectedPatient.nextAppointment.time} ·{" "}
                      {selectedPatient.nextAppointment.type[language]}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-mint-soft p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-success">
                      <Clock3 className="size-5" aria-hidden /> Last clinic visit
                    </p>
                    <p className="mt-2 text-lg font-extrabold">
                      {selectedPatient.lastVisit.date[language]}
                    </p>
                    <p className="font-semibold">{selectedPatient.lastVisit.type[language]}</p>
                  </div>
                  <div className="rounded-2xl border border-border p-4 sm:col-span-2">
                    <p className="flex items-center gap-2 font-extrabold">
                      <AlertTriangle className="size-5 text-primary" aria-hidden /> Administrative
                      follow-up
                    </p>
                    <p className="mt-2 leading-relaxed">
                      {selectedPatient.staffFollowUp[language]}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Follow-up is a demo suggestion only; staff should check the actual chart and
                      clinic workflow.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>

          {selectedPatient && (
            <Card className="rounded-3xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Ask Umhlobo about this demo record</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Ask about the next appointment or last visit, or request a reminder draft. Nothing
                  is sent.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    "When is this patient's next appointment?",
                    "When did this patient last visit the clinic?",
                    "Draft a neutral appointment reminder. Do not say it was sent.",
                    "What administrative follow-up is listed?",
                  ].map((prompt) => (
                    <button
                      type="button"
                      key={prompt}
                      disabled={busy}
                      onClick={() => void send(undefined, prompt)}
                      className="rounded-full border border-primary/40 bg-sky-soft px-3 py-2 text-left text-sm font-bold hover:bg-sky disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <div
                  aria-live="polite"
                  className="max-h-72 space-y-3 overflow-y-auto rounded-2xl border border-border p-3"
                >
                  {messages.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Umhlobo can summarize the fictional schedule and prepare a reminder draft.
                    </p>
                  ) : (
                    messages.map((message, index) => (
                      <p
                        key={`${index}-${message.role}`}
                        className={`whitespace-pre-wrap rounded-2xl p-3 ${
                          message.role === "user"
                            ? "ml-8 bg-primary text-primary-foreground"
                            : "mr-4 bg-muted"
                        }`}
                      >
                        <strong>{message.role === "user" ? "You" : "Umhlobo"}:</strong>{" "}
                        {message.text || (busy && index === messages.length - 1 ? "Thinking…" : "")}
                      </p>
                    ))
                  )}
                </div>
                <form onSubmit={(event) => void send(event)} className="flex items-end gap-2">
                  <Textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Ask a staff-support question…"
                    aria-label="Ask Umhlobo about the selected demo record"
                    rows={2}
                    maxLength={2000}
                    disabled={busy}
                    className="min-h-12 resize-y rounded-2xl"
                  />
                  <Button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className="size-12 shrink-0 rounded-full"
                    aria-label="Send question"
                  >
                    {busy ? (
                      <Loader2 className="size-5 animate-spin" aria-hidden />
                    ) : (
                      <Send className="size-5" aria-hidden />
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <p className="text-center text-sm text-muted-foreground">
        <Link to="/home" className="font-bold text-primary underline">
          Return to patient app
        </Link>
      </p>
    </div>
  );
}
