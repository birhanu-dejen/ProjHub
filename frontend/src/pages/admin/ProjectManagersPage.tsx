// frontend/src/pages/admin/ProjectManagersPage.tsx
import * as React from "react";
import { ProjectManagersTable } from "../../components/admin/managers-table";
import { useGetPaginatedUsersByRoleQuery } from "../../components/services/userApi";

// NOTE: This component replaces the mock data with actual server-side data fetching.
export default function ProjectManagersPage() {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10); // Default page size

  // Fetch paginated project managers data from the server
  const {
    data: userData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetPaginatedUsersByRoleQuery(
    {
      role: "project_manager",
      page: currentPage,
      limit: pageSize,
    },
    {
      refetchOnMountOrArgChange: true, // Always ensure fresh data
    }
  );

  // Handle page change request from GenericDataTable
  const handlePageChange = React.useCallback(
    (newPage: number) => setCurrentPage(newPage),
    []
  );

  // Handle page size change request from GenericDataTable
  const handlePageSizeChange = React.useCallback((newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  if (isError) {
    console.error("Error fetching project managers:", error);
    return (
      <div className="p-8 text-center text-destructive">
        Error loading Project Manager data.
      </div>
    );
  }

  // Destructure data with fallbacks for stable props
  const { data: projectManagers = [], meta } = userData || {
    data: [],
    meta: {
      totalPages: 1,
      totalItems: 0,
      currentPage: currentPage,
      pageSize: pageSize,
    },
  };

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Project Managers</h1>
      <ProjectManagersTable
        data={projectManagers}
        meta={meta}
        isLoading={isLoading || isFetching}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
    </>
  );
}
