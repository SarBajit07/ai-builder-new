"use client";
import LucidePlusCircleIcon from 'lucide-react/icons/plus-circle';
import { useState } from 'react';

interface AddTodoFormProps {
  onAddTask: (newTask: string) => void;
}

export default function AddTodoForm({ onAddTask }: AddTodoFormProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onAddTask(inputValue);
    setInputValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center">
      <button type="submit" aria-label="Add new task" className="bg-background/80 hover:bg-background transition duration-300 rounded-full p-2 mr-4 shadow-md">
        <LucidePlusCircleIcon /> Add
      </button>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Add a new task..."
        className="flex-1 border-none outline-none bg-background/80 rounded-lg px-4 py-2 shadow-md focus:ring-2 ring-primary transition duration-300"
      />
    </form>
  );
}