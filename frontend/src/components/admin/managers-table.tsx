"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { GenericDataTable } from "@/components/generic-data-table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  IconDotsVertical,
  IconEdit,
  IconUserX,
  IconTrash,
  IconUserCheck,
  IconUserPlus,
} from "@tabler/icons-react";
import { toast } from "sonner";
import type { User, PaginatedResponse } from "../../../types/user";
import {
  useCreateUserMutation,
  useGetPaginatedUsersByRoleQuery,
} from "../services/userApi";

export interface PMTableData
  extends Omit<User, "firstName" | "lastName" | "role"> {
  fullname: string;
  role: string;
  position: string;
}

function mapUserToTableData(user: User): PMTableData {
  return {
    ...user,
    fullname: `${user.firstName} ${user.lastName}`,
    role: user.role.replace("Manager", " Manager").toLowerCase(),
    position: user.position || "",
  };
}

const pmColumns: ColumnDef<PMTableData>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(val) => table.toggleAllPageRowsSelected(!!val)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(val) => row.toggleSelected(!!val)}
          aria-label={`Select ${row.original.fullname}`}
        />
      </div>
    ),
    enableHiding: false,
    enableSorting: false,
  },
  {
    accessorKey: "fullname",
    header: "Full name",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <div className="font-medium">{row.original.fullname}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.email}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground">
        {row.original.role ?? "General"}
      </div>
    ),
  },
  {
    accessorKey: "position",
    header: "Position",
    cell: ({ row }) => <div>{row.original.position}</div>,
  },
  {
    id: "actions",
    header: () => <div className="text-right"></div>,
    cell: ({ row }) => (
      <div className="flex items-center justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
            >
              <IconDotsVertical className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onSelect={() => toast.success(`Edit ${row.original.fullname}`)}
            >
              <IconEdit className="inline mr-2 size-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                toast.success(`Set on leave: ${row.original.fullname}`)
              }
            >
              <IconUserX className="inline mr-2 size-4" /> Set on leave
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                if (!confirm(`Remove ${row.original.fullname}?`)) return;
                toast.success(`${row.original.fullname} removed`);
              }}
              className="text-destructive"
            >
              <IconTrash className="inline mr-2 size-4" /> Remove
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                toast.success(`Resend invite to ${row.original.email}`)
              }
            >
              <IconUserCheck className="inline mr-2 size-4" /> Resend invite
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
  },
];

export function ProjectManagersTable() {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const { data, isLoading, refetch } = useGetPaginatedUsersByRoleQuery({
    role: "project_manager",
    page: currentPage,
    limit: pageSize,
  });

  const [createUser] = useCreateUserMutation();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    role: "project_manager",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const tableData = data?.data.map(mapUserToTableData) || [];
  const meta = data?.meta || { totalItems: 0, totalPages: 1 };

  const handleBulkDelete = (selected: PMTableData[]) => {
    if (!selected.length) return toast.error("No users selected");
    if (!confirm(`Delete ${selected.length} selected user(s)?`)) return;

    toast.promise(
      new Promise<void>((resolve) => setTimeout(resolve, 700)).then(() => {
        toast.success("Deleted");
      }),
      {
        loading: "Deleting selected users...",
        success: "Deleted",
        error: "Failed to delete",
      }
    );
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      position: "",
      role: "project_manager",
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First name required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name required";
    if (!formData.email.trim()) newErrors.email = "Email required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email";
    if (!formData.position.trim()) newErrors.position = "Position required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await createUser(formData).unwrap();
      toast.success(`Project Manager ${formData.firstName} added`);
      setDialogOpen(false);
      resetForm();
      refetch(); // Refresh the table after adding
    } catch {
      toast.error("Failed to add manager");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePageSizeChange = (size: number) => setPageSize(size);

  return (
    <GenericDataTable
      data={tableData}
      columns={pmColumns}
      isLoading={isLoading}
      meta={meta}
      currentPage={currentPage}
      pageSize={pageSize}
      onPageChange={handlePageChange}
      onPageSizeChange={handlePageSizeChange}
      onBulkDelete={handleBulkDelete}
      toolbarActions={
        <Dialog
          open={dialogOpen}
          onOpenChange={(val) => {
            if (!val) resetForm();
            setDialogOpen(val);
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <IconUserPlus className="w-4 h-4 mr-2" />
              Add Manager
            </Button>
          </DialogTrigger>

          <DialogContent className="w-[90vw] max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">
                Add Project Manager
              </DialogTitle>
            </DialogHeader>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 mt-4 sm:mt-6"
            >
              <div className="grid grid-cols-1 gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <Label htmlFor="firstName" className="text-xs">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(ev) =>
                        handleInputChange("firstName", ev.target.value)
                      }
                      placeholder="John"
                      className="mt-1"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.firstName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <Label htmlFor="lastName" className="text-xs">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(ev) =>
                        handleInputChange("lastName", ev.target.value)
                      }
                      placeholder="Doe"
                      className="mt-1"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col">
                  <Label htmlFor="email" className="text-xs">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(ev) =>
                      handleInputChange("email", ev.target.value)
                    }
                    placeholder="john.doe@company.com"
                    className="mt-1"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div className="flex flex-col">
                  <Label htmlFor="position" className="text-xs">
                    Position
                  </Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(ev) =>
                      handleInputChange("position", ev.target.value)
                    }
                    placeholder="e.g., Senior Project Manager"
                    className="mt-1"
                  />
                  {errors.position && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.position}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                  type="button"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Adding..." : "Add"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      }
    />
  );
}
