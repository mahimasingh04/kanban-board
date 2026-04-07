import { ReactNode } from "react";
import { useInitializeUser } from "../hooks/useInitialiseUser";
import { useUserData } from "../hooks/useInitialiseUser";

export const UserProvider = ({ children }: { children: ReactNode }) => {
  // ✅ useInitializeUser runs when component mounts
  useInitializeUser();

  const { loading } = useUserData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading your workspace...</p>
      </div>
    );
  }

  return <>{children}</>;
};