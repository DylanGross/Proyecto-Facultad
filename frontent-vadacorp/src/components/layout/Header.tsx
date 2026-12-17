import { FaBars } from 'react-icons/fa';
import { IoMdHome } from "react-icons/io";
import { IoMdSettings } from "react-icons/io";
import { IoReturnUpBack } from "react-icons/io5";

import { useState } from 'react';
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import useAuth from "@/hooks/auth/useAuth";

import ConfigModal from '../ui/ConfigModal';

export default function Header({ title = "", icon }: { title?: string, icon?: React.ReactNode }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [modalConfigOpen, setModalConfigOpen] = useState(false);
    const router = useRouter();
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        setMenuOpen(false);
        await logout();
        router.push('/login');
    };

    const handleHome = () => {
        setMenuOpen(false);
        // Redirigir según el rol del usuario
        if (user?.role === 'admin' || user?.role === 'administrador') {
            router.push('/admin');
        } else if (user?.role === 'seller' || user?.role === 'vendedor') {
            router.push('/vendedor');
        } else {
            router.push('/login');
        }
    };

    const handleSettings = () => {
        setModalConfigOpen(true);
    };



    return (
        <header className="flex items-center justify-between p-6 bg-neutral-800 sm:p-4 lg:p-6 h-16 fixed top-0 left-0 right-0 z-50">
            <div className="flex items-center min-w-0">
                <img src="/archivos/logo.png" alt="" className="w-15 h-15 rounded-full mr-2" />
                <span className="hidden sm:inline text-white font-semibold truncate text-xs sm:text-lg lg:text-xl ">VadaCorp</span>
            </div>

            <h1 className="absolute left-1/2 transform -translate-x-1/2 text-white  text-base sm:text-lg lg:text-2xl ">
                {title}
                {icon}
            </h1>

            <div className="flex items-center justify-end">
                <FaBars className="text-white  text-2xl  lg:text-3xl cursor-pointer" onClick={() => setMenuOpen(!menuOpen)} />
            </div>

            <AnimatePresence>
                {menuOpen && (
                    <>
                        {/* Overlay para cerrar el menú al hacer click fuera */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 z-40"
                            onClick={() => setMenuOpen(false)}
                        />

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.2 }}
                            className="fixed top-0 right-0 z-50 bg-white shadow-lg rounded-bl-xl w-48 py-4 flex flex-col items-start gap-2 text-black"
                        >
                            <button
                                className="flex items-center w-full text-left px-6 py-2 hover:bg-gray-100 cursor-pointer"
                                onClick={handleHome}
                            >
                                <IoMdHome className="mr-2" />
                                Inicio
                            </button>

                            <button
                                className="flex items-center w-full text-left px-6 py-2 hover:bg-gray-100 cursor-pointer"
                                onClick={handleSettings}
                            >
                                <IoMdSettings className="mr-2" />
                                Configuración
                            </button>

                            <button
                                className="w-full text-left px-6 py-2 hover:bg-gray-100 text-red-600 cursor-pointer"
                                onClick={handleLogout}
                            >
                                <IoReturnUpBack className="inline-block mr-2" />
                                Cerrar sesión
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
            {modalConfigOpen && (
                <ConfigModal
                    userId={user?.id}
                    onCerrar={() => setModalConfigOpen(false)}
                />
            )}
        </header>
    )
}