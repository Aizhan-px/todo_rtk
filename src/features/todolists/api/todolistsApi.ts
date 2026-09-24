import { baseApi } from "@/app/baseApi"
import type { BaseResponse } from "@/common/types"
import type { Todolist } from "./todolistsApi.types"
import { DomainTodolist } from "@/features/todolists/lib/types"

export const todolistsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTodolists: build.query<DomainTodolist[], void>({
      query: () => "todo-lists",
      transformResponse: (todolists: Todolist[]): DomainTodolist[] =>
        todolists.map((todolist) => ({ ...todolist, filter: "all", entityStatus: "idle" })),
      providesTags: ["Todolist"],
    }),
    addTodolist: build.mutation<BaseResponse<{ item: Todolist }>, string>({
      query: (title) => ({
        url: "todo-lists",
        method: "POST",
        body: { title },
      }),
      invalidatesTags: ["Todolist"],
    }),
    removeTodolist: build.mutation<BaseResponse, string>({
      query: (id) => ({
        url: `todo-lists/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          todolistsApi.util.updateQueryData("getTodolists", undefined, (state) => {
            const index = state.findIndex((todolist) => todolist.id === id)
            if (index === -1) state.splice(index, 1)
          }),
        )
        try {
          await queryFulfilled
        } catch (e) {
          patchResult.undo()
        }
      },
      invalidatesTags: ["Todolist"],
    }),
    updateTodolistTitle: build.mutation<BaseResponse, { id: string; title: string }>({
      query: ({ id, title }) => ({
        url: `todo-lists/${id}`,
        method: "PUT",
        body: { title },
      }),
      invalidatesTags: ["Todolist"],
    }),
    // reorderTodolist: build.mutation<void, { todolistId: string; putAfterItemId: string }>({
    //   query: ({ todolistId, putAfterItemId }) => ({
    //     url: `todo-lists/${todolistId}/reorder`,
    //     method: "PUT",
    //     body: { putAfterItemId },
    //   }),
    // }),
    // Внутри endpoints вашего createApi для тудулистов:
    reorderTodolist: build.mutation<
      { resultCode: number; messages: string[]; data: {} }, // Тип ответа из вашей документации
      { todolistId: string; putAfterItemId: string | null; sortedTodolists: any[] } // Тип аргументов
    >({
      query: ({ todolistId, putAfterItemId }) => ({
        // Передаем todolistId в URI, как требует документация
        url: `todo-lists/${todolistId}/reorder`,
        method: "PUT",
        // Передаем putAfterItemId в Body
        body: { putAfterItemId },
      }),

      // Мгновенно обновляем кэш в UI, не дожидаясь ответа сервера
      async onQueryStarted({ sortedTodolists }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          todolistsApi.util.updateQueryData("getTodolists", undefined, (draft) => {
            if (draft) {
              // Заменяем массив в кэше на новый отсортированный массив
              return sortedTodolists
            }
          }),
        )

        try {
          const { data } = await queryFulfilled

          // Если сервер ответил 200, но внутри resultCode говорит об ошибке (например, resultCode: 1)
          if (data.resultCode !== 0) {
            patchResult.undo()
          }
        } catch {
          // Если произошла сетевая ошибка — откатываем положение колонок назад
          patchResult.undo()
        }
      },
    }),
  }),
})

export const {
  useGetTodolistsQuery,
  useAddTodolistMutation,
  useRemoveTodolistMutation,
  useUpdateTodolistTitleMutation,
  useReorderTodolistMutation,
} = todolistsApi
