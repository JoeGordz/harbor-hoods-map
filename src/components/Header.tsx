import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ShoppingBag, Search, User } from "lucide-react";
import logo from "@/assets/home/logo.webp";
const Header = ({ alignToMap = false }: { alignToMap?: boolean }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navLinks = [{
    name: "Suburbs",
    href: "#map"
  }, {
    name: "New In",
    href: "#new-arrivals"
  }, {
    name: "Collections",
    href: "#collections"
  }, {
    name: "About",
    href: "#about"
  }];
  return <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className={alignToMap ? "mx-auto w-full md:max-w-[var(--map-w)]" : ""}>
      <nav className={(alignToMap ? "px-6 md:px-[4.861%]" : "container mx-auto px-6") + " h-16 md:h-20 flex items-center justify-between"}>
        {/* Mobile Menu Button */}
        <button className="md:hidden p-2 -ml-2" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo */}
        <Link to="/" onClick={() => window.scrollTo(0, 0)} aria-label="HOODZ home">
          <img src={logo} alt="HOODZ" className="h-7 w-auto md:h-12" />
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map(link => <li key={link.name}>
              
            </li>)}
        </ul>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-muted rounded-full transition-colors" aria-label="Search">
            <Search className="w-5 h-5" />
          </button>
          <button className="hidden md:block p-2 hover:bg-muted rounded-full transition-colors" aria-label="Account">
            <User className="w-5 h-5" />
          </button>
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
                <a href={link.href} className="block py-2 font-serif text-xl" onClick={() => setIsMenuOpen(false)}>
                  {link.name}
                </a>
              </li>)}
          </ul>
        </div>}
    </header>;
};
export default Header;