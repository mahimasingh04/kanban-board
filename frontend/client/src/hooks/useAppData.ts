import { useAtom } from "jotai";
import {
  currentUserAtom,
  teamsAtom,
  projectsAtom,
  taskBoardsAtom,
  taskCardsAtom,
  labelsAtom,
  notificationsAtom,
  unreadNotificationsCountAtom,
  sortedNotificationsAtom,
} from "../store/atom";


export const useCurrentUser = () => {
  const [user] = useAtom(currentUserAtom);
  return user;
};


export const useTeams = () => {
  const [teams] = useAtom(teamsAtom);
  return teams;
};

export const useProjects = () => {
    const [projects] =       useAtom(projectsAtom);
    return projects;

  
}

  export const useTaskBoards = () => {
  const [boards] = useAtom(taskBoardsAtom);
  return boards;
};

export const useNotifications = () => {
  const [notifications] = useAtom(notificationsAtom);
  return notifications;
};

// ✅ Get sorted notifications (most recent first)
export const useSortedNotifications = () => {
  const [notifications] = useAtom(sortedNotificationsAtom);
  return notifications;
};

// ✅ Get unread notifications count
export const useUnreadNotificationsCount = () => {
  const [count] = useAtom(unreadNotificationsCountAtom);
  return count;
};

// ✅ Mark notification as read
export const useMarkNotificationAsRead = () => {
  const [, setNotifications] = useAtom(notificationsAtom);

  return (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };
};

export const useTaskCards = () => {
  const [cards] = useAtom(taskCardsAtom);
  return cards;
};

// ✅ Get all labels
export const useLabels = () => {
  const [labels] = useAtom(labelsAtom);
  return labels;
};

export const useTaskCardsByBoard = (boardId: string) => {
  const cards = useTaskCards();
  return cards.filter((c) => c.boardId === boardId);
};

// ✅ Get cards by status
export const useCardsByStatus = (boardId: string) => {
  const cards = useTaskCardsByBoard(boardId);

  return {
    todo: cards.filter((c) => c.status === "todo"),
    "in-progress": cards.filter((c) => c.status === "in-progress"),
    review: cards.filter((c) => c.status === "review"),
    completed: cards.filter((c) => c.status === "completed"),
  };
};

// ✅ Get cards assigned to current user
export const useMyTaskCards = () => {
  const currentUser = useCurrentUser();
  const cards = useTaskCards();

  if (!currentUser) return [];
  return cards.filter((c) => c.assignedTo?.id === currentUser.id);
};