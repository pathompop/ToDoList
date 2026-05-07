"use client";

import { useState } from "react";

type TodoFormProps = {
  onAdd: (text: string) => void;
};

const ToDoForm = ({ onAdd }: TodoFormProps) => {
  const [text, setText] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText("");
  };

  return (
    <section className="mb-4 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4">
      <h2 className="mb-3 text-lg font-semibold text-slate-100">Add Task</h2>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Add a new todo..."
          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Add
        </button>
      </form>
    </section>
  );
};

export default ToDoForm;
