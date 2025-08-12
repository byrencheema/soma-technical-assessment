import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface TodoWithDates {
  id: number;
  title: string;
  duration: number;
  createdAt: Date;
  dependencies: { id: number }[];
  earlyStart?: number;
  earlyFinish?: number;
  lateStart?: number;
  lateFinish?: number;
  slack?: number;
  isCritical?: boolean;
}

export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      include: {
        dependencies: true,
        dependents: true,
      },
    });

    const todoMap = new Map<number, TodoWithDates>();
    todos.forEach(todo => {
      todoMap.set(todo.id, {
        ...todo,
        earlyStart: 0,
        earlyFinish: 0,
        lateStart: Infinity,
        lateFinish: Infinity,
        slack: 0,
        isCritical: false,
      });
    });

    // Forward pass - calculate early start and early finish
    const visited = new Set<number>();
    const calculateEarlyDates = (todoId: number): number => {
      if (visited.has(todoId)) return todoMap.get(todoId)!.earlyFinish!;
      visited.add(todoId);

      const todo = todoMap.get(todoId)!;
      
      if (todo.dependencies.length === 0) {
        todo.earlyStart = 0;
      } else {
        todo.earlyStart = Math.max(
          ...todo.dependencies.map(dep => calculateEarlyDates(dep.id))
        );
      }
      
      todo.earlyFinish = todo.earlyStart + todo.duration;
      return todo.earlyFinish;
    };

    todos.forEach(todo => calculateEarlyDates(todo.id));

    // Find project duration
    const projectDuration = Math.max(...Array.from(todoMap.values()).map(t => t.earlyFinish!));

    // Backward pass - calculate late start and late finish
    const calculateLateDates = (todoId: number): number => {
      const todo = todoMap.get(todoId)!;
      
      if (todo.lateStart !== Infinity) return todo.lateStart;

      const dependents = todos.filter(t => 
        t.dependencies.some(dep => dep.id === todoId)
      );

      if (dependents.length === 0) {
        todo.lateFinish = projectDuration;
      } else {
        todo.lateFinish = Math.min(
          ...dependents.map(dep => calculateLateDates(dep.id))
        );
      }
      
      todo.lateStart = todo.lateFinish - todo.duration;
      todo.slack = todo.lateStart - todo.earlyStart!;
      todo.isCritical = todo.slack === 0;
      
      return todo.lateStart;
    };

    todos.forEach(todo => calculateLateDates(todo.id));

    // Build critical path
    const criticalPath = Array.from(todoMap.values())
      .filter(todo => todo.isCritical)
      .sort((a, b) => a.earlyStart! - b.earlyStart!);

    return NextResponse.json({
      todos: Array.from(todoMap.values()),
      criticalPath: criticalPath.map(t => t.id),
      projectDuration,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Error calculating critical path' }, { status: 500 });
  }
}