import { createContext, useContext } from "react";

export const KeranjangContext = createContext(null);

export const useKeranjang = () => useContext(KeranjangContext);
