import { useGetTodolistsQuery, useReorderTodolistMutation } from "@/features/todolists/api/todolistsApi"
import Grid from "@mui/material/Grid"
import Paper from "@mui/material/Paper"
import { TodolistItem } from "./TodolistItem/TodolistItem"
import Box from "@mui/material/Box"
//import { containerSx } from "@/common/styles"
import { TodolistSkeleton } from "@/features/todolists/ui/Todolists/TodolistSkeleton/TodolistSkeleton.tsx"
import DragHandleIcon from "@mui/icons-material/DragHandle"
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable"
import IconButton from "@mui/material/IconButton"
import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
//
// // 2. Главный компонент
// export const Todolists = () => {
//   const { data: todolists, isLoading } = useGetTodolistsQuery()
//
//   if (isLoading) {
//     return (
//       <Box sx={containerSx} style={{ gap: "30px" }}>
//         {Array(3)
//           .fill(null)
//           .map((_, id) => (
//             <TodolistSkeleton key={id} />
//           ))}
//       </Box>
//     )
//   }
//   return (
//     <>
//       {todolists?.map((todolist) => (
//         <Grid key={todolist.id}>
//           <Paper sx={{ p: "30px" }}>
//             <TodolistItem todolist={todolist} />
//           </Paper>
//         </Grid>
//       ))}
//     </>
//   )
// }

// 1. Создаем маленький внутренний компонент-обертку для поддержки Sortable
const SortableTodolist = ({ todolist }: { todolist: any }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: todolist.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    height: "100%",
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Grid>
        <Paper sx={{ p: "30px", position: "relative" }}>
          {/* Иконка-ручка для перетаскивания самого ТУДУЛИСТА */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1, color: "text.secondary" }}>
            <IconButton
              size="small"
              {...attributes}
              {...listeners}
              sx={{ cursor: "grab", width: "100%", borderRadius: "4px" }}
            >
              <DragHandleIcon fontSize="small" />
            </IconButton>
          </Box>

          <TodolistItem todolist={todolist} />
        </Paper>
      </Grid>
    </div>
  )
}

// 2. Главный компонент
export const Todolists = () => {
  const { data: todolists = [], isLoading } = useGetTodolistsQuery()
  const [reorderTodolist] = useReorderTodolistMutation()

  if (isLoading) {
    return (
      <Box style={{ display: "flex", gap: "30px", padding: "20px" }}>
        {Array(3)
          .fill(null)
          .map((_, id) => (
            <TodolistSkeleton key={id} />
          ))}
      </Box>
    )
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = todolists.findIndex((t) => t.id === active.id)
    const newIndex = todolists.findIndex((t) => t.id === over.id)

    if (oldIndex !== -1 && newIndex !== -1) {
      // Создаем наш отсортированный массив тудулистов на клиенте
      const sortedTodolists = arrayMove(todolists, oldIndex, newIndex)

      // Вычисляем putAfterItemId для Самурайского API
      const targetIndex = sortedTodolists.findIndex((t) => t.id === active.id)
      const putAfterItemId = targetIndex === 0 ? null : sortedTodolists[targetIndex - 1].id

      // Запускаем мутацию
      reorderTodolist({
        todolistId: active.id as string,
        putAfterItemId,
        sortedTodolists,
      })
    }
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      {/* Используем горизонтальную стратегию, так как тудулисты обычно стоят в ряд */}
      <SortableContext items={todolists.map((t) => t.id)} strategy={horizontalListSortingStrategy}>
        <Grid
          container
          spacing={3}
          style={{ flexWrap: "nowrap", overflowX: "auto", padding: "20px", alignItems: "flex-start" }}
        >
          {todolists.map((todolist) => (
            <SortableTodolist key={todolist.id} todolist={todolist} />
          ))}
        </Grid>
      </SortableContext>
    </DndContext>
  )
}
