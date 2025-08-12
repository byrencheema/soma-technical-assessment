import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Remove a dependency
export async function DELETE(
  request: Request,
  { params }: { params: { id: string; depId: string } }
) {
  try {
    const todoId = parseInt(params.id);
    const dependencyId = parseInt(params.depId);

    const updatedTodo = await prisma.todo.update({
      where: { id: todoId },
      data: {
        dependencies: {
          disconnect: { id: dependencyId },
        },
      },
      include: {
        dependencies: true,
        dependents: true,
      },
    });

    return NextResponse.json(updatedTodo);
  } catch (error) {
    return NextResponse.json({ error: 'Error removing dependency' }, { status: 500 });
  }
}