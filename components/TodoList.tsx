
import React, { useState } from 'react';
import { ListChecks, Plus, Trash2, Clock, CheckCircle2, Circle } from 'lucide-react';

interface TodoItem {
  id: string;
  task: string;
  time: string;
  completed: boolean;
}

const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>([
    { id: '1', task: 'Revise Science Notes', time: '10:00 AM', completed: false },
    { id: '2', task: 'Formula Practice', time: '02:00 PM', completed: true },
  ]);
  const [newTask, setNewTask] = useState('');
  const [newTime, setNewTime] = useState('');

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask) return;
    const item: TodoItem = {
      id: Date.now().toString(),
      task: newTask,
      time: newTime || 'Anytime',
      completed: false
    };
    setTodos([...todos, item]);
    setNewTask('');
    setNewTime('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-3xl p-6 border border-emerald-100 shadow-xl hover-blink transition-all h-full">
      <div className="flex items-center gap-3 mb-6 text-emerald-900">
        <div className="p-2 bg-emerald-100 rounded-xl"><ListChecks /></div>
        <h3 className="text-xl font-bold">Your Time Table</h3>
      </div>

      <form onSubmit={addTodo} className="space-y-3 mb-6">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="What needs to be done?"
          className="w-full px-4 py-3 bg-emerald-50/50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
        />
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Clock className="absolute left-3 top-2.5 text-emerald-400" size={16} />
            <input
              type="text"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="Set time (e.g. 10 AM)"
              className="w-full pl-9 pr-4 py-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors font-bold text-sm shadow-md"
          >
            Add More
          </button>
        </div>
      </form>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {todos.length === 0 ? (
          <div className="text-center py-8 text-emerald-600/50 italic text-sm">Your schedule is clear!</div>
        ) : (
          todos.map(todo => (
            <div 
              key={todo.id}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                todo.completed 
                ? 'bg-slate-50 border-slate-100 opacity-60' 
                : 'bg-white border-emerald-50 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <button onClick={() => toggleTodo(todo.id)} className="text-emerald-500 hover:scale-110 transition-transform">
                  {todo.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </button>
                <div>
                  <p className={`font-semibold text-sm ${todo.completed ? 'line-through' : 'text-emerald-900'}`}>
                    {todo.task}
                  </p>
                  <p className="text-xs text-emerald-500 flex items-center gap-1">
                    <Clock size={12} /> {todo.time}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => deleteTodo(todo.id)}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TodoList;
