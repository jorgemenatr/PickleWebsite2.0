"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Wordmark } from "@/components/brand";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) || pathname.endsWith(href);

  const navigation = [
    { name: t("process"), href: "/services" },
    { name: t("whoWeWorkWith"), href: "/who-we-work-with" },
    { name: t("proof"), href: "/proof" },
    { name: t("pricing"), href: "/pricing" },
    { name: t("learn"), href: "/learn" },
    { name: t("dailyLlama"), href: "/gazette" },
    { name: t("about"), href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-[color-mix(in_oklab,var(--pl-paper-100)_88%,transparent)] backdrop-blur-[10px]">
      <nav className="pl-container flex h-16 items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex flex-none items-center" aria-label={t("logoAlt")}>
          <Wordmark height={26} suffix={t("logoSuffix")} />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-[clamp(10px,1.4vw,24px)] xl:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "border-b-2 pb-0.5 text-sm font-semibold whitespace-nowrap transition-colors",
                isActive(item.href)
                  ? "border-pickle text-ink"
                  : "border-transparent text-ink-muted hover:text-ink"
              )}
            >
              {item.name}
            </Link>
          ))}
          <Button asChild>
            <Link href="/talk">{t("ctaButton")}</Link>
          </Button>

          <LocaleSwitcher />
        </div>

        {/* Mobile Menu */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="xl:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
              <span className="sr-only">{t("openMenu")}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <SheetTitle className="sr-only">{t("mobileMenuTitle")}</SheetTitle>
            <div className="flex flex-col gap-6 pt-6">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-foreground transition-colors hover:text-primary"
                >
                  {item.name}
                </Link>
              ))}
              <Button asChild className="mt-4">
                <Link href="/talk" onClick={() => setMobileMenuOpen(false)}>
                  {t("ctaButton")}
                </Link>
              </Button>

              <LocaleSwitcher />
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
