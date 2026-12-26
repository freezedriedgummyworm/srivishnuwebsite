import { MessageCircle, MapPin, Mail, Clock, PhoneCall } from "lucide-react";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteSettings } from "@/lib/data/catalog";
import { formatPhoneDisplay, formatPhoneTelHref } from "@/lib/format";
import { buildWhatsAppChatUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const chatUrl = buildWhatsAppChatUrl(settings.whatsapp_number);

  return (
    <StaticPageView
      slug="contact"
      extra={
        <div className="border-t border-olive-border pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3 bg-cream border border-olive-border rounded space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-sage-dark" />
                <span>Customer Support &amp; WhatsApp</span>
              </p>
              <p className="text-olive-muted">
                Our Team &middot;{" "}
                <a
                  href={formatPhoneTelHref(settings.whatsapp_number)}
                  className="font-medium text-sage-dark underline"
                >
                  {formatPhoneDisplay(settings.whatsapp_number)}
                </a>
              </p>
            </div>
            <div className="p-3 bg-cream border border-olive-border rounded space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sage-dark" />
                <span>Clinic Hours</span>
              </p>
              <p className="text-olive-muted">{settings.clinic_hours}</p>
            </div>
            <div className="p-3 bg-cream border border-olive-border rounded space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-sage-dark" />
                <span>Clinic Address</span>
              </p>
              <p className="text-olive-muted">{settings.clinic_address}</p>
            </div>
            <div className="p-3 bg-cream border border-olive-border rounded space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-sage-dark" />
                <span>Email</span>
              </p>
              <p className="text-olive-muted">{settings.clinic_email}</p>
            </div>
          </div>

          <a
            href={chatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs sm:text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat with us on WhatsApp</span>
          </a>
        </div>
      }
    />
  );
}
