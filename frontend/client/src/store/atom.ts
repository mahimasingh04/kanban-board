import {atom} from "jotai";
// TYPES
export interface User {
  id: string;
  name: string;
  email: string;
 clerkId: string;
 createdAt: string;
 updatedAt: string;
}

export interface Team {
    id: string;
    name: string;
    members: User[];
    admin : User;
    boards: TaskBoard[];

}
export interface projects{
    id:string;
    name: string;
    admin: User;
  
    members: User[];
    boards: TaskBoard[];


}

export type TaskStatus = "todo" | "in-progress" | "completed" | "review";
export interface TaskBoard{
  id: string;
  name: string;
  projectId: string;
 columns: ColumnConfig[];

}

export interface ColumnConfig {
  id: string;
  title: string;
  status: TaskStatus;
  color: string; 
}


export interface TaskCard {
    id : string;
    title: string;
    description: string;
    assignedTo: User;
    dueDate: string;
    subtask: SubTask[];
    timeline : Timeline[];
    status: TaskStatus;
    teamId: string;
    projectId: string;
    boardId: string;
    label: Label;
    priority: "low" | "medium" | "high";
    comments: Comment[];

}

export interface Timeline{
    
     id: string;
   currentUser: User;
  action: string; 
  timestamp: string;
  createdAt: string;
}
export interface SubTask {
    id: string;
    title: string;
   completed : boolean;
}

export interface Comment {
    id: string;
    text: string;
    commentor: User;
    createdAt: string;
    taskId: string;

}

export interface Notification {
  id: string;
  message: string;
  taskId: string;
  read: boolean;
  timestamp: string;
  type: "created" | "updated" | "status_changed" | "assigned" | "commented";
}


  

export interface Label {
  id: string;
  name: string;
  color: string;
}

export const currentUserAtom = atom<User | null>(null);

export const teamsAtom = atom<Team[]>([]);

export const projectsAtom = atom<projects[]>([]);
export const selectedProjectIdAtom = atom<string | null>(null);
export const selectedBoardIdAtom = atom<string | null>(null);

export const taskBoardsAtom = atom<TaskBoard[]>([]);

export const taskCardsAtom = atom<TaskCard[]>([]);

export const labelsAtom = atom<Label[]>([]);

export const cardsByBoardAtom = atom((get) => {
  return (boardId: string) => {
    const cards = get(taskCardsAtom);
    const filteredCards = cards.filter((card) => card.boardId === boardId);
    return {
      todo: filteredCards.filter((card) => card.status === "todo"),
      "in-progress" : filteredCards.filter((card) => card.status === "in-progress"),
      review : filteredCards.filter((card) => card.status === "review"),
      completed : filteredCards.filter((card) => card.status === "completed"),
      
    }
  }
})

export const notificationsAtom = atom<Notification[]>([]);
export const unreadNotificationsCountAtom = atom((get) => {
  const notifications = get(notificationsAtom);
  return notifications.filter((n) => !n.read).length;
});

export const sortedNotificationsAtom = atom((get) => {
  const notifications = get(notificationsAtom);
  return [...notifications].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
});