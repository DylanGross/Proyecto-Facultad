import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useMemo } from 'react';


interface ConfigState {
  itemsPerPage: number;  
  setItemsPerPage: (value: number) => void;
}

// Constantes para los botones +/-
export const MIN_ITEMS = 3;
export const MAX_ITEMS = 10;
export const STEP = 1;  // Cuánto sube/baja cada click

const createUserConfigStore = (userId: number) =>
  create<ConfigState>()(
    persist(
      (set) => ({
        // Aquí van los valores iniciales y funciones
        itemsPerPage: 5,  // Valor por defecto
        setItemsPerPage: (value) => set({ itemsPerPage: value }),
      }),
      {
        name: `vadacorp-config-${userId}`,  // Key en localStorage
      }
    )
  );

const storeCache = new Map<number, ReturnType<typeof createUserConfigStore>>();

// Crear un store por defecto para cuando no hay userId
const defaultStore = create<ConfigState>()(() => ({
  itemsPerPage: 5,
  setItemsPerPage: () => {},
}));

export const useConfigStore = (userId: number | null | undefined): ConfigState => {
  // Obtener o crear el store  
  const store = useMemo(() => {
    if (!userId) return defaultStore;
    
    if (!storeCache.has(userId)) {
      storeCache.set(userId, createUserConfigStore(userId));
    }
    return storeCache.get(userId)!;
  }, [userId]);

  // Siempre llamar al hook del store para mantener orden consistente
  return store();
};