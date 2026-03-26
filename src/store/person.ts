import { createJSONStorage, persist } from "zustand/middleware";
import { create } from "zustand";

interface PersonDataState {
  login: string;
  email: string;
  id?: number;
  createdAt: string;
}

interface PersonFuncState {
  setLogin: (login: string) => void;
  setEmail: (email: string) => void;
  setId: (id: number) => void;
  setCreatedAt: (createdAt: string) => void;
  reset: () => void;
}

type PersonState = PersonDataState & PersonFuncState;

const initialDataState: PersonDataState = {
  login: "",
  email: "",
  createdAt: "",
};

const usePersonStore = create<PersonState>()(
  persist(
    (set) => ({
      ...initialDataState,
      setLogin: (login: string) => set({ login }),
      setEmail: (email: string) => set({ email }),
      setId: (id: number) => set({ id }),
      setCreatedAt: (createdAt: string) => set({ createdAt }),
      reset: () => set({...initialDataState, id: undefined}),
    }),
    {
      name: "person-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export const useLogin = () => usePersonStore((state) => state.login)
export const useEmail = () => usePersonStore((state) => state.email)
export const useId = () => usePersonStore((state) => state.id)
export const useCreatedAt = () => usePersonStore((state) => state.createdAt)

export const setLogin = (login:string) => login.trim() && usePersonStore.getState().setLogin(login)
export const setEmail = (email: string) => email.trim() && usePersonStore.getState().setEmail(email)
export const setId = (id: number) =>usePersonStore.getState().setId(id)
export const setCreatedAt = (createdAt: string) => createdAt.trim() && usePersonStore.getState().setCreatedAt(createdAt)

export const isPersonAuthenticated = () => Boolean(usePersonStore.getState().id)

export const reset = () => usePersonStore.getState().reset()