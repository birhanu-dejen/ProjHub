// frontend/src/components/services/userApi.ts
import { baseApi } from "./baseApi";
import type { User, PaginatedResponse } from "../../../types/user";

// Add the correct input type for creating a user
interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  role: "employee" | "project_manager";
  position: string;
}

interface GetUsersQueryArgs {
  role: "employee" | "project_manager";
  page: number;
  limit: number;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ... existing endpoints
    getPaginatedUsersByRole: builder.query<
      PaginatedResponse<User>,
      GetUsersQueryArgs
    >({
      query: ({ role, page, limit }) => ({
        url: "/users",
        params: { role, page, limit },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "User" as const,
                id,
              })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }],
    }),

    getUserById: builder.query<User, number>({
      query: (id) => `/users/${id}`,
      providesTags: (id) => [{ type: "User", id }],
    }),

    deleteUser: builder.mutation<void, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User", { type: "User", id: "LIST" }],
    }),

    createUser: builder.mutation<User, CreateUserInput>({
      query: (body) => {
        const endpoint =
          body.role === "project_manager" ? "/manager" : "/employee";

        return {
          url: `/users${endpoint}`,
          method: "POST",
          body,
        };
      },
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),

    getAllProjectManagers: builder.query<User[], void>({
      query: () => "/users/managers/all",
      providesTags: [{ type: "User", id: "MANAGERS" }],
    }),

    getAllAssignees: builder.query<User[], void>({
      query: () => "/users/assignees/all",
      providesTags: [{ type: "User", id: "ASSIGNEES" }],
    }),
  }),
});

// ✅ Export hooks
export const {
  useGetPaginatedUsersByRoleQuery,
  useGetUserByIdQuery,
  useDeleteUserMutation,
  useCreateUserMutation,
  useGetAllProjectManagersQuery,
  useGetAllAssigneesQuery,
} = userApi;
