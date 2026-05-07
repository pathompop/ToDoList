type Todo = {
    id: number
    title: string
    completed: boolean
}

export let todos: Todo[] = []
export let nextId = 1

export const addTodo = (title: string): Todo => {
    const todo = { id: nextId++, title, completed: false }
    todos.push(todo)
    return todo
}

export const toggleTodo = (id: number, completed: boolean) => {
    const todo = todos.find(t => t.id === id)
    if (todo) todo.completed = completed
    return todo
}

export const deleteTodo = (id: number) => {
    todos = todos.filter(t => t.id !== id)
}