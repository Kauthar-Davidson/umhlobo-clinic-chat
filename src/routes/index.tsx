import { createFileRoute, redirect } from "@tanstack/react-router";

// Opening the app lands straight on the chat with Umhlobo; the home page
// lives at /home.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "Umhlobo – Chat with your clinic friend" }],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/chat" });
  },
  component: () => null,
});
