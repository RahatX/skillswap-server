import Link from "next/link";
import { Instagram, Linkedin, Mail, MessageCircle } from "lucide-react";
import { CONTACT_EMAIL, WHATSAPP } from "@/lib/constants";
import { Logo } from "@/components/layout/logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              Small, well-defined tasks meet specialists who know how to finish
              them. Less noise, more forward motion.
            </p>
            <div className="social-links" aria-label="Social links">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
                <strong aria-hidden="true">𝕏</strong>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin size={17} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={17} />
              </a>
            </div>
          </div>
          <div className="footer-column">
            <h3>Marketplace</h3>
            <Link href="/tasks">Browse tasks</Link>
            <Link href="/freelancers">Browse Freelancers</Link>
            <Link href="/register">Create account</Link>
          </div>
          <div className="footer-column">
            <h3>Account</h3>
            <Link href="/login">Log in</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/profile">Your profile</Link>
          </div>
          <div className="footer-column">
            <h3>Say hello</h3>
            <a href={`mailto:${CONTACT_EMAIL}`}>
              <Mail size={14} /> {CONTACT_EMAIL}
            </a>
            <a href={`https://wa.me/88${WHATSAPP}`} target="_blank" rel="noreferrer">
              <MessageCircle size={14} /> WhatsApp {WHATSAPP}
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SkillSwap. Work with momentum.</span>
          <span>Secure payments · Role-protected workspaces · Human support</span>
        </div>
      </div>
    </footer>
  );
}
