"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

const TOP_REVEAL_OFFSET = 80;
const SCROLL_DELTA_THRESHOLD = 8;
const HOVER_REVEAL_Y = 76;

export const SquigglyUnderline = ({
  items,
  activeHref,
  onItemClick,
  brandLabel = "Tasavvuf Gori",
  strokeColor = "#1e3fd8", // Backup original: "#7043EC"
  autoHide = true,
  className = "",
}) => {
  const navigation = items || [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
  ];

  const [internalSelected, setInternalSelected] = useState(
    navigation[0]?.name || ""
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const pointerNearTop = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!autoHide) return undefined;

    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollY.current;

      if (currentY <= TOP_REVEAL_OFFSET || pointerNearTop.current) {
        setIsVisible(true);
        lastScrollY.current = currentY;
        return;
      }

      if (Math.abs(delta) < SCROLL_DELTA_THRESHOLD) return;

      setIsVisible(delta < 0);
      lastScrollY.current = currentY;
    };

    const handlePointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const nearTop = event.clientY <= HOVER_REVEAL_Y;
      pointerNearTop.current = nearTop;
      if (nearTop) {
        setIsVisible(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [autoHide]);

  const activeItemFromHref = activeHref
    ? navigation.find((item) => item.href === activeHref)
    : null;
  const selectedLink = activeItemFromHref?.name ?? internalSelected;
  const shouldShow = !autoHide || isVisible || mobileOpen;

  const handleSelect = (event, item) => {
    setInternalSelected(item.name);
    if (onItemClick) {
      onItemClick(event, item);
    } else if (item.href === "#") {
      event.preventDefault();
    }
    setMobileOpen(false);
  };

  return (
    <header
      className={`squiggly-nav fixed top-4 md:top-5 inset-x-4 md:inset-x-0 z-[1000] pointer-events-none flex justify-center ${className}`}
      onFocusCapture={() => setIsVisible(true)}
    >
      <motion.div
        initial={false}
        animate={{
          y: shouldShow ? 0 : -110,
          opacity: shouldShow ? 1 : 0,
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
        }
        className={`w-full md:w-auto ${
          shouldShow ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
      {/* Desktop navigation */}
      <nav
        aria-label="Primary"
        className="hidden md:flex items-center gap-6 lg:gap-9 rounded-full border border-[#1e3fd8]/18 bg-[#f4f7ff]/85 px-7 py-3 backdrop-blur-md shadow-[0_8px_28px_rgba(7,15,43,0.1)]"
      >
        {navigation.map((item) => {
          const isSelected = item.name === selectedLink;
          return (
            <a
              key={item.name}
              href={item.href || "#"}
              onClick={(e) => handleSelect(e, item)}
              aria-current={isSelected ? "page" : undefined}
              className={`relative whitespace-nowrap text-[15px] leading-6 no-underline transition-colors duration-150 ${
                isSelected
                  ? "font-bold text-[#050b1c]"
                  : "font-medium text-[#182b5c]/80 hover:text-[#050b1c]"
              }`}
            >
              {item.name}
              {isSelected && (
                <motion.div
                  layoutId="squiggly"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="pointer-events-none absolute -bottom-[4px] left-0 right-0 h-[8px]"
                >
                  <svg
                    width="100%"
                    height="8"
                    viewBox="0 0 37 8"
                    preserveAspectRatio="none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M1 5.39971C7.48565 -1.08593 6.44837 -0.12827 8.33643 6.47992C8.34809 6.52075 11.6019 2.72875 12.3422 2.33912C13.8991 1.5197 16.6594 2.96924 18.3734 2.96924C21.665 2.96924 23.1972 1.69759 26.745 2.78921C29.7551 3.71539 32.6954 3.7794 35.8368 3.7794"
                      stroke={strokeColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{
                        strokeDasharray: 84.20591735839844,
                        strokeDashoffset: 84.20591735839844,
                      }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ duration: 0.6 }}
                    />
                  </svg>
                </motion.div>
              )}
            </a>
          );
        })}
      </nav>

      {/* Mobile navigation */}
      <div className="md:hidden">
        <div className="flex items-center justify-between rounded-full border border-[#1e3fd8]/18 bg-[#f4f7ff]/88 px-5 py-2.5 backdrop-blur-md shadow-[0_8px_28px_rgba(7,15,43,0.1)]">
          <a
            href={navigation[0]?.href || "#home"}
            onClick={(e) => handleSelect(e, navigation[0] || { name: brandLabel, href: "#home" })}
            className="text-[15px] font-bold tracking-tight text-[#050b1c] no-underline"
          >
            {brandLabel}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#1e3fd8]/20 bg-white/80 text-[#050b1c] transition-colors hover:bg-[#1e3fd8]/10"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile Primary"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mt-2.5 rounded-2xl border border-[#1e3fd8]/18 bg-[#f4f7ff]/95 p-3 backdrop-blur-lg shadow-[0_14px_36px_rgba(7,15,43,0.14)]"
            >
              <div className="flex flex-col gap-1">
                {navigation.map((item) => {
                  const isSelected = item.name === selectedLink;
                  return (
                    <a
                      key={item.name}
                      href={item.href || "#"}
                      onClick={(e) => handleSelect(e, item)}
                      aria-current={isSelected ? "page" : undefined}
                      className={`relative flex items-center justify-between rounded-xl px-4 py-2.5 text-[15px] no-underline transition-colors ${
                        isSelected
                          ? "bg-[#1e3fd8]/10 font-bold text-[#050b1c]"
                          : "font-medium text-[#182b5c]/85 hover:bg-[#1e3fd8]/5 hover:text-[#050b1c]"
                      }`}
                    >
                      <span>{item.name}</span>
                      {isSelected && (
                        <svg
                          width="37"
                          height="8"
                          viewBox="0 0 37 8"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M1 5.39971C7.48565 -1.08593 6.44837 -0.12827 8.33643 6.47992C8.34809 6.52075 11.6019 2.72875 12.3422 2.33912C13.8991 1.5197 16.6594 2.96924 18.3734 2.96924C21.665 2.96924 23.1972 1.69759 26.745 2.78921C29.7551 3.71539 32.6954 3.7794 35.8368 3.7794"
                            stroke={strokeColor}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{
                              strokeDasharray: 84.20591735839844,
                              strokeDashoffset: 84.20591735839844,
                            }}
                            animate={{ strokeDashoffset: 0 }}
                            transition={{ duration: 0.45 }}
                          />
                        </svg>
                      )}
                    </a>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
      </motion.div>
    </header>
  );
};
