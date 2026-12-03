import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import "../../pages/home/home.css";
import PublicNavbar from "./PublicNavbar";
import PublicFooter from "./PublicFooter";
import { waLink } from "../../lib/publik";

export default function PublikLayout({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="bb-home min-h-screen overflow-x-hidden bg-[#F2FAFF] text-slate-800">
      <PublicNavbar />
      <main>{children}</main>
      <PublicFooter />

      <a
        href={waLink("Halo BigBoss Petshop, saya ingin bertanya.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat WhatsApp"
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-green-500 text-white shadow-xl transition hover:scale-110"
      >
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />
        <MessageCircle className="relative" />
      </a>
    </div>
  );
}
