
import type { ReactNode } from "react";
import { useAxiosAuth } from "../hooks/useAxiosAuth";
import { useSyncUser } from "../hooks/useSyncUser";

export const AuthSync = ({ children }: { children: ReactNode }) => {
  useAxiosAuth();   // attach token
  useSyncUser();    // sync user

  return <>{children}</>;
};