import { SignIn, SignUp } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

export const LoginPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-center items-center h-screen">
      <SignIn 
        signUpUrl="/signup"
        // ❌ Remove fallbackRedirectUrl - let useSyncUser handle it
       
      />
    </div>
  );
};

export const SignupPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-center items-center h-screen">
      <SignUp 
        signInUrl="/login"
      
      />
    </div>
  );
};