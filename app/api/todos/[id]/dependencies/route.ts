import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Get dependencies for a todo
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const todoId = parseInt(params.id);
    const todo = await prisma.todo.findUnique({
      where: { id: todoId },
      include: {
        dependencies: true,
        dependents: true,
      },
    });

    if (!todo) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({
      dependencies: todo.dependencies,
      dependents: todo.dependents,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching dependencies' }, { status: 500 });
  }
}

// Add a dependency
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const todoId = parseInt(params.id);
    const { dependencyId } = await request.json();

    if (todoId === dependencyId) {
      return NextResponse.json({ error: 'Cannot depend on itself' }, { status: 400 });
    }

    // Check for circular dependencies
    if (await hasCircularDependency(todoId, dependencyId)) {
      return NextResponse.json({ error: 'Would create circular dependency' }, { status: 400 });
    }

    const updatedTodo = await prisma.todo.update({
      where: { id: todoId },
      data: {
        dependencies: {
          connect: { id: dependencyId },
        },
      },
      include: {
        dependencies: true,
        dependents: true,
      },
    });

    return NextResponse.json(updatedTodo);
  } catch (error) {
    return NextResponse.json({ error: 'Error adding dependency' }, { status: 500 });
  }
}

// Helper function to check for circular dependencies
async function hasCircularDependency(todoId: number, newDependencyId: number): Promise<boolean> {
  const visited = new Set<number>();
  
  async function dfs(currentId: number): Promise<boolean> {
    if (currentId === todoId) return true;
    if (visited.has(currentId)) return false;
    
    visited.add(currentId);
    
    const todo = await prisma.todo.findUnique({
      where: { id: currentId },
      include: { dependencies: true },
    });
    
    if (!todo) return false;
    
    for (const dep of todo.dependencies) {
      if (await dfs(dep.id)) return true;
    }
    
    return false;
  }
  
  return dfs(newDependencyId);
}