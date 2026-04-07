import {type TaskCard } from '../store/atom';
import { Calendar, Trash2, MessageSquare, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import {
    DropdownMenu, DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";


interface KanbanBoardProps {
  boardId: string;
}
interface TaskCardProps{
    task: TaskCard;
    onEdit:( task: TaskCard) => void;
    onDelete: (taskId: string) => void;


}

function TaskComponent({task, onEdit, onDelete}: TaskCardProps) {
    const [isHovering, setIsHovering] = useState(false);

    const completedSubtasks = task.subtask.filter((st)=> st.completed).length;
    const hasSubtasks = task.subtask.length > 0;

    const formatDueDate = (dateString: string) => {
        const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    }

    const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // ✅ Get priority label
  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "high priority";
      case "medium":
        return "medium priority";
      case "low":
        return "low priority";
      default:
        return priority;
    }
  };

    

    return (
   <div
    draggable
      onDragStart={(e) => {
        e.dataTransfer?.setData("taskId", task.id);
        e.dataTransfer!.effectAllowed = "move";
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onClick={() => onEdit(task)}
      className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-gray-300">

        <div className="flex items-start justify-between mb-2 gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-gray-900 leading-snug break-words">
            {task.title}
          </h4>
        </div>

        {/* Delete Button - Hidden until hover */}
        {isHovering && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm(`Delete task "${task.title}"?`)) {
                onDelete(task.id);
              }
            }}
            className="text-gray-400 hover:text-red-600 transition-colors shrink-0"
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
{task.priority && (
        <div className="mb-2">
          <span
            className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${getPriorityColor(task.priority)}`}
          >
            {getPriorityLabel(task.priority)}
          </span>
        </div>
      )}
      {task.label && (
        <div className="mb-2">
          <span
            className={`inline-block ${task.label.color} text-white text-xs font-semibold px-2 py-0.5 rounded`}
          >
            {task.label.name}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-gray-400" />
              <span>{formatDueDate(task.dueDate)}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasSubtasks && (
            <span className="flex items-center gap-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-gray-400" />
              {completedSubtasks}/{task.subtask.length}
            </span>
          )}

          {task.comments && task.comments.length > 0 && (
            <span className="flex items-center gap-0.5">
              <MessageSquare className="h-3.5 w-3.5 text-gray-400" />
              {task.comments.length}
            </span>
          )}
        </div>
      </div>
       {task.assignedTo && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-semibold text-white">
            {task.assignedTo.name.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-gray-600">{task.assignedTo.name}</span>
        </div>
      )}

   </div>
    );
}

export default function KanbanBoard({boardId}: KanbanBoardProps){
  
}