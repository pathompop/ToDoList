'use client'

import React from 'react'

// กำหนดประเภทของ todo item
type todo = {
    id: number,
    title: string,
    completed: boolean
}

// กำหนดประเภทของ props ที่จะรับเข้ามา
type props = {
    todo: todo
    onToggle: (id: number, completed: boolean) => void
    onDelete: (id: number) => void
}

const ToDoItem = ({ todo, onToggle, onDelete }: props) => {
    return (
        <div className="flex items-center justify-between mb-2 bg-gray-500 ">

            <div className={`flex items-center flex-1 p-4 rounded-l-lg border-2 transition-all
                ${todo.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'bg-white border-gray-300 text-gray-800'
                }`}
                >
                <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => onToggle(todo.id, !todo.completed)}
                        className='hidden'
                    />


                        <span className='mr-3 text-xl'>
                            {todo.completed ? '✓' : '○'}
                        </span>

                        <span className='text-2xl' style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
                            {todo.title}
                        </span>
                </label>
            </div>

            <button className='p-5 cursor-pointer hover:bg-rose-600' 
                    onClick={() => onDelete(todo.id)}>
                X
            </button>

        </div>
    )
}

export default ToDoItem
