import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Menu, X, Home, Building2, Users, Phone, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { auth, logout } = useAuth();
  const handleLogout = () => logout();

  const [unread, setUnread] = useState(0);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem("admin_notifications");
        if (!raw) {
          setUnread(0);
          return;
        }
        const notifs = JSON.parse(raw) as any[];
        const u = notifs.filter((n) => !n.read).length;
        setUnread(u);
      } catch (e) {
        setUnread(0);
      }
    };
    load();
    const onCustom = () => load();
    window.addEventListener('admin_notifications_changed', onCustom as EventListener);
    return () => window.removeEventListener('admin_notifications_changed', onCustom as EventListener);
  }, []);

  const navigation = [
    { name: "Home", href: "/", icon: Home },
    { name: "Properties", href: "/properties", icon: Building2 },
    { name: "Agents", href: "/agents", icon: Users },
    { name: "About", href: "/about", icon: Info },
    { name: "Contact", href: "/contact", icon: Phone },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 transition-transform hover:scale-105">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              A.U.G HOMES
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => (
              <Link key={item.name} to={item.href}>
                <Button variant="ghost" className="gap-2">
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Button>
              </Link>
            ))}
            {/* Admin link moved to footer */}
          </div>

          {/* CTA Button */}
          <div className="hidden md:flex items-center gap-2">
            {!auth.isAuthenticated ? (
              <Link to="/login">
                <Button variant="ghost" size="default">
                  Login
                </Button>
              </Link>
            ) : (
              <>
                <span className="text-sm text-muted-foreground mr-2">{auth.user?.name ?? "User"}</span>
                {/* Dashboard link (colored CTA remains below) */}
                {/* Admin link moved to footer; keep header clean */}
                <Button variant="ghost" size="default" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            )}
            <Link to={auth.isAdmin ? "/admin" : "/dashboard"} className="relative">
              <Button variant="hero" size="default">
                Dashboard
              </Button>
              {auth.isAdmin && unread > 0 && (
                <span className="absolute -top-2 -right-2">
                  <Badge className="!px-2 !py-0">{unread}</Badge>
                </span>
              )}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/40 animate-in slide-in-from-top-2">
            <div className="flex flex-col space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <item.icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              ))}
                <div className="px-4 pt-2">
                {!auth.isAuthenticated ? (
                  <Link to="/login">
                    <Button variant="ghost" className="w-full">
                      Login
                    </Button>
                  </Link>
                ) : (
                  <div className="flex gap-2">
                    {auth.isAdmin && (
                      <Link to="/admin">
                        <Button variant="ghost">Admin</Button>
                      </Link>
                    )}
                    {/* mobile dashboard ghost button removed; CTA remains below */}
                    <Button variant="ghost" onClick={handleLogout} className="w-full">
                      Logout
                    </Button>
                  </div>
                )}
                <Link to="/dashboard">
                  <Button variant="hero" className="w-full mt-2">
                    Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
