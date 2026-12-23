import { redirect } from "next/navigation";

// Plans are now shown on the homepage pricing section (two plans: F-Card Pro / G-Card Fast-Track).
export default function TestSeriesPage() {
  redirect("/#pricing");
}
