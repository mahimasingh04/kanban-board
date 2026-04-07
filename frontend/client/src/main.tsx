import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from "@clerk/clerk-react";

import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

console.log("Clerk Key:", import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById('root')!).render(
 <StrictMode>
  
    <ErrorBoundary>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      
        <App />
     
    </ClerkProvider>
  </ErrorBoundary>
 
  
    
  </StrictMode>,
)
