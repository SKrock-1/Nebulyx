import React from 'react';
import { CONTACT } from '../../data/contact';

export function whatsappHref(text = CONTACT.whatsappGreeting) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.92 9.92 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.07.89.9-3-.2-.31a8.18 8.18 0 1 1 6.85 3.75Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.76 4.76 0 0 0 1 2.53 10.9 10.9 0 0 0 4.17 3.68c1.55.67 2.16.73 2.93.61.47-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

export function WhatsAppLink({ text, className = '', children = 'WhatsApp us' }) {
  return (
    <a href={whatsappHref(text)} target="_blank" rel="noopener noreferrer" className={`focus-ring inline-flex items-center gap-1.5 ${className}`}>
      <WhatsAppIcon />
      {children}
    </a>
  );
}

export function WhatsAppFab({ text }) {
  return (
    <a
      href={whatsappHref(text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Nebulyx on WhatsApp"
      className="focus-ring fixed z-40 right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 inline-flex items-center gap-2 h-14 w-14 sm:w-auto sm:px-5 justify-center rounded-full bg-[#25d366] text-[#0b1f14] text-[15px] font-medium shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] hover:bg-[#1fbe5b] transition-colors"
    >
      <WhatsAppIcon className="w-6 h-6" />
      <span className="hidden sm:inline">WhatsApp us</span>
    </a>
  );
}
