import { FiSearch } from "react-icons/fi";

type NavegadorProps = {
  placeholder?: string;
  onChange?: (value: string) => void;
};

export default function Navegador({ placeholder = "Buscar..", onChange }: NavegadorProps) {
  return (
    <div className="flex w-full items-center bg-white rounded-2xl shadow px-4 py-2  md:w-1/2 max-w-lg sm:w-3/4  lg:w-2xl">  
      <FiSearch className="text-gray-400 text-xl mr-2" />
      <input
        type="text"
        placeholder={placeholder}
        className="bg-transparent outline-none text-gray-500 w-full placeholder-gray-400"
        onChange={e => onChange?.(e.target.value)}

      />
    </div>
  );
}