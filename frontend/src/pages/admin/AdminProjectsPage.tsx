import React from "react";
import { ProjectsPage } from "./../../components/projects/ProjectsPage";
// Optionally you can define custom fetchers and mutations if you have an API

export default function AdminProjectsPage() {
  return (
    <div className="p-0 md:p-4 ">
      <ProjectsPage role="admin" />
    </div>
  );
}
