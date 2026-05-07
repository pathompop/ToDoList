import React from 'react'
import ToDoItem from './ToDoItem'

type todo = {
    id: number,
    title: string,
    completed: boolean
}

type props = {
    todos: todo[]
    onToggle: (id: number, completed: boolean) => void
    onDelete: (id: number) => void
}

const ToDoList = ({ todos, onToggle, onDelete }: props) => {
    return (
        <div>
            {todos.map((todo) => (
                <ToDoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}

export default ToDoList
