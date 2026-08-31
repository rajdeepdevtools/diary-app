import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Square, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { Card } from '../ui';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export const TodoWidget: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTodos = localStorage.getItem('dairy_todos');
    if (savedTodos) {
      try {
        setTodos(JSON.parse(savedTodos));
      } catch (e) {
        console.error('Failed to load todos');
      }
    } else {
      const defaultTodos: Todo[] = [
        { id: '1', text: 'Collect payment from Rahul Kumar', completed: false },
        { id: '2', text: 'Add milk entry for CUST-0025', completed: false },
        { id: '3', text: 'Create invoice for August', completed: false },
        { id: '4', text: 'Pay electricity bill', completed: false },
        { id: '5', text: 'Transport expense receipt', completed: false },
      ];
      setTodos(defaultTodos);
      localStorage.setItem('dairy_todos', JSON.stringify(defaultTodos));
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('dairy_todos', JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newTodo: Todo = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      completed: false
    };
    
    setTodos([...todos, newTodo]);
    setInputValue('');
    setShowInput(false);
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  if (!isLoaded) return null;

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">Today's Todo</h3>
        <Link href="/settings" className="text-xs font-semibold text-blue-600 hover:text-blue-750">View All</Link>
      </div>

      <div className="flex-grow flex flex-col justify-center">
        <div className="overflow-y-auto max-h-[220px] scrollbar-hide py-1 space-y-2.5">
          {todos.map((todo) => (
            <div 
              key={todo.id} 
              className="group flex items-start justify-between gap-3 p-1 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 rounded-md transition-colors"
            >
              <div className="flex items-start gap-2.5 cursor-pointer" onClick={() => toggleTodo(todo.id)}>
                <button 
                  type="button"
                  className="mt-0.5 flex-shrink-0 text-zinc-400 hover:text-blue-600 transition-colors"
                >
                  {todo.completed ? (
                    <CheckSquare className="w-4.5 h-4.5 text-blue-600 fill-blue-500/10" />
                  ) : (
                    <Square className="w-4.5 h-4.5 text-zinc-300 dark:text-zinc-700" />
                  )}
                </button>
                <span className={`text-xs font-medium leading-tight pt-0.5 transition-all ${
                  todo.completed 
                    ? 'text-zinc-400 line-through' 
                    : 'text-zinc-700 dark:text-zinc-200'
                }`}>
                  {todo.text}
                </span>
              </div>
              <button 
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-1 text-zinc-400 hover:text-red-655 hover:bg-red-55 dark:hover:bg-red-900/20 rounded transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {showInput && (
            <form onSubmit={handleAdd} className="relative mt-2 border border-zinc-150 dark:border-zinc-800 rounded-lg p-1.5 bg-zinc-50/50 dark:bg-zinc-950/20 flex gap-2">
              <input 
                type="text" 
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter new task..." 
                className="flex-1 bg-transparent border-none text-xs outline-none text-zinc-850 dark:text-white placeholder:text-zinc-405 font-medium"
              />
              <button 
                type="submit" 
                disabled={!inputValue.trim()}
                className="p-1 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 text-center flex-shrink-0">
        {!showInput && (
          <button
            onClick={() => setShowInput(true)}
            className="inline-flex items-center justify-center gap-1.5 text-blue-650 hover:text-blue-755 text-xs font-semibold hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Todo</span>
          </button>
        )}
      </div>
    </Card>
  );
};
