import { baseApi } from "./baseApi";
import type { Task, CreateTaskDto, UpdateTaskDto } from "../../../types/task";

interface GetTasksByProjectArgs {
  projectId: string;
}

export const taskApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Query to fetch tasks for a specific project
    getTasksByProject: builder.query<Task[], GetTasksByProjectArgs>({
      query: ({ projectId }) => `/tasks?projectId=${projectId}`,
      // Provides a specific list tag for project tasks
      providesTags: (result, error, { projectId }) => [
        { type: "Task", id: `LIST-${projectId}` },
        ...(result?.map(({ id }) => ({ type: "Task" as const, id: id })) || []),
      ],
    }),

    getTaskById: builder.query<Task, number>({
      query: (id) => `/tasks/${id}`,
      providesTags: (id) => [{ type: "Task", id }],
    }),

    // Create Mutation
    createTask: builder.mutation<Task, CreateTaskDto>({
      query: (body) => ({
        url: "/tasks",
        method: "POST",
        body,
      }),
      // Invalidate the specific project's task list
      invalidatesTags: (result) => [
        { type: "Task", id: `LIST-${result?.projectId}` },
      ],
    }),

    // Update Mutation
    updateTask: builder.mutation<Task, { id: number; data: UpdateTaskDto }>({
      query: ({ id, data }) => ({
        url: `/tasks/${id}`,
        method: "PUT",
        body: data,
      }),
      // Invalidate the specific task and the project's task list
      invalidatesTags: (result) => [
        { type: "Task", id: result?.id },
        { type: "Task", id: `LIST-${result?.projectId}` },
      ],
    }),

    // DELETE Mutation
    deleteTask: builder.mutation<void, number>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: "Task", id }],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useGetTasksByProjectQuery,
} = taskApi;
