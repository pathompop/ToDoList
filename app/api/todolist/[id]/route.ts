import { NextRequest, NextResponse } from 'next/server'
import { toggleTodo, deleteTodo } from '../store'

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
    ) {
    const { id } = await params
    const { completed } = await req.json()

    const todo = toggleTodo(Number(id), completed)
    if (!todo) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(todo)
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
    ) {
    const { id } = await params
    deleteTodo(Number(id))
    return NextResponse.json({ message: 'Deleted' })
}