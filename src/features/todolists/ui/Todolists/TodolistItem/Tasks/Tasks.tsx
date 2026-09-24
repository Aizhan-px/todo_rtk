import { TaskStatus } from "@/common/enums"
import { useGetTasksQuery, useReorderTaskMutation } from "@/features/todolists/api/tasksApi"
import List from "@mui/material/List"
import { TaskItem } from "./TaskItem/TaskItem"
import { TasksSkeleton } from "@/features/todolists/ui/Todolists/TodolistItem/Tasks/TasksSkeleton/TasksSkeleton.tsx"
import { DomainTodolist } from "@/features/todolists/lib/types"
import { useState } from "react"
import { TasksPagination } from "@/features/todolists/ui/Todolists/TodolistItem/Tasks/TasksPagination/TasksPagination.tsx"
import { PAGE_SIZE } from "@/common/constants"

import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable"

type Props = {
  todolist: DomainTodolist
}

export const Tasks = ({ todolist }: Props) => {
  const { id, filter } = todolist

  const [page, setPage] = useState(1)

  const { data, isLoading } = useGetTasksQuery({ todolistId: id, params: { page } }, { refetchOnReconnect: true })

  const [reorderTask] = useReorderTaskMutation()

  let filteredTasks = data?.items ?? []
  if (filter === "active") {
    filteredTasks = filteredTasks?.filter((task) => task.status === TaskStatus.New)
  }
  if (filter === "completed") {
    filteredTasks = filteredTasks?.filter((task) => task.status === TaskStatus.Completed)
  }

  if (isLoading) {
    return <TasksSkeleton />
  }
  // Оригинальный массив из кэша
  const tasksItems = data?.items || []
  // Обработчик окончания перетаскивания
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    // Находим индексы элементов внутри текущего отображаемого списка
    const oldIndex = tasksItems.findIndex((t) => t.id === active.id)
    const newIndex = tasksItems.findIndex((t) => t.id === over.id)

    if (oldIndex !== -1 && newIndex !== -1) {
      // 1. Получаем новый отсортированный массив тасок
      const sortedItems = arrayMove(tasksItems, oldIndex, newIndex)

      // 2. Вычисляем элемент, ПОСЛЕ которого встанет наша таска (требование API)
      const targetIndex = sortedItems.findIndex((t) => t.id === active.id)
      const putAfterItemId = targetIndex === 0 ? null : sortedItems[targetIndex - 1].id

      // 3. Вызываем мутацию, передаем данные для оптимистичного обновления кэша
      reorderTask({
        todolistId: id,
        taskId: active.id as string,
        putAfterItemId,
        page,
        sortedItems, // передаем новый массив, чтобы onQueryStarted применил его мгновенно
      })
    }
  }
  const isDragDisabled = filter !== "all" // отключаем drag, если включен фильтр

  return (
    <>
      {filteredTasks?.length === 0 ? (
        <p>Тасок нет</p>
      ) : (
        <>
          {/* Оборачиваем список в контекст dnd-kit */}
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={filteredTasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
              disabled={isDragDisabled} // блокируем dnd при фильтрах
            >
              <List>
                {filteredTasks?.map((task) => (
                  <TaskItem key={task.id} task={task} todolist={todolist} />
                ))}
              </List>
            </SortableContext>
          </DndContext>

          {data && data.totalCount > PAGE_SIZE && (
            <TasksPagination totalCount={data?.totalCount || 0} page={page} setPage={setPage} />
          )}
        </>
      )}
    </>
  )
}
