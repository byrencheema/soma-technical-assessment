"use client"
import { useState } from 'react';
import { Todo } from '@prisma/client';

interface ExtendedTodo extends Todo {
  dependencies: Todo[];
  dependents: Todo[];
}

interface DependencyManagerProps {
  todo: ExtendedTodo;
  allTodos: ExtendedTodo[];
  onUpdate: () => void;
}

export default function DependencyManager({ todo, allTodos, onUpdate }: DependencyManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDependency, setSelectedDependency] = useState('');

  const availableDependencies = allTodos.filter(t => 
    t.id !== todo.id && 
    !todo.dependencies.some(dep => dep.id === t.id)
  );

  const addDependency = async () => {
    if (!selectedDependency) return;
    
    try {
      const response = await fetch(`/api/todos/${todo.id}/dependencies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dependencyId: parseInt(selectedDependency) }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || 'Failed to add dependency');
        return;
      }

      setSelectedDependency('');
      onUpdate();
    } catch (error) {
      console.error('Failed to add dependency:', error);
    }
  };

  const removeDependency = async (depId: number) => {
    try {
      await fetch(`/api/todos/${todo.id}/dependencies/${depId}`, {
        method: 'DELETE',
      });
      onUpdate();
    } catch (error) {
      console.error('Failed to remove dependency:', error);
    }
  };

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-sm text-blue-600 hover:text-blue-800"
      >
        Dependencies ({todo.dependencies.length})
      </button>
      
      {isOpen && (
        <div className="mt-2 p-3 bg-gray-50 rounded">
          <div className="mb-2">
            <h4 className="text-sm font-semibold text-black">Current Dependencies:</h4>
            {todo.dependencies.length === 0 ? (
              <p className="text-sm text-black">No dependencies</p>
            ) : (
              <ul className="text-sm text-black">
                {todo.dependencies.map(dep => (
                  <li key={dep.id} className="flex justify-between items-center">
                    <span className="text-black">{dep.title}</span>
                    <button
                      onClick={() => removeDependency(dep.id)}
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {availableDependencies.length > 0 && (
            <div className="mt-3">
              <select
                value={selectedDependency}
                onChange={(e) => setSelectedDependency(e.target.value)}
                className="text-sm p-1 border rounded text-black"
              >
                <option value="">Select dependency...</option>
                {availableDependencies.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
              <button
                onClick={addDependency}
                className="ml-2 text-sm bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
              >
                Add
              </button>
            </div>
          )}
          
          {todo.dependents.length > 0 && (
            <div className="mt-3">
              <h4 className="text-sm font-semibold text-black">Tasks that depend on this:</h4>
              <ul className="text-sm text-black">
                {todo.dependents.map(dep => (
                  <li key={dep.id}>• {dep.title}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}