import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignupPage, LoginPage } from "./pages/AuthPage";



// ✅ ProtectedRoute - checks if user is signed in
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }

  // ✅ UserProvider wraps protected pages
  // useInitializeUser hook runs inside UserProvider
  return <UserProvider>{children}</UserProvider>;
}


function App() {
  return (
    
       
       <BrowserRouter>
      
          <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
      
    
     
    </BrowserRouter>
    
    
  );
}

export default App;
