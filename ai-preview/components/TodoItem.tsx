"use client";
import { Button } from "@/components/ui/button";
import LucideTrash2Icon from "lucide-react/icons/trash-2";
import LucideCheckCircleIcon from "lucide-react/icons/check-circle";
import { useState } from "react";

interface TodoItemProps {
  task: { id: number; text: string; completed: boolean };
  onToggleComplete: (id: number) => void;
  onDeleteTask: (id: number) => void;
}

export default function TodoItem({
  task,
  onToggleComplete,
  onDeleteTask,
}: TodoItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="flex items-center justify-between p-2 rounded-lg shadow-md hover:bg-background/80 transition duration-300">
      <Button
        variant={task.completed ? "outline" : "default"}
        onClick={() => onToggleComplete(task.id)}
        aria-label={`Mark ${task.text} as ${
          task.completed ? "incomplete" : "complete"
        }`}
      >
        {task.completed && (
          <LucideCheckCircleIcon className="mr-2" />
        )}
        {task.text}
      </Button>

      <button
        onClick={() => onDeleteTask(task.id)}
        aria-label={`Delete ${task.text}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="opacity-0 hover:opacity-100 transition duration-300"
      >
        {isHovered && <LucideTrash2Icon />}
      </button>
    </div>
  );
}