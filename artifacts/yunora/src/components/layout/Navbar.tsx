import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, Heart, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useGetWishlist, useGetCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const [location] = useLocation();

  const isHome = location === "/";

  const { data: wishlist } = useGetWishlist({ query: { enabled: !!user, queryKey: getGetWishlistQueryKey() } });
  const { data: cart } = useGetCart({ query: { enabled: !!user, queryKey: getGetCartQueryKey() } });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const navClasses = `fixed top-0 w-full z-50 transition-all duration-300 ${
    isScrolled || !isHome
      ? "bg-white/80 backdrop-blur-md border-b border-border py-4 shadow-sm"
      : "bg-transparent py-6"
  }`;

  const iconClasses = `w-5 h-5 transition-colors ${
    !isScrolled && isHome ? "text-white hover:text-white/80" : "text-foreground hover:text-primary"
  }`;

  return (
    <>
      <nav className={navClasses}>
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          {/* Left: Hamburger */}
          <div className="flex-1">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2"
              data-testid="btn-mobile-menu"
            >
              <Menu className={iconClasses} />
            </button>
          </div>

          {/* Center: Logo */}
          <div className="flex-1 flex justify-center">
            <Link href="/">
              <span className={`font-serif text-2xl tracking-[0.2em] transition-colors ${!isScrolled && isHome ? "text-white" : "text-foreground"}`}>
                YUNORA
              </span>
            </Link>
          </div>

          {/* Right: Icons */}
          <div className="flex-1 flex justify-end items-center gap-4">
            <Link href="/shop" className="p-2 -mr-2 hidden md:block" title="Search">
              <Search className={iconClasses} />
            </Link>
            <Link href={user ? "/wishlist" : "/login"} className="relative p-2 -mr-2" title="Wishlist">
              <Heart className={iconClasses} />
              {wishlist && wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link href={user ? "/cart" : "/login"} className="relative p-2 -mr-2" title="Cart">
              <ShoppingBag className={iconClasses} />
              {cart && cart.items.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center rounded-full">
                  {cart.items.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </Link>
            <Link href={user ? "/profile" : "/login"} className="p-2 -mr-2" title="Profile">
              <User className={iconClasses} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] flex">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-background h-full shadow-2xl flex flex-col animate-in slide-in-from-left">
            <div className="p-6 flex items-center justify-between border-b border-border">
              <span className="font-serif text-xl tracking-[0.2em]">YUNORA</span>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-6 px-6 flex flex-col gap-6">
              <Link href="/" className="text-2xl font-serif">Home</Link>
              <Link href="/shop" className="text-2xl font-serif">Shop</Link>
              <Link href="/shop?category=sofas" className="text-lg text-muted-foreground">Sofas & Sectionals</Link>
              <Link href="/shop?category=beds" className="text-lg text-muted-foreground">Beds & Bedroom</Link>
              <Link href="/shop?category=dining" className="text-lg text-muted-foreground">Dining</Link>
              <Link href="/shop?category=lighting" className="text-lg text-muted-foreground">Lighting</Link>
              <Link href="/shop?category=decor" className="text-lg text-muted-foreground">Decor</Link>
              <Link href="/shop?category=outdoor" className="text-lg text-muted-foreground">Outdoor</Link>
              
              <div className="my-6 border-t border-border" />
              
              <Link href={user ? "/profile" : "/login"} className="text-lg">Account</Link>
              <Link href={user ? "/wishlist" : "/login"} className="text-lg">Wishlist</Link>
              <Link href={user ? "/cart" : "/login"} className="text-lg">Cart</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
