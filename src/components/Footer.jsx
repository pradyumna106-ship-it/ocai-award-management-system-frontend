import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { Brand } from "./Header";

export default function Footer() {
  return (
    <footer className="bg-[#35101f] text-white">
      <div className="shell grid gap-12 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Brand inverse />
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
            Recognising courage, creativity, and community impact across a new generation of
            changemakers.
          </p>
        </div>
        <div>
          <p className="footer-title">Explore</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/60">
            <Link to="/awards">Award categories</Link>
            <Link to="/nominate">Submit a nomination</Link>
            <Link to="/my-nominations">My nominations</Link>
          </div>
        </div>
        <div>
          <p className="footer-title">Contact</p>
          <a
            href="mailto:hello@ocai-awards.org"
            className="mt-4 flex items-center gap-2 text-sm text-white/60"
          >
            <Mail size={15} /> hello@ocai-awards.org
          </a>
          <p className="mt-8 text-xs text-white/35">© 2026 OCAI Awards. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
