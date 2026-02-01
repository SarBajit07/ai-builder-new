"use client";
import AddTodoForm from '@/components/AddTodoForm';
import FilterButtons from '@/components/FilterButtons';
import TodoItem from '@/components/TodoItem';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

const initialTasks: Task[] = [
  { id: 1, text: 'Task 1', completed: false },
  { id: 2, text: 'Task 2', completed: true }
];

export default function Home() {
  const searchParams = useSearchParams();
  const filterStatus = searchParams.get('filter') || 'all';

  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleAddTask = (newTask: string) => {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask, completed: false }]);
  };

  const handleToggleComplete = (id: number) => {
    setTasks(
      tasks.map((task) => (
        task.id === id ? { ...task, completed: !task.completed } : task
      ))
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return !task.completed;
    if (filterStatus === 'completed') return task.completed;
    return false;
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-xl font-bold mb-8">Todo List</h1>
      <AddTodoForm onAddTask={handleAddTask} />
      <FilterButtons filterStatus={filterStatus} setFilter={(status) => searchParams.set('filter', status)} />
      <ul className="mt-4">
        {filteredTasks.map((task) => (
          <li key={task.id}>
            <TodoItem
              task={task}
              onToggleComplete={handleToggleComplete}
              onDeleteTask={handleDeleteTask}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}