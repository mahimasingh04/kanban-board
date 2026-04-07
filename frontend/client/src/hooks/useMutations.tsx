import { useAtom } from "jotai";
import { projectsAtom, type projects, taskBoardsAtom, taskCardsAtom, type TaskStatus, type TaskCard, notificationsAtom, type Timeline , labelsAtom} from "../store/atom";
import { api } from "../lib/axios";

export const useProjectMutations =  () => {
    const [, setProjects] = useAtom(projectsAtom);

    const createProject = async (name: string) => {
        try {
           const res = await api.post("/api/projects", { name });
           const newProject: projects = res.data.project;
           setProjects((prev) => [...prev, newProject]);
           return newProject;
        }catch(err) {
            console.error("Failed to create project", err);
            throw err;
        }
    }
  
    return {createProject};
}

export const useTaskBoardMutations = () => {
    const [, setTaskBoards] = useAtom(taskBoardsAtom);
    

    const createTaskBoard = async(projectId: string ,columns?:string) => {
        try{
         const res = await api.post("api/taskBoards", {projectId, columns: columns || ["To-do", "In progress", "done", "review"]});
         const newBoard = res.data.board;
         setTaskBoards((prev) => [...prev, newBoard]);
         return newBoard;
        }catch(err){
            console.error("Failed to create task board:", err);
          throw err;
        }
    }
    return {createTaskBoard};
}


