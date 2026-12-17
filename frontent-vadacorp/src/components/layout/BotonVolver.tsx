import { useRouter } from "next/navigation";
import { IoReturnUpBack } from "react-icons/io5";


export default function BotonVolver() {
  const router = useRouter();
  return (
    <button
      className="hidden md:flex bg-neutral-800  text-black mt-20 ml-10 px-2 py-2 rounded cursor-pointer hover:bg-neutral-600 transition text-sm justify-center w-auto"
      style={{ minWidth: 'unset', maxWidth: '60px' }}
      onClick={() => router.back()}
    >
      <IoReturnUpBack className="inline mr-1 text-white text-2xl font-bold" />
    
    </button>
  );
}