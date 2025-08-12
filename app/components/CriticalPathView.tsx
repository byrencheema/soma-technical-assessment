"use client"
import { useEffect, useState } from 'react';

interface TodoNode {
  id: number;
  title: string;
  duration: number;
  earlyStart: number;
  earlyFinish: number;
  lateStart: number;
  lateFinish: number;
  slack: number;
  isCritical: boolean;
  dependencies: { id: number }[];
}

interface CriticalPathData {
  todos: TodoNode[];
  criticalPath: number[];
  projectDuration: number;
}

export default function CriticalPathView() {
  const [data, setData] = useState<CriticalPathData | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const fetchCriticalPath = async () => {
    try {
      const response = await fetch('/api/todos/critical-path');
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Failed to fetch critical path:', error);
    }
  };

  useEffect(() => {
    if (isOpen && !data) {
      fetchCriticalPath();
    }
  }, [isOpen, data]);

  const formatDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString();
  };

  return (
    <div className="mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
      >
        {isOpen ? 'Hide' : 'Show'} Critical Path Analysis
      </button>
      
      {isOpen && data && (
        <div className="mt-4 bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-bold mb-4">Critical Path Analysis</h2>
          
          <div className="mb-4">
            <p className="text-black">
              <strong>Project Duration:</strong> {data.projectDuration} days
            </p>
            <p className="text-black">
              <strong>Expected Completion:</strong> {formatDate(data.projectDuration)}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left text-black">Task</th>
                  <th className="px-4 py-2 text-black">Duration</th>
                  <th className="px-4 py-2 text-black">Early Start</th>
                  <th className="px-4 py-2 text-black">Early Finish</th>
                  <th className="px-4 py-2 text-black">Late Start</th>
                  <th className="px-4 py-2 text-black">Late Finish</th>
                  <th className="px-4 py-2 text-black">Slack</th>
                  <th className="px-4 py-2 text-black">Critical</th>
                </tr>
              </thead>
              <tbody>
                {data.todos.map(todo => (
                  <tr 
                    key={todo.id}
                    className={todo.isCritical ? 'bg-red-50' : ''}
                  >
                    <td className="px-4 py-2 border text-black">{todo.title}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.duration}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.earlyStart}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.earlyFinish}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.lateStart}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.lateFinish}</td>
                    <td className="px-4 py-2 border text-center text-black">{todo.slack}</td>
                    <td className="px-4 py-2 border text-center">
                      {todo.isCritical && (
                        <span className="text-red-600 font-bold">✓</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold mb-2">Critical Path:</h3>
            <div className="flex flex-wrap gap-2">
              {data.criticalPath.map((todoId, index) => {
                const todo = data.todos.find(t => t.id === todoId);
                return (
                  <div key={todoId} className="flex items-center">
                    <div className="bg-red-500 text-white px-3 py-1 rounded">
                      {todo?.title}
                    </div>
                    {index < data.criticalPath.length - 1 && (
                      <span className="mx-2">→</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-sm text-black">
            <p><strong>Note:</strong> Tasks highlighted in red are on the critical path. Any delay in these tasks will delay the entire project.</p>
          </div>
        </div>
      )}
    </div>
  );
}