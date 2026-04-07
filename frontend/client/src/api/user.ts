
import { api } from "../lib/axios";

export const syncUser = async () => {
  return api.post("/user/create");
};