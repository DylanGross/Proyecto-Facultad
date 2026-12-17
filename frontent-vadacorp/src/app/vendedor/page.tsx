'use client';

import Header from '@/components/layout/Header';
import Menu from '@/components/layout/Menu';
import Spinner from '@/components/ui/Spinner';
import { useSugerenciasNotificacion } from '@/hooks/sugerencias/useSugerenciasNotificacion';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';


import { IoMdHome } from "react-icons/io";
import { FaTruck } from 'react-icons/fa6';
import { FaUserFriends } from 'react-icons/fa';
import { BiSolidMessageSquareDetail } from 'react-icons/bi';
import { FaRegCalendarAlt } from "react-icons/fa";
import { FaMapMarkedAlt } from "react-icons/fa";


export default function Vendedor() {
  useAuthGuard('vendedor');

  const { tieneNotificaciones, loading } = useSugerenciasNotificacion();

  const opciones = [
    { href: "/vendedor/visitas", label: "Visitas", icon: <FaTruck className="text-3xl font-bold" /> },
    { href: "/vendedor/clientes", label: "Clientes", icon: <FaUserFriends className="text-3xl" /> },
    { href: "/vendedor/agenda", label: "Agenda", icon: <FaRegCalendarAlt className="text-3xl" /> },
    {
      href: "/vendedor/sugerencias",
      label: "Sugerencias",
      icon: <BiSolidMessageSquareDetail className="text-3xl" />,
      hasNotification: tieneNotificaciones
    },
    { href: "/vendedor/ruteo", label: "Ruteo", icon: <FaMapMarkedAlt className="text-3xl" /> },

  ];

  return (
    <div className='min-h-screen bg-neutral-900 flex flex-col gap-5 lg:bg-linear-to-b lg:from-white lg:to-gray-200 pt-16'>
      <Header icon={<IoMdHome className="text-white text-3xl" />} />

      <div className='flex lg:flex-1 items-center justify-center'>
        {loading ? (
          <Spinner fullScreen={false} />
        ) : (
          <Menu opciones={opciones} />
        )}
      </div>
    </div>
  );
}
