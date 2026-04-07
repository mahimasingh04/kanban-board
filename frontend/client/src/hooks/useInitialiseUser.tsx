import { useEffect } from "react";
import { useAtom } from "jotai";
import { useAuth, useUser } from "@clerk/clerk-react";
import { api } from "../lib/axios";
import {
  currentUserAtom,
  teamsAtom,
  projectsAtom,
  taskBoardsAtom,
  taskCardsAtom,
  labelsAtom,
   notificationsAtom
} from "../store/atom";

export const useInitializeUser = () => {
  const { user: clerkUser, isLoaded } = useAuth();

  const [, setUser] = useAtom(currentUserAtom);
  const [, setBoards] = useAtom(taskBoardsAtom);
  const [, setCards] = useAtom(taskCardsAtom);
  const [, setTasks] = useAtom(labelsAtom);
  const [, setTeams] = useAtom(teamsAtom);
  const [, setNotifications] = useAtom(notificationsAtom);
  const [, setLoading] = useAtom(loadingAtom);

  useEffect(() => {
    if (!isLoaded || !clerkUser) return;

    const initializeUserData = async () => {
      try {
        setLoading(true);

        // ✅ Fetches all data from backend
        const [userRes, boardsRes, cardsRes, tasksRes, teamsRes, notificationsRes] =
          await Promise.all([
            api.get("/api/user/profile"),
            api.get("/api/boards"),
            api.get("/api/cards"),
            api.get("/api/tasks"),
            api.get("/api/teams"),
            api.get("/api/notifications"),
            
          ]);

        // ✅ Sets atoms
        setUser(userRes.data.user);
        setBoards(boardsRes.data.boards);
        setCards(cardsRes.data.cards);
        setTasks(tasksRes.data.tasks);
        setTeams(teamsRes.data.teams);
        setNotifications(notificationsRes.data.notifications);

        setLoading(false);
      } catch (err) {
        console.error("Failed to initialize:", err);
        setLoading(false);
      }
    };

    initializeUserData();
  }, [isLoaded, clerkUser]);
};