"use client";
import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { GenericDataTable } from "../generic-data-table";
import { useCreateUserMutation } from "../services/userApi";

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
  IconTrash,
  IconEdit,
  IconUserCheck,
  IconUserX,
  IconUserPlus,
} from "@tabler/icons-react";
import { toast } from "sonner";
import type { User, PaginatedResponse } from "../../../types/user";
export interface EmployeeTableData
  extends Omit<User, "firstName" | "lastName" | "role"> {
  fullname: string;
  position: string;
  role: string;
}

/** Utility to map backend User to frontend EmployeeTableData structure */
function mapUserToTableData(user: User): EmployeeTableData {
  return {
    ...user,
    fullname: `${user.firstName} ${user.lastName}`,
    role: user.role.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase(),
    position: user.position || "",
  };
}

const employeeColumns: ColumnDef<EmployeeTableData>[] = [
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
    cell: ({ row }) => <div className="capitalize">{row.original.role}</div>,
  },
  {
    accessorKey: "position", // new column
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
              <IconDotsVertical />
              <span className="sr-only">Open actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onSelect={() => {
                toast.success(`Edit ${row.original.fullname}`);
              }}
            >
              <IconEdit className="inline mr-2 size-4" />
              Edit user
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                toast.promise(
                  new Promise((resolve) => setTimeout(resolve, 700)),
                  {
                    loading: `Suspending ${row.original.fullname}...`,
                    success: `${row.original.fullname} suspended`,
                    error: "Something went wrong",
                  }
                );
              }}
            >
              <IconUserX className="inline mr-2 size-4" />
              Suspend user
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                if (
                  !confirm(
                    `Delete ${row.original.fullname}? This cannot be undone.`
                  )
                ) {
                  return;
                }
                toast.promise(
                  new Promise<void>((resolve) => {
                    setTimeout(resolve, 700);
                  }).then(() => {
                    // In a real app you'd call an API. Here we simply show a success toast.
                    toast.success("Deleted");
                  }),
                  {
                    loading: "Deleting selected users...",
                    success: "Deleted",
                    error: "Failed to delete",
                  }
                );
              }}
              className="text-destructive"
            >
              <IconTrash className="inline mr-2 size-4" />
              Delete user
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                toast.success(`Password reset sent to ${row.original.email}`)
              }
            >
              <IconUserCheck className="inline mr-2 size-4" />
              Reset password
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
  },
];
// --- End of employeeColumns definition ---

interface EmployeesTableProps {
  data: User[];
  meta: PaginatedResponse<User>["meta"];
  isLoading: boolean;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function EmployeesTable({
  data,
  meta,
  isLoading,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: EmployeesTableProps) {
  const [createUser] = useCreateUserMutation();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    email: "",

    role: "employee",
    position: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const tableData = data.map(mapUserToTableData);

  function handleBulkDelete(selected: EmployeeTableData[]) {
    if (selected.length === 0) {
      toast.error("No users selected");
      return;
    }
    if (!confirm(`Delete ${selected.length} selected user(s)?`)) return;
    toast.promise(
      new Promise<void>((resolve) => {
        setTimeout(resolve, 700);
      }).then(() => {
        toast.success("Deleted");
      }),
      {
        loading: "Deleting selected users...",
        success: "Deleted",
        error: "Failed to delete",
      }
    );
  }

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",

      role: "employee",
      position: "",
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.position.trim()) {
      newErrors.position = "Position is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await createUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: formData.role,
        position: formData.position,
      }).unwrap();

      toast.success(`Employee ${formData.firstName} added successfully`);
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to add employee");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <>
      <GenericDataTable<EmployeeTableData>
        data={tableData}
        columns={employeeColumns}
        onBulkDelete={handleBulkDelete}
        pageCount={meta.totalPages}
        totalItems={meta.totalItems}
        currentPage={currentPage}
        pageSize={pageSize}
        isLoading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        toolbarActions={
          <Dialog
            open={dialogOpen}
            onOpenChange={(val) => {
              if (!val) resetForm();
              setDialogOpen(val);
            }}
          >
            <DialogTrigger asChild>
              <Button variant="primary">
                <IconUserPlus className="w-4 h-4 mr-2 " />
                Add Employee
              </Button>
            </DialogTrigger>

            <DialogContent className="w-[90vw] max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl">
                  Add Employee
                </DialogTitle>
              </DialogHeader>

              <div className="mt-4 sm:mt-6">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                        <p className="mt-1 text-xs text-red-600">
                          {errors.email}
                        </p>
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
                        placeholder="e.g., Senior Frontend Developer"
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
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Creating..." : "Create "}
                    </Button>
                  </div>
                </form>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
    </>
  );
}
