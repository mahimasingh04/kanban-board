import { useState , useEffect} from 'react';
import {
 Calendar,
  User as UserIcon,
  Tag,
  Plus,
  X,
  MessageSquare,
  Clock,
  Trash2,
  Palette,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { labelsAtom, type TaskCard , type TaskStatus, type SubTask, type  Timeline, currentUserAtom, type User} from '../store/atom';

import { useCurrentUser, useProjects, useTaskBoards, useTeams } from '../hooks/useAppData';
import { useAtom , useAtomValue} from 'jotai';
import { useTaskCardMutations , useLabelMutations} from '../hooks/useMutations';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label as UILabel } from  './ui/label';
import { Checkbox } from  './ui/checkbox';
import { ScrollArea } from  './ui/scroll-area';
import { Button } from  './ui/button';
import { Textarea } from './ui/textarea';



interface TaskModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  boardId: string;
  editTask?: TaskCard | null;
  defaultStatus?: TaskStatus;
}

const LABEL_COLOR_OPTIONS = [
  { name: 'Red', value: 'bg-label-high' },
  { name: 'Orange', value: 'bg-label-medium' },
  { name: 'Green', value: 'bg-label-low' },
  { name: 'Yellow', value: 'bg-label-urgent' },
  { name: 'Teal', value: 'bg-label-easy' },
  { name: 'Blue', value: 'bg-primary' },
  { name: 'Purple', value: 'bg-accent' },
  { name: 'Pink', value: 'bg-destructive' },
]; 


