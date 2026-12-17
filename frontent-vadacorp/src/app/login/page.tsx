'use client';

import { useState } from 'react';
import { useLogin } from '../../hooks/auth/useLogin';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/config/api';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ mail: '', contraseña: '' });
  const { login, loading, error } = useLogin();
  const [bienvenida, setBienvenida] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = await login(form.mail, form.contraseña);

      if (data) {
        setBienvenida(`Bienvenido/a, ${form.mail}`);

        // Obtener el rol del usuario desde /me (ahora los datos ya están en caché)
        try {
          const meRes = await fetch(`${API_URL}/me`, {
            method: 'GET',
            credentials: 'include'
          });

          if (meRes.ok) {
            const userData = await meRes.json();
            const role = userData.user?.role;

            if (role === 'admin') {
              router.push('/admin');
            } else if (role === 'seller') {
              router.push('/vendedor');
            } else {
              router.push('/login');
            }
          }
        } catch (err) {
          console.error('Error al obtener usuario:', err);
          // Si hay error al obtener el usuario, redirigir según el rol asumido
          router.push('/vendedor'); // Por defecto a vendedor
        }
      }
    } catch (err) {
      console.error('Error en el login:', err);
      // El error ya es manejado por el hook useLogin
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-[2px] min-h-screen flex flex-col items-center justify-center relative text-gray-500 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 z-0">
        <img
          src="/archivos/Fondo Multipack.png"
          alt="Fondo"
          className="w-full h-full object-cover object-center bg-white/5 backdrop-blur-[2px]"
        />
        <div className="absolute inset-0" />
      </div>

      {/* Logo y título - Responsive */}
      <div className="z-10 flex flex-col items-center mb-6 mt-6 sm:mb-8">
        <img
          src="/archivos/logo.png"
          alt="Logo Vada"
          className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 "
        />
      </div>

      {/*Mensaje de bienvenida - Responsive*/}
      {bienvenida && (
        <div className="z-10 text-green-700 bg-green-100 border border-green-400 px-4 py-2 rounded mb-4 text-center font-semibold text-sm sm:text-base max-w-xs sm:max-w-sm">
          {bienvenida}
        </div>
      )}

      {/* Card de login - Responsive */}
      <form
        onSubmit={handleSubmit}
        className="z-10 bg-white bg-opacity-90 rounded-lg shadow-lg px-6 py-6 sm:px-8 sm:py-8 w-full max-w-xs sm:max-w-sm md:max-w-md flex flex-col gap-4"
      >
        <label className="text-gray-700 font-semibold text-sm sm:text-base">Email</label>
        <input
          name="mail"
          type="email"
          placeholder="Email"
          value={form.mail}
          onChange={handleChange}
          required
          className="px-3 py-2 sm:px-4 sm:py-3 rounded bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-400 text-sm sm:text-base transition-all duration-200"
        />
        <label className="text-gray-700 font-semibold text-sm sm:text-base">Contraseña</label>
        <div className="relative">
          <input
            name="contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="Contraseña"
            value={form.contraseña}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 sm:px-4 sm:py-3 pr-10 rounded bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-400 text-sm sm:text-base transition-all duration-200 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
          />
          <button
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-2.5 sm:py-3 rounded transition-colors text-sm sm:text-base cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
        </button>
        {error && (
          <div className="text-red-600 text-center font-medium text-sm sm:text-base bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}