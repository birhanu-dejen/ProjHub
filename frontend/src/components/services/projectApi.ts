// frontend/src/components/services/projectApi.ts
import { baseApi } from "./baseApi";
import type {
  Project,
  CreateProjectDto,
  FetchProjectsResult,
} from "../../../types/project";

type DeleteProjectResult = void;

interface GetProjectsQueryArgs {
  page: number;
  limit: number;
  role: string;
}

export const projectApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // 💡 FIXED QUERY: Paginated projects (for Admin/PM dashboards)
    getPaginatedProjects: builder.query<
      FetchProjectsResult,
      GetProjectsQueryArgs
    >({
      query: ({ page, limit, role }) => ({
        url: "/projects",
        params: { page, limit, role },
      }),
      providesTags: (result) =>
        result && result.data // 💡 FIX APPLIED: Check if result AND result.data are defined
          ? [
              // Safely map over result.data
              ...result.data.map(({ id }) => ({
                type: "Project" as const,
                id,
              })),
              { type: "Project", id: "LIST" },
            ]
          : [{ type: "Project", id: "LIST" }], // Return base list tag even on error/initial load
    }),

    // 💡 MUTATION: Create Project
    createProject: builder.mutation<Project, CreateProjectDto>({
      query: (body) => ({
        url: "/projects",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Project", { type: "Project", id: "LIST" }],
    }),

    // 💡 MUTATION: Delete Project
    deleteProject: builder.mutation<DeleteProjectResult, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Project", id: "LIST" },
        { type: "Project", id: id },
      ],
    }),
  }),
});

export const {
  useGetPaginatedProjectsQuery,
  useCreateProjectMutation,
  useDeleteProjectMutation,
} = projectApi;