export const useTaskCardMutations = () => {
  const [, setTaskCards] = useAtom(taskCardsAtom);
  const [, setNotifications] = useAtom(notificationsAtom);


  // ✅ CREATE TASK CARD (for new tasks)
  const createTaskCard = async (data: {
    title: string;
    description?: string;
    boardId: string;
    projectId: string;
    status?: string;
    assignedToId?: string;
    dueDate?: string;
    labelId?: string;
    priority?: "low" | "medium" | "high";
  }) => {
    try {
      console.log("📤 Creating new task card:", data.title);
      console.log("📊 Create data:", data);

      if (!data.title.trim()) {
        throw new Error("Task title is required");
      }

      if (!data.boardId || !data.projectId ) {
        throw new Error("Board, project, and team IDs are required");
      }

      // ✅ Send to backend
      const res = await api.post("/api/task-cards", {
        title: data.title.trim(),
        description: data.description || "",
        boardId: data.boardId,
        projectId: data.projectId,
       
        status: data.status || "todo",
        assignedToId: data.assignedToId || null,
        dueDate: data.dueDate || null,
        labelId: data.labelId || null,
        priority: data.priority || "medium",
      });

      const newCard: TaskCard = res.data.card;
      const notification = res.data.notification;

      console.log("✅ Response from backend:");
      console.log("  - Card created:", newCard.id);
      console.log("  - Title:", newCard.title);
      console.log("  - Timeline entries:", newCard.timeline.length);

      // ✅ Add to atom
      setTaskCards((prev) => [...prev, newCard]);

      // ✅ Add creation notification
      if (notification) {
        setNotifications((prev) => [notification, ...prev]);
        console.log("📬 Creation notification added");
      }

      console.log("✅ New task created successfully");

      return newCard;
    } catch (err: any) {
      console.error("❌ Failed to create task card:", err);
      console.error("Error details:", err.response?.data);
      throw err;
    }
  };

  // ✅ UPDATE TASK CARD (with everything)
  const updateTaskCard = async (
    cardId: string,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      assignedToId?: string;
      dueDate?: string;
      labelId?: string;
      priority?: "low" | "medium" | "high";
    }
  ) => {
    try {
      console.log("📤 Updating task card:", cardId);
      console.log("📊 Update data:", data);

      const res = await api.patch(`/api/task-cards/${cardId}`, data);

      const updatedCard: TaskCard = res.data.card;
        const changes   = res.data.changes || [];
      const timelineEvents = res.data.timelineEvents || [];
      const notificationsCreated = res.data.notifications || [];

      console.log("✅ Task updated with all relations:");
      console.log(`  - Title: ${updatedCard.title}`);
      console.log(`  - Status: ${updatedCard.status}`);
      console.log(`  - Assigned to: ${updatedCard.assignedTo?.name || "Unassigned"}`);
      console.log(`  - Comments: ${updatedCard.comments?.length || 0}`);
      console.log(`  - Subtasks: ${updatedCard.subtask?.length || 0}`);
      console.log(`  - Timeline: ${updatedCard.timeline?.length || 0}`);

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === cardId ? updatedCard : c))
      );
      if (notificationsCreated.length > 0) {
        setNotifications((prev) => [...notificationsCreated, ...prev]);
        console.log("📬 Notifications added to atom");
      }

      return updatedCard;
    } catch (err: any) {
      console.error("❌ Failed to update task card:", err);
      throw err;
    }
  };

  

  // ✅ ADD COMMENT (updates task card)
  const addComment = async (taskId: string, text: string) => {
    try {
      console.log("📤 Adding comment to task:", taskId);

      if (!text.trim()) {
        throw new Error("Comment text is required");
      }

      const res = await api.post(`/api/task-cards/${taskId}/comments`, {
        text: text.trim(),
      });

      const updatedCard: TaskCard = res.data.card;
      const notification = res.data.notification;

      console.log("✅ Comment added, task updated");
      console.log(`  - Total comments: ${updatedCard.comments?.length || 0}`);

      // ✅ Update atom with updated card (includes new comment)
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );
      if (notification) {
        setNotifications((prev) => [notification, ...prev]);
      }


      return res.data.comment;
    } catch (err: any) {
      console.error("❌ Failed to add comment:", err);
      throw err;
    }
  };

  // ✅ UPDATE COMMENT
  const updateComment = async (taskId: string, commentId: string, text: string) => {
    try {
      console.log("📤 Updating comment:", commentId);

      const res = await api.patch(
        `/api/task-cards/${taskId}/comments/${commentId}`,
        { text: text.trim() }
      );

      const updatedCard: TaskCard = res.data.card;

      console.log("✅ Comment updated, task updated");

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );

      return res.data.comment;
    } catch (err: any) {
      console.error("❌ Failed to update comment:", err);
      throw err;
    }
  };

  // ✅ DELETE COMMENT
  const deleteComment = async (taskId: string, commentId: string) => {
    try {
      console.log("📤 Deleting comment:", commentId);

      const res = await api.delete(
        `/api/task-cards/${taskId}/comments/${commentId}`
      );

      const updatedCard: TaskCard = res.data.card;

      console.log("✅ Comment deleted, task updated");
      console.log(`  - Remaining comments: ${updatedCard.comments?.length || 0}`);

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );
    } catch (err: any) {
      console.error("❌ Failed to delete comment:", err);
      throw err;
    }
  };

  // ✅ ADD SUBTASK
  const addSubtask = async (taskId: string, title: string) => {
    try {
      console.log("📤 Adding subtask to task:", taskId);

      if (!title.trim()) {
        throw new Error("Subtask title is required");
      }

      const res = await api.post(`/api/task-cards/${taskId}/subtasks`, {
        title: title.trim(),
      });

      const updatedCard: TaskCard = res.data.card;

      console.log("✅ Subtask added, task updated");
      console.log(`  - Total subtasks: ${updatedCard.subtask?.length || 0}`);

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );

      return res.data.subtask;
    } catch (err: any) {
      console.error("❌ Failed to add subtask:", err);
      throw err;
    }
  };

  // ✅ UPDATE SUBTASK
  const updateSubtask = async (
    taskId: string,
    subtaskId: string,
    data: { title?: string; completed?: boolean }
  ) => {
    try {
      console.log("��� Updating subtask:", subtaskId);

      const res = await api.patch(
        `/api/task-cards/${taskId}/subtasks/${subtaskId}`,
        data
      );

      const updatedCard: TaskCard = res.data.card;

      console.log("✅ Subtask updated, task updated");
      console.log(`  - Completed: ${updatedCard.subtask?.filter((s) => s.completed).length}/${updatedCard.subtask?.length}`);

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );

      return res.data.subtask;
    } catch (err: any) {
      console.error("❌ Failed to update subtask:", err);
      throw err;
    }
  };

  // ✅ DELETE SUBTASK
  const deleteSubtask = async (taskId: string, subtaskId: string) => {
    try {
      console.log("📤 Deleting subtask:", subtaskId);

      const res = await api.delete(
        `/api/task-cards/${taskId}/subtasks/${subtaskId}`
      );

      const updatedCard: TaskCard = res.data.card;

      console.log("✅ Subtask deleted, task updated");
      console.log(`  - Remaining subtasks: ${updatedCard.subtask?.length || 0}`);

      // ✅ Update atom
      setTaskCards((prev) =>
        prev.map((c) => (c.id === taskId ? updatedCard : c))
      );
    } catch (err: any) {
      console.error("❌ Failed to delete subtask:", err);
      throw err;
    }
  };

  // ✅ DELETE TASK CARD
  const deleteTaskCard = async (cardId: string) => {
    try {
      console.log("📤 Deleting task card:", cardId);

      await api.delete(`/api/task-cards/${cardId}`);

     
      setTaskCards((prev) => prev.filter((c) => c.id !== cardId));

      console.log("✅ Task deleted");
    } catch (err: any) {
      console.error("❌ Failed to delete task card:", err);
      throw err;
    }
  };

  return {
    createTaskCard,
    updateTaskCard,
    addComment,
    updateComment,
    deleteComment,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    deleteTaskCard,
  };
};

export const useLabelMutations = () => {
   const [, setLabels] = useAtom(labelsAtom);

  const createLabel = async (name: string, color: string) => {
    try {
      console.log("📤 Creating label:", name);

      const res = await api.post("/api/labels", { name, color });

      const newLabel = res.data.label;
      setLabels((prev) => [...prev, newLabel]);

      console.log("✅ Label created");
      return newLabel;
    } catch (err: any) {
      console.error(" Failed to create label:", err);
      throw err;
    }
  };

  const updateLabel = async (
    labelId: string,
    data: { name?: string; color?: string }
  ) => {
    try {
      const res = await api.patch(`/api/labels/${labelId}`, data);

      setLabels((prev) =>
        prev.map((l) => (l.id === labelId ? res.data.label : l))
      );

      return res.data.label;
    } catch (err: any) {
      console.error("Failed to update label:", err);
      throw err;
    }
  };

    const deleteLabel = async (labelId: string) => {
    try {
      console.log("📤 Deleting label:", labelId);

      await api.delete(`/api/labels/${labelId}`);

      setLabels((prev) => prev.filter((l) => l.id !== labelId));

      console.log("✅ Label deleted");
    } catch (err: any) {
      console.error("❌ Failed to delete label:", err);
      throw err;
    }
  };

  return { createLabel, updateLabel, deleteLabel };


};

