"use client"
import { Todo } from '@prisma/client';
import { useState, useEffect } from 'react';
import DependencyManager from './components/DependencyManager';
import CriticalPathView from './components/CriticalPathView';

interface ExtendedTodo extends Todo {
  dependencies: Todo[];
  dependents: Todo[];
}

export default function Home() {
  const [newTodo, setNewTodo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [todos, setTodos] = useState<ExtendedTodo[]>([]);

  useEffect(() => {
    fetchTodos();
    // Poll for image updates every 3 seconds
    const interval = setInterval(fetchTodos, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await fetch('/api/todos');
      const data = await res.json();
      setTodos(data);
    } catch (error) {
      console.error('Failed to fetch todos:', error);
    }
  };

  const handleAddTodo = async () => {
    if (!newTodo.trim()) return;
    try {
      await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTodo, dueDate: dueDate || null }),
      });
      setNewTodo('');
      setDueDate('');
      fetchTodos();
    } catch (error) {
      console.error('Failed to add todo:', error);
    }
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const formatDate = (date: string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  const handleDeleteTodo = async (id:any) => {
    try {
      await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });
      fetchTodos();
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-500 to-red-500 flex flex-col items-center p-4">
      <div className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold text-center text-white mb-8">Things To Do App</h1>
        <CriticalPathView />
        <div className="flex mb-6">
          <input
            type="text"
            className="flex-grow p-3 rounded-l-full focus:outline-none text-black"
            placeholder="Add a new todo"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
          
          />
          <input
            type="date"
            className="p-3 focus:outline-none text-black"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <button
            onClick={handleAddTodo}
            className="bg-white text-indigo-600 p-3 rounded-r-full hover:bg-gray-100 transition duration-300"
          >
            Add
          </button>
        </div>
        <ul>
          {todos.map((todo: ExtendedTodo) => (
            <li
              key={todo.id}
              className="flex items-center bg-white bg-opacity-90 p-4 mb-4 rounded-lg shadow-lg"
            >
              {todo.imageUrl && (
                <img 
                  src={todo.imageUrl} 
                  alt={todo.title}
                  className="w-16 h-16 object-cover rounded mr-4"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              {!todo.imageUrl && (
                <div className="w-16 h-16 bg-gray-200 rounded mr-4 flex items-center justify-center">
                  <span className="text-black text-xs">Loading...</span>
                </div>
              )}
              <div className="flex-grow">
                <span className="text-black">{todo.title}</span>
                {todo.dueDate && (
                  <span className={`ml-4 text-sm ${isOverdue(todo.dueDate) ? 'text-red-500 font-semibold' : 'text-black'}`}>
                    Due: {formatDate(todo.dueDate)}
                  </span>
                )}
                <DependencyManager 
                  todo={todo} 
                  allTodos={todos} 
                  onUpdate={fetchTodos}
                />
              </div>
              <button
                onClick={() => handleDeleteTodo(todo.id)}
                className="text-red-500 hover:text-red-700 transition duration-300"
              >
                {/* Delete Icon */}
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