export default function TaskModal({ open, onOpenChange, boardId, editTask, defaultStatus = "todo" }: TaskModalProps) {
     

const allLabels = useAtomValue(labelsAtom);
  const currentUser = useCurrentUser();
   
     const projects = useProjects();
     const boards = useTaskBoards();

     const {
      createTaskCard,
    updateTaskCard,
    deleteTaskCard,
    addComment,
    updateComment,
    deleteComment,
    addSubtask,
    updateSubtask,
    deleteSubtask,
  } = useTaskCardMutations();

  const { createLabel, deleteLabel } = useLabelMutations();


  const board = boards.find((b) => b.id === boardId);
  const project = projects.find((p) => p.id === board?.projectId);
  const members = project?.members || [];

   const [title, setTitle] = useState(editTask?.title || "");
  const [description, setDescription] = useState(editTask?.description || "");
  const [status, setStatus] = useState<TaskStatus>(editTask?.status || defaultStatus);
  const [assignedToId, setAssignedToId] = useState(editTask?.assignedTo?.id || "");
  const [labelId, setLabelId] = useState(editTask?.label?.id || "");
  const [dueDate, setDueDate] = useState(editTask?.dueDate || "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    editTask?.priority || "medium"
  );

   const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const [showLabelCreator, setShowLabelCreator] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLOR_OPTIONS[0].value);
  const [activeTab, setActiveTab] = useState<
    "details" | "subtasks" | "comments" | "timeline"
  >("details");
  const [loading, setLoading] = useState(false);



  useEffect(() => {
     if(open && editTask){
      setTitle(editTask.title ||"");
      setDescription(editTask.description || "");
      setStatus(editTask.status || defaultStatus);
      setAssignedToId(editTask.assignedTo?.id || "");
      setLabelId(editTask.label?.id || "");
      setDueDate(editTask.dueDate || "");
      setPriority(editTask.priority || "medium");
      setNewComment("");
      setEditingCommentId(null);
      setNewSubtask("");
      setShowLabelCreator(false);
      setActiveTab("details");
     }
  }, [editTask, open]);


  const handleSave = async () => {
    if(!title.trim()) {
      alert("please enter a task title");
      return;
    }
     if (!currentUser) {
      alert("User not found");
      return;
    }
    try{
     
    if(editTask) {
      const changes: string[] = [];
      if (editTask.title !== title) {
          changes.push(`renamed task to "${title}"`);
        }

        if (editTask.status !== status) {
          changes.push(
            `moved from ${editTask.status.toUpperCase()} to ${status.toUpperCase()}`
          );
        }

        const currentAssignee = members.find((m) => m.id === assignedToId);
        if (editTask.assignedTo?.id !== assignedToId) {
          changes.push(
            `reassigned to ${currentAssignee?.name || "unassigned"}`
          );
        }

        if (editTask.description !== description) {
          changes.push("updated description");
        }

        if (editTask.priority !== priority) {
          changes.push(
            `changed priority from ${editTask.priority} to ${priority}`
          );
        }

        if (editTask.dueDate !== dueDate) {
          const oldDate = editTask.dueDate
            ? new Date(editTask.dueDate).toLocaleDateString()
            : "no date";
          const newDate = dueDate
            ? new Date(dueDate).toLocaleDateString()
            : "no date";
          changes.push(`changed due date from ${oldDate} to ${newDate}`);
        }

        if (editTask.label?.id !== labelId) {
          const oldLabel = editTask.label?.name || "no label";
          const newLabel =
            allLabels.find((l) => l.id === labelId)?.name || "no label";
          changes.push(`changed label from ${oldLabel} to ${newLabel}`);
        }

        console.log("📝 Changes detected:", changes);

        if (!currentUser) {
          alert("User not found. Please log in again.");
          return;
        }

        // ✅ 2. Create timeline event object
        const timelineEvent: Timeline = {
          id: `tl${Date.now()}`,
          action:
            changes.length > 0 ? changes.join(", ") : "updated task",
           createdAt: new Date().toISOString(),
          currentUser: {
            id: currentUser.id ,
            name: currentUser.name,
            email: currentUser.email,
            clerkId: currentUser.clerkId,

            createdAt: currentUser.createdAt,
            updatedAt: currentUser.updatedAt,
          },
          timestamp: new Date().toISOString(),
        };

        console.log("⏱️ Timeline event created:", timelineEvent);

        // ✅ 3. Call update mutation (backend will handle timeline creation)
        await updateTaskCard(editTask.id, {
          title: title.trim(),
          description,
          status,
          assignedToId: assignedToId || undefined,
          dueDate: dueDate || undefined,
          labelId: labelId || undefined,
          priority,
        });

        console.log("✅ Task updated successfully");
    }

   else {
        // ✅ CREATE MODE - Create new task
        console.log("✨ CREATE MODE - Creating new task");

        if (!board || !project) {
          throw new Error("Board or project not found");
        }

        // ✅ Call create mutation
        const newCard = await createTaskCard({
          title: title.trim(),
          description,
          boardId,
          projectId: project.id,
          status,
          assignedToId: assignedToId || undefined,
          dueDate: dueDate || undefined,
          labelId: labelId || undefined,
          priority,
        });

        console.log("✅ Task created successfully:", newCard.id);
        console.log("⏱️ Timeline events:", newCard.timeline.length);
      }

      onOpenChange(false);
    } catch(err) {
       console.error("❌ Failed to save task:", err);
      alert("Failed to save task. Please try again.");
    }finally {
      setLoading(false);
    }

const handleDelete = async() => {
  if(!editTask) return;
  if (!confirm("Are you sure you want to delete this task?")) return;

  setLoading(true);
  try {
    await deleteTaskCard(editTask.id);
     onOpenChange(false);
  }catch(err){
    console.error(" Failed to delete task:", err);
      alert("Failed to delete task");
  }finally{
    setLoading(false);
  }
};

const handleAddComment = async() => {
  if (!newComment.trim() || !editTask) return;

    setLoading(true);

    try {
      console.log("📤 Adding comment to task:", editTask.id);

      await addComment(editTask.id, newComment.trim());

      console.log("✅ Comment added");
      setNewComment("");
    } catch (err) {
      console.error("❌ Failed to add comment:", err);
      alert("Failed to add comment");
    } finally {
      setLoading(false);
    }
}

const handleUpdateComment = async(commentId: string) => {
  if (!editingCommentText.trim() || !editTask) return;

    setLoading(true);

    try {
      console.log("📤 Updating comment:", commentId);

      await updateComment(editTask.id, commentId, editingCommentText.trim());

      console.log("✅ Comment updated");
      setEditingCommentId(null);
      setEditingCommentText("");
    } catch (err) {
      console.error("❌ Failed to update comment:", err);
      alert("Failed to update comment");
    } finally {
      setLoading(false);
    }
}

const handleDeleteComment = async (commentId: string) => {
    if (!editTask) return;

    if (!confirm("Delete this comment?")) return;

    setLoading(true);

    try {
      console.log("📤 Deleting comment:", commentId);

      await deleteComment(editTask.id, commentId);

      console.log("✅ Comment deleted");
    } catch (err) {
      console.error("❌ Failed to delete comment:", err);
      alert("Failed to delete comment");
    } finally {
      setLoading(false);
    }
  };

const handleAddSubtask = async () => {
    if (!newSubtask.trim() || !editTask) return;

    setLoading(true);

    try {
      console.log("📤 Adding subtask to task:", editTask.id);

      await addSubtask(editTask.id, newSubtask.trim());

      console.log("✅ Subtask added");
      setNewSubtask("");
    } catch (err) {
      console.error("❌ Failed to add subtask:", err);
      alert("Failed to add subtask");
    } finally {
      setLoading(false);
    }
  };
const handleToggleSubtask = async (subtask: SubTask) => {
    if (!editTask) return;

    setLoading(true);

    try {
      console.log("📤 Toggling subtask:", subtask.id);

      await updateSubtask(editTask.id, subtask.id, {
        completed: !subtask.completed,
      });

      console.log("✅ Subtask toggled");
    } catch (err) {
      console.error("❌ Failed to toggle subtask:", err);
      alert("Failed to toggle subtask");
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteSubtask = async (subtaskId: string) => {
    if (!editTask) return;

    if (!confirm("Delete this subtask?")) return;

    setLoading(true);

    try {
      console.log("📤 Deleting subtask:", subtaskId);

      await deleteSubtask(editTask.id, subtaskId);

      console.log("✅ Subtask deleted");
    } catch (err) {
      console.error("❌ Failed to delete subtask:", err);
      alert("Failed to delete subtask");
    } finally {
      setLoading(false);
    }
  };


   const handleCreateLabel = async () => {
    if (!newLabelName.trim()) {
      alert("Please enter a label name");
      return;
    }

    setLoading(true);

    try {
      console.log("📤 Creating label:", newLabelName);

      await createLabel(newLabelName.trim(), newLabelColor);

      console.log("✅ Label created");
      setNewLabelName("");
      setNewLabelColor(LABEL_COLOR_OPTIONS[0].value);
      setShowLabelCreator(false);
    } catch (err) {
      console.error("❌ Failed to create label:", err);
      alert("Failed to create label");
    } finally {
      setLoading(false);
    }
  };

   const handleDeleteLabel = async (labelId: string) => {
    if (!confirm("Delete this label?")) return;

    setLoading(true);

    try {
      console.log("📤 Deleting label:", labelId);

      await deleteLabel(labelId);

      console.log("✅ Label deleted");

      // Clear selection if deleted label was selected
      if (labelId === labelId) {
        setLabelId("");
      }
    } catch (err) {
      console.error("❌ Failed to delete label:", err);
      alert("Failed to delete label");
    } finally {
      setLoading(false);
    }
  };

  const statuses: { value: TaskStatus; label: string }[] = [
    { value: "todo", label: "To Do" },
    { value: "in-progress", label: "In Progress" },
    { value: "review", label: "Review" },
    { value: "completed", label: "Done" },
  ];

  const priorities = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ];

return (
  <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-xl">
            {editTask ? "Edit Task" : "Create New Task"}
          </DialogTitle>
        </DialogHeader>

        {editTask && (
          <div className="flex gap-1 px-6 pt-2 border-b">
            {(["details", "subtasks", "comments", "timeline"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 text-sm capitalize transition-colors ${
                    activeTab === tab
                      ? "border-b-2 border-primary text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                  {tab === "subtasks" && editTask.subtask && (
                    <span className="ml-1 text-xs">
                      (
                      {editTask.subtask.filter((s) => s.completed).length}/
                      {editTask.subtask.length})
                    </span>
                  )}
                  {tab === "comments" && editTask.comments && (
                    <span className="ml-1 text-xs">
                      ({editTask.comments.length})
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        )}

        <ScrollArea className="max-h-[60vh] px-6 pb-4">
          {/* Details Tab */}
          {activeTab === "details" && (
            <div className="space-y-4 py-4">
              {/* Title */}
              <div className="space-y-1.5">
                <UILabel className="text-sm font-medium">Task Name *</UILabel>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task name..."
                  disabled={loading || !editTask}
                />
              </div>

                <div className="space-y-1.5">
                <UILabel className="text-sm font-medium">Description</UILabel>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe the task..."
                  disabled={loading || !editTask}
                />
              </div>

               <div className="space-y-1.5">
                <UILabel className="text-sm font-medium">Status</UILabel>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStatus(s.value)}
                      className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        status === s.value
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:bg-muted"
                      }`}
                      disabled={loading || !editTask}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

               <div className="space-y-1.5">
                <UILabel className="text-sm font-medium flex items-center gap-1.5">
                  <UserIcon className="h-4 w-4" /> Assign To
                </UILabel>
                <select
                  value={assignedToId}
                  onChange={(e) => setAssignedToId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={loading || !editTask}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <UILabel className="text-sm font-medium">Priority</UILabel>
                <div className="flex gap-2">
                  {priorities.map((p) => (
                    <button
                      key={p.value}
                      onClick={() =>
                        setPriority(p.value as "low" | "medium" | "high")
                      }
                      className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        priority === p.value
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:bg-muted"
                      }`}
                      disabled={loading || !editTask}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

               <div className="space-y-1.5">
                <UILabel className="text-sm font-medium flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Due Date
                </UILabel>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={loading || !editTask}
                />
              </div>

              <div className="space-y-1.5">
                <UILabel className="text-sm font-medium flex items-center gap-1.5">
                  <Tag className="h-4 w-4" /> Label
                </UILabel>
                <select
                  value={labelId}
                  onChange={(e) => setLabelId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={loading || !editTask}
                >
                  <option value="">No Label</option>
                  {allLabels.map((label) => (
                    <option key={label.id} value={label.id}>
                      {label.name}
                    </option>
                  ))}
                </select>

                {/* Label Creator */}
                <div className="mt-3 space-y-2">
                  <button
                    onClick={() =>
                      setShowLabelCreator(!showLabelCreator)
                    }
                    className="px-3 py-1.5 text-xs rounded-full border border-dashed border-border hover:bg-muted flex items-center gap-1"
                    disabled={loading}
                  >
                    <Plus className="h-3 w-3" /> New Label
                  </button>

                  {showLabelCreator && (
                    <div className="p-3 rounded-lg border border-border bg-muted/30 space-y-3">
                      <div className="space-y-1.5">
                        <UILabel className="text-xs font-medium">
                          Label Name
                        </UILabel>
                        <Input
                          value={newLabelName}
                          onChange={(e) => setNewLabelName(e.target.value)}
                          placeholder="e.g. Urgent, Backend..."
                          className="text-sm"
                          disabled={loading}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleCreateLabel()
                          }
                        />
                      </div>

                      <div className="space-y-1.5">
                        <UILabel className="text-xs font-medium flex items-center gap-1">
                          <Palette className="h-3 w-3" /> Color
                        </UILabel>
                        <div className="flex flex-wrap gap-2">
                          {LABEL_COLOR_OPTIONS.map((c) => (
                            <button
                              key={c.value}
                              onClick={() => setNewLabelColor(c.value)}
                              className={`h-6 w-6 rounded-full ${c.value} transition-all ${
                                newLabelColor === c.value
                                  ? "ring-2 ring-ring ring-offset-2"
                                  : "hover:scale-105"
                              }`}
                              title={c.name}
                              disabled={loading}
                            />
                          ))}
                        </div>
                      </div>

                        {newLabelName.trim() && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Preview:
                          </span>
                          <span
                            className={`${newLabelColor} text-white text-xs px-2.5 py-1 rounded-full`}
                          >
                            {newLabelName.trim()}
                          </span>
                        </div>
                      )}
                        <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShowLabelCreator(false);
                            setNewLabelName("");
                          }}
                          disabled={loading}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleCreateLabel}
                          disabled={loading}
                        >
                          <Plus className="h-3 w-3 mr-1" /> Create
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
    {activeTab === "comments" && editTask && (
            <div className="space-y-4 py-4">
              {editTask.comments && editTask.comments.length > 0 && (
                <div className="space-y-3 max-h-[40vh] overflow-y-auto">
                  {editTask.comments.map((c) => (
                    <div
                      key={c.id}
                      className="flex gap-3 p-3 bg-muted rounded"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                        {c.commentor?.name[0] || "?"}
                      </div>
                      <div className="flex-1">
                        {editingCommentId === c.id ? (
                          <div className="space-y-2">
                            <Textarea
                              value={editingCommentText}
                              onChange={(e) =>
                                setEditingCommentText(e.target.value)
                              }
                              rows={2}
                              disabled={loading}
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleUpdateComment(c.id)
                                }
                                disabled={loading}
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingCommentId(null);
                                  setEditingCommentText("");
                                }}
                                disabled={loading}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-sm font-medium">
                                {c.commentor?.name || "Unknown"}
                              </p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setEditingCommentId(c.id);
                                    setEditingCommentText(c.text);
                                  }}
                                  disabled={loading}
                                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteComment(c.id)
                                  }
                                  disabled={loading}
                                  className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {c.text}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(c.createdAt).toLocaleString()}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(!editTask.comments || editTask.comments.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No comments yet
                </p>
              )}

              <div className="flex gap-2">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  disabled={loading}
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleAddComment()
                  }
                />
                <Button
                  size="sm"
                  onClick={handleAddComment}
                  disabled={loading || !newComment.trim()}
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Timeline Tab */}
          {activeTab === "timeline" && editTask && (
            <div className="space-y-3 py-4 max-h-[40vh] overflow-y-auto">
              {editTask.timeline && editTask.timeline.length > 0 ? (
                editTask.timeline.map((event) => (
                  <div key={event.id} className="flex gap-3 items-start">
                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">
                          {event.currentUser?.name || "Unknown"}
                        </span>{" "}
                        {event.action}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(event.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No activity yet
                </p>
              )}
            </div>
          )}
        </ScrollArea>

          <DialogFooter className="px-6 pb-6 pt-4 border-t">
          {editTask && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="mr-auto"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          {editTask && (
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
)
}
}
