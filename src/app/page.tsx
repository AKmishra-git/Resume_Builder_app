import { redirect } from "next/navigation";

// The full marketing landing page is built in a later phase.
// For now, "/" routes straight into the auth flow.
export default function RootPage() {
  redirect("/auth/login");
}