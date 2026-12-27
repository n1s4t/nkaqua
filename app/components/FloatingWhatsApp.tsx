import { MessageCircle } from "lucide-react";

export default function FloatingWhatsApp() {
  return <a href="https://wa.me/8801576520009" target="_blank" rel="noopener noreferrer" aria-label="Contact NK Aqua on WhatsApp" className="fixed bottom-4 right-4 z-40 grid size-11 place-items-center rounded-full bg-whatsapp text-on-primary shadow-md hover:bg-whatsapp-hover">
    <MessageCircle aria-hidden="true" className="size-5" />
  </a>;
}
