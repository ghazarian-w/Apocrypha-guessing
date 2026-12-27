import React, { useState } from "react";
import { X, Mail, Copy, Check } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  email: string;
  onClose: () => void;
}

const FEEDBACK_SUBJECT = "Apocrypha Guessing — Feedback";

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  email,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyToClipboard = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for non-secure contexts or older browsers
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // If automated copy fails, the address remains selectable for manual copy.
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-title"
    >
      <div className="manuscript-card animate-fade-up relative w-full max-w-md rounded-2xl px-6 py-8 text-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9D978C] transition hover:bg-white/5 hover:text-[#F5F0E6]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <Mail className="mx-auto mb-4 h-9 w-9 text-[#D4AF37]" />

        <h2
          id="contact-title"
          className="font-display text-lg font-semibold tracking-[0.18em] text-[#F1D37B] uppercase"
        >
          Send Feedback
        </h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#ACA499]">
          Questions, corrections, or ideas for new statements? We would love to
          hear from you.
        </p>

        {/* Email display with copy fallback */}
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#0C0C10] px-4 py-3">
          <input
            type="text"
            readOnly
            value={email}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-center text-sm font-medium tracking-wide text-[#F5F0E6] focus:outline-none"
            aria-label="Contact email address"
          />
          <button
            type="button"
            onClick={copyToClipboard}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#16161D] px-3 py-1.5 text-xs text-[#E8C96D] transition hover:border-[#D4AF37]/70 hover:bg-[#1E1E28]"
            title="Copy address to clipboard"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Primary mailto action for users with a configured mail client */}
        <a
          href={`mailto:${email}?subject=${encodeURIComponent(FEEDBACK_SUBJECT)}`}
          className="btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-wide"
        >
          <Mail className="h-4 w-4" />
          Open in Email App
        </a>

        <p className="mt-3 text-xs text-[#78736A]">
          No mail app set up? Use{" "}
          <span className="text-[#9D978C]">Copy</span> above and paste it into
          your inbox.
        </p>
      </div>
    </div>
  );
};
