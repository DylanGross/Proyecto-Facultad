"use client";

import React, { forwardRef } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { MdCalendarToday, MdClose } from "react-icons/md";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface FechaPickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  label?: string;
  className?: string;
  required?: boolean;
}

type CustomInputProps = {
  value?: string;
  onClick?: () => void;
  placeholder?: string;
  className?: string;
  onClear: () => void;
};

const CustomInput = forwardRef<HTMLInputElement, CustomInputProps>(
  ({ value, onClick, placeholder, className = "", onClear }, ref) => (
    <div className="relative flex w-full items-center">
      <input
        type="text"
        readOnly
        ref={ref}
        value={value}
        onClick={onClick}
        placeholder={placeholder}
        className={`block w-full cursor-pointer border-0 border-b border-gray-400 bg-transparent px-1 py-1 text-xs text-black outline-none focus:border-black md:py-2 md:text-sm ${className}`}
      />
      {value && (
        <span
          className="absolute right-8 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-red-500"
          onClick={(event) => {
            event.stopPropagation();
            onClear();
          }}
          tabIndex={0}
          role="button"
          aria-label="Borrar fecha"
        >
          <MdClose className="h-4 w-4" />
        </span>
      )}
      <span
        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400"
        onClick={onClick}
        tabIndex={0}
        role="button"
        aria-label="Abrir selector de fecha"
      >
        <MdCalendarToday className="h-5 w-5" />
      </span>
    </div>
  ),
);
CustomInput.displayName = "CustomInputFechaPicker";

const FechaPicker: React.FC<FechaPickerProps> = ({
  value,
  onChange,
  label = "Fecha",
  className = "",
  required = false,
}) => {
  const formattedValue = value ? format(value, "dd/MM/yyyy") : "";

  return (
    <div className={`flex flex-col ${className}`}>
      {label && <label className="mb-1 text-sm font-medium text-gray-700">{label}</label>}
      <DatePicker
        selected={value}
        onChange={onChange}
        dateFormat="dd/MM/yyyy"
        placeholderText="dd/mm/aaaa"
        calendarClassName="bg-white rounded shadow-lg z-50 flex justify-center"
        required={required}
        popperPlacement="top"
        popperClassName="z-50 flex justify-center"
        autoComplete="off"
        customInput={
          <CustomInput value={formattedValue} placeholder="dd/mm/aaaa" onClear={() => onChange(null)} />
        }
        showPopperArrow={false}
        locale={es}
        todayButton="Hoy"
      />
    </div>
  );
};

export default FechaPicker;
