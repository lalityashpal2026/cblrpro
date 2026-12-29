import { createClient } from "@/lib/supabase/server";
import HomeClient from "./HomeClient";

// Always read the latest settings (plan fees, phone, address) so that a change made in
// Admin -> Settings shows up on the home page straight away.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  const settings: Record<string, string> = {};
  (data || []).forEach((row) => (settings[row.key] = row.value));
  return <HomeClient initialSettings={settings} />;
}
