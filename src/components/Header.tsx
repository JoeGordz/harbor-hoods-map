import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingBag } from "lucide-react";
import logo from "@/assets/home/logo.webp";
const Header = ({ alignToMap = false }: { alignToMap?: boolean }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navLinks: { name: string; id: string; path?: string }[] = [
    { name: "HOME", id: "" },
    { name: "MAP", id: "map" },
    { name: "COLLECTION", id: "collections" },
    { name: "VOTE", id: "vote", path: "/vote" },
    { name: "ABOUT", id: "about" },
  ];
  const location = useLocation();
  const navigate = useNavigate();
  const goTo = (e: React.MouseEvent, id: string, path?: string) => {
    e.preventDefault();
    setIsMenuOpen(false);
    if (path) { navigate(path); window.scrollTo(0, 0); return; }
    if (location.pathname === "/") {
      if (!id) window.scrollTo({ top: 0, behavior: "smooth" });
      else document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", id ? `/#${id}` : "/");
    } else {
      navigate(id ? `/#${id}` : "/");
      if (!id) window.scrollTo(0, 0);
    }
  };
  return <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className={alignToMap ? "mx-auto w-full md:max-w-[var(--map-w)]" : ""}>
      <nav className={(alignToMap ? "px-6 md:px-[4.861%]" : "container mx-auto px-6") + " h-16 md:h-20 flex items-center justify-between"}>
        {/* Mobile Menu Button */}
        <button className="md:hidden p-2 -ml-2" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo + links */}
        <div className="flex items-center md:flex-1">
          <Link to="/" onClick={() => window.scrollTo(0, 0)} aria-label="HOODZ home">
            <img src={logo} alt="HOODZ" className="h-7 w-auto md:h-12" />
          </Link>
          <ul className="hidden md:flex md:flex-1 items-center justify-evenly">
            {navLinks.map(link => <li key={link.name}>
                <a href={link.path ?? (link.id ? `/#${link.id}` : "/")} onClick={e => goTo(e, link.id, link.path)} className="text-xs font-bold tracking-[0.14em] text-foreground transition-opacity hover:opacity-60">
                  {link.name}
                </a>
              </li>)}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-muted rounded-full transition-colors relative" aria-label="Cart">
            <ShoppingBag className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-foreground text-background text-xs rounded-full flex items-center justify-center">
              0
            </span>
          </button>
        </div>
      </nav>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && <div className="md:hidden absolute top-16 left-0 right-0 bg-background border-b border-border animate-fade-in">
          <ul className="container mx-auto px-6 py-6 space-y-4">
            {navLinks.map(link => <li key={link.name}>
                <a href={link.path ?? (link.id ? `/#${link.id}` : "/")} className="block py-2 text-sm font-bold tracking-[0.14em]" onClick={e => goTo(e, link.id, link.path)}>
                  {link.name}
                </a>
              </li>)}
          </ul>
        </div>}
    </header>;
};
export default Header;