import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";

interface MenuLinkProps {
  href: string;
  icon: React.ReactNode;
  label: React.ReactNode;
  hasNotification?: boolean;
}

const menuLinkVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: "easeOut" as const },
  },
};

export default function MenuLink({ href, icon, label, hasNotification }: MenuLinkProps) {
  return (
    <motion.div className="relative" variants={menuLinkVariants}>
      <Link
        href={href}
        className="bg-gradient-to-b from-neutral-900 to-neutral-800 flex flex-col items-center justify-end w-36 h-32 gap-4 text-white p-5 hover:scale-105 transition-transform duration-150 border-2 border-red-700 rounded-lg shadow-lg"
      >
        {icon}
        {label}
      </Link>

      {hasNotification && (
        <div className="absolute top-2 right-2 bg-green-500 rounded-full w-2 h-2 animate-pulse"></div>
      )}
    </motion.div>
  );
}