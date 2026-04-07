import { useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/axios";

export const useSyncUser = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();

  const hasSynced = useRef(false);

  useEffect(() => {
    const run = async () => {
      // ✅ Wait for Clerk to load
       console.log("🔍 useSyncUser effect running");
      console.log("📋 isLoaded:", isLoaded);
      console.log("📋 isSignedIn:", isSignedIn);
      console.log("📋 user:", user);
      console.log("📋 hasSynced.current:", hasSynced.current);
      if (!isLoaded) {
        console.log("⏳ Clerk still loading...");
        return;
      }

      // ✅ NOT signed in? Don't sync
      if (!isSignedIn) {
        console.log("❌ Not signed in, skipping sync");
        return;
      }

      // ✅ No user data yet? Wait
      if (!user) {
        console.log("⏳ User data not ready...");
        return;
      }

      // ✅ Already synced? Don't sync again
      if (hasSynced.current) {
        console.log("✅ Already synced");
        return;
      }

      try {
        console.log("📤 Syncing user:", user.id);

        await api.post("/api/user/create", {
          clerkId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          name: user.fullName,
        });

        hasSynced.current = true;
        console.log("✅ User synced successfully");
        
        // Redirect AFTER successful sync
        navigate("/dashboard");
      } catch (err) {
        console.error("❌ User sync failed", err);
        hasSynced.current = false;
      }
    };

    run();
  }, [isLoaded, isSignedIn, user, navigate]);
};