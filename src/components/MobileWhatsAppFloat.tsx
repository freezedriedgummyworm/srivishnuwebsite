"use client";

import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppChatUrl } from "@/lib/whatsapp";

export function MobileWhatsAppFloat() {
  const { settings } = useStore();
  const chatUrl = buildWhatsAppChatUrl(settings.whatsapp_number);

  return (
    <a
      href={chatUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="md:hidden fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md bg-sage-header text-cream-card border border-sage-dark text-xs font-semibold"
    >
      <MessageCircle className="w-4 h-4 text-amber-accent" />
      <span>WhatsApp</span>
    </a>
  );
}
