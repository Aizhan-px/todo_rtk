import { baseApi } from "@/app/baseApi"
// import { instance } from "@/common/instance"
import type { BaseResponse } from "@/common/types"
import type { DomainTask, GetTasksResponse, UpdateTaskModel } from "./tasksApi.types"
import { PAGE_SIZE } from "@/common/constants"

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTasks: build.query<GetTasksResponse, { todolistId: string; params: { page: number } }>({
      query: ({ todolistId, params }) => ({
        url: `todo-lists/${todolistId}/tasks`,
        params: { ...params, count: PAGE_SIZE },
      }),
      providesTags: (_result, _error, { todolistId }) => [{ type: "Task", id: todolistId }],
    }),
    addTask: build.mutation<BaseResponse<{ item: DomainTask }>, { todolistId: string; title: string }>({
      query: ({ todolistId, title }) => ({
        url: `todo-lists/${todolistId}/tasks`,
        method: "POST",
        body: { title },
      }),
      invalidatesTags: (_result, _error, { todolistId }) => [{ type: "Task", id: todolistId }],
    }),
    removeTask: build.mutation<BaseResponse, { todolistId: string; taskId: string }>({
      query: ({ todolistId, taskId }) => ({
        url: `todo-lists/${todolistId}/tasks/${taskId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { taskId }) => [{ type: "Task", id: taskId }],
    }),
    reorderTask: build.mutation<
      void,
      { todolistId: string; taskId: string; putAfterItemId: string | null; page: number; sortedItems: any[] }
    >({
      query: ({ todolistId, taskId, putAfterItemId }) => ({
        url: `todo-lists/${todolistId}/tasks/${taskId}/reorder`,
        method: "PUT",
        body: { putAfterItemId },
      }),
      // Оптимистичное обновление кэша тасок
      async onQueryStarted({ todolistId, page, sortedItems }, { dispatch, queryFulfilled }) {
        // Обновляем кэш конкретного тудулиста на конкретной странице
        const patchResult = dispatch(
          tasksApi.util.updateQueryData("getTasks", { todolistId, params: { page } }, (draft) => {
            if (draft && draft.items) {
              // Просто заменяем старые элементы на уже отсортированный на клиенте массив
              draft.items = sortedItems
            }
          }),
        )

        try {
          await queryFulfilled
        } catch (error: any) {
          const serverResponse = error?.error?.data
          if (serverResponse?.resultCode === 0) {
            console.log("Ложная ошибка 500 успешно обойдена, таска зафиксирована.")
          } else {
            // Если это реальная ошибка (нет интернета, упал сервер полностью) — возвращаем таску назад
            patchResult.undo() /// откатить UI назад.
          }
        }
      },
    }),

    updateTask: build.mutation<
      BaseResponse<{ item: DomainTask }>,
      { todolistId: string; taskId: string; model: UpdateTaskModel }
    >({
      query: ({ todolistId, taskId, model }) => ({
        url: `todo-lists/${todolistId}/tasks/${taskId}`,
        method: "PUT",
        body: model,
      }),
      async onQueryStarted({ todolistId, taskId, model }, { dispatch, queryFulfilled, getState }) {
        const cachedArgsForQuery = tasksApi.util.selectCachedArgsForQuery(getState(), "getTasks")

        let patchResults: any[] = []
        cachedArgsForQuery.forEach(({ params }) => {
          patchResults.push(
            dispatch(
              tasksApi.util.updateQueryData("getTasks", { todolistId, params: { page: params.page } }, (state) => {
                const index = state.items.findIndex((task) => task.id === taskId)
                if (index !== -1) {
                  state.items[index] = { ...state.items[index], ...model }
                }
              }),
            ),
          )
        })
        try {
          await queryFulfilled
        } catch {
          patchResults.forEach((patchResult) => {
            patchResult.undo()
          })
        }
      },
      invalidatesTags: (_res, _err, { todolistId }) => [{ type: "Task", id: todolistId }],
    }),
  }),
})

export const {
  useGetTasksQuery,
  useAddTaskMutation,
  useRemoveTaskMutation,
  useUpdateTaskMutation,
  useReorderTaskMutation,
} = tasksApi
