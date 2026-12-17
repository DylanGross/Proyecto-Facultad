import { JSX, useState } from 'react';
import Link from "next/link";
import { motion } from "framer-motion";

import { FaUserShield } from "react-icons/fa";
import { FaUserTie } from "react-icons/fa";
import { BsTruck } from "react-icons/bs";
import { BiSolidMessageSquareDetail } from "react-icons/bi";
import { FaUserFriends } from "react-icons/fa";
import { FaTruck } from "react-icons/fa";

import MenuLink from './MenuLink';

interface OpcionMenu {
  href: string;
  label: string;
  icon: JSX.Element;
  hasNotification?: boolean;
}

const menuContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

export default function Menu({opciones: staticOpciones}: {opciones?: OpcionMenu[]}) {
    return (
        <div className="flex justify-center items-center w-2xl md:w-64 lg:w-3xl lg:min-h-[550px] lg:bg-neutral-900 rounded-2xl h-full lg:shadow-2xl lg:shadow-neutral-700">
            <motion.nav
              className='flex flex-row md:flex flex-wrap justify-center gap-4 p-10 lg:gap-10 h-full w-full mt-[115px] md:mt-0'
              variants={menuContainerVariants}
              initial="hidden"
              animate="visible"
            >
                 {staticOpciones?.map(op => (
                    <MenuLink
                      key={op.href}
                      href={op.href}
                      label={op.label}
                      icon={op.icon}
                      hasNotification={op.hasNotification}
                    />
                  ))}
            </motion.nav>
        </div>
    )
}