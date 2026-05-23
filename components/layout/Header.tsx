"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import SearchModal from "./SearchModal";

const navItems = [
  { label: "New In", href: "/shop?category=new-in" },
  {
    label: "Women",
    href: "/shop?category=women",
    children: [
      { label: "Unstitched", href: "/shop?category=women&search=unstitched" },
      { label: "Pret", href: "/shop?category=women&search=pret" },
      { label: "Formal", href: "/shop?category=women&search=formal" },
      { label: "Lawn", href: "/shop?category=women&search=lawn" },
    ],
  },
  {
    label: "Men",
    href: "/shop?category=men",
    children: [
      { label: "Kurta Shalwar", href: "/shop?category=men" },
      { label: "Waistcoats", href: "/shop?category=men&search=waistcoat" },
    ],
  },
  { label: "Girls", href: "/shop?category=girls" },
  { label: "Accessories", href: "/shop?category=accessories" },
  { label: "Sale", href: "/shop?sale=true", highlight: true },
];

export default function Header() {
  const { data: session } = useSession();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <>
      {/* Promo Bar */}
      <div className="bg-black text-white text-center py-2 text-xs tracking-wide">
        <p>Free shipping on orders over PKR 10,000 | Use code WELCOME20 for 20% off</p>
      </div>

      <header className="sticky top-0 z-50 bg-white border-b border-gray-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Mobile Menu */}
            <button
              className="lg:hidden p-2"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo */}
            <Link href="/" className="font-heading text-2xl md:text-3xl font-light tracking-widest">
              LIMELIGHT
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {navItems.map((item) => (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setActiveMenu(item.label)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <Link
                    href={item.href}
                    className={`luxury-link flex items-center gap-1 ${
                      item.highlight ? "text-red-600" : ""
                    }`}
                  >
                    {item.label}
                    {item.children && <ChevronDown className="w-3 h-3" />}
                  </Link>

                  <AnimatePresence>
                    {item.children && activeMenu === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 pt-4"
                      >
                        <div className="bg-white border border-gray-border shadow-lg min-w-[200px] py-4">
                          {item.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className="block px-6 py-2 text-sm hover:bg-gray-light transition-colors"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3 md:gap-5">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 hover:opacity-70 transition-opacity"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                href="/wishlist"
                className="p-2 hover:opacity-70 transition-opacity hidden sm:block"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="p-2 hover:opacity-70 transition-opacity"
                  aria-label="Account"
                >
                  <User className="w-5 h-5" />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 top-full mt-2 bg-white border border-gray-border shadow-lg min-w-[180px] py-2 z-50"
                    >
                      {session ? (
                        <>
                          <p className="px-4 py-2 text-xs text-gray-muted border-b border-gray-border">
                            {session.user?.name}
                          </p>
                          <Link href="/account" className="block px-4 py-2 text-sm hover:bg-gray-light" onClick={() => setUserMenuOpen(false)}>
                            My Account
                          </Link>
                          <Link href="/account/orders" className="block px-4 py-2 text-sm hover:bg-gray-light" onClick={() => setUserMenuOpen(false)}>
                            Orders
                          </Link>
                          {session.user?.role === "ADMIN" && (
                            <Link href="/admin" className="block px-4 py-2 text-sm hover:bg-gray-light" onClick={() => setUserMenuOpen(false)}>
                              Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-light"
                          >
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <>
                          <Link href="/auth/login" className="block px-4 py-2 text-sm hover:bg-gray-light" onClick={() => setUserMenuOpen(false)}>
                            Sign In
                          </Link>
                          <Link href="/auth/signup" className="block px-4 py-2 text-sm hover:bg-gray-light" onClick={() => setUserMenuOpen(false)}>
                            Create Account
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={openCart}
                className="p-2 hover:opacity-70 transition-opacity relative"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 lg:hidden"
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.3 }}
                className="fixed top-0 left-0 bottom-0 w-80 bg-white z-50 lg:hidden overflow-y-auto"
              >
                <div className="flex items-center justify-between p-4 border-b border-gray-border">
                  <span className="font-heading text-xl tracking-widest">LIMELIGHT</span>
                  <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="py-4">
                  {navItems.map((item) => (
                    <div key={item.label}>
                      <Link
                        href={item.href}
                        className={`block px-6 py-3 text-sm uppercase tracking-wide ${
                          item.highlight ? "text-red-600" : ""
                        }`}
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.label}
                      </Link>
                      {item.children?.map((child) => (
                        <Link
                          key={child.label}
                          href={child.href}
                          className="block px-10 py-2 text-sm text-gray-muted"
                          onClick={() => setMobileOpen(false)}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
