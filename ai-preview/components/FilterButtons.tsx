"use client";
import LucideCircleIcon from 'lucide-react/icons/circle';
import { useState } from 'react';

interface FilterButtonsProps {
  filterStatus: string;
  setFilter: (status: string) => void;
}

export default function FilterButtons({ filterStatus, setFilter }: FilterButtonsProps) {
  const handleSetFilter = (status: string) => () => {
    setFilter(status);
  };

  return (
    <div className="flex space-x-4">
      <button
        onClick={handleSetFilter('all')}
        aria-label="Show all tasks"
        className={`p-2 rounded-full shadow-md hover:bg-background/80 transition duration-300 ${filterStatus === 'all' && 'bg-primary text-white'}`}
      >
        <LucideCircleIcon /> All
      </button>
      <button
        onClick={handleSetFilter('active')}
        aria-label="Show active tasks"
        className={`p-2 rounded-full shadow-md hover:bg-background/80 transition duration-300 ${filterStatus === 'active' && 'bg-primary text-white'}`}
      >
        <LucideCircleIcon /> Active
      </button>
      <button
        onClick={handleSetFilter('completed')}
        aria-label="Show completed tasks"
        className={`p-2 rounded-full shadow-md hover:bg-background/80 transition duration-300 ${filterStatus === 'completed' && 'bg-primary text-white'}`}
      >
        <LucideCircleIcon /> Completed
      </button>
    </div>
  );
}