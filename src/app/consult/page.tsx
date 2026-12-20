import { getSiteSettings } from "@/lib/data/catalog";
import { ConsultClient } from "@/components/ConsultClient";

export const dynamic = "force-dynamic";

export default async function ConsultPage() {
  const settings = await getSiteSettings();
  return <ConsultClient settings={settings} />;
}
