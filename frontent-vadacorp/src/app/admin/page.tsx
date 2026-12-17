'use client';
import React from 'react';

import Header from '@/components/layout/Header';
import Menu from '@/components/layout/Menu';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { IoMdHome } from "react-icons/io";
import { FaTruck, FaUserShield, FaUserTie } from 'react-icons/fa6';
import { FaUserFriends, FaRegCalendarAlt } from 'react-icons/fa';
import { BiSolidMessageSquareDetail } from 'react-icons/bi';
import { IoIosStats } from "react-icons/io";






const opciones = [
    { href: "/admin/vendedores", label: "Vendedores", icon: <FaUserTie className="text-2xl" /> },
    { href: "/admin/visitas", label: "Visitas", icon: <FaTruck className="text-3xl font-bold" /> },
    { href: "/admin/clientes", label: "Clientes", icon: <FaUserFriends className="text-2xl" /> },
    { href: "/admin/agenda", label: "Agenda", icon: <FaRegCalendarAlt className="text-2xl" /> },
    { href: "/admin/sugerencias", label: "Sugerencias", icon: <BiSolidMessageSquareDetail className="text-2xl" /> },
    { href: "/admin/estadisticas", label: "Estadísticas", icon: <IoIosStats className="text-2xl" /> },

    // { href: "/admin/administradores", label: "Administradores", icon: <FaUserShield className="text-2xl" /> }, // OCULTO - Cliente no necesita gestionar admins ahora

];






export default function Admin() {
    useAuthGuard('administrador');

    return(
        <div className='min-h-screen bg-neutral-900 flex flex-col gap-5 lg:bg-linear-to-b lg:from-white lg:to-gray-200 pt-16'>
            <Header icon={<IoMdHome className="text-white text-3xl"  />} />
            <div className='flex flex-1 items-center justify-center'>
                <Menu opciones={opciones} />
            </div>
        </div>
    )  
}
