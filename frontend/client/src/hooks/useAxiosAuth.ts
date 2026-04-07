// src/hooks/useAxiosAuth.ts
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { api } from "../lib/axios";

export const useAxiosAuth = () => {
  const { getToken } = useAuth();

  useEffect(() => {
    const interceptor = api.interceptors.request.use(async (config) => {
      const token = await getToken();

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    });

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [getToken]);
};