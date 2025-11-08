import { Router } from "express";
import {
  getPaginatedUsersByRole,
  createEmployee,
  createManager,
} from "../controllers/userController";
import { protect } from "../middleware/auth";
import { checkRole, Role } from "../middleware/rbac";

const router = Router();

// GET /users?role=employee|project_manager
router.get("/", protect, checkRole([Role.Admin]), getPaginatedUsersByRole);

// POST /users/employee
router.post("/employee", protect, checkRole([Role.Admin]), createEmployee);

// POST /users/manager
router.post("/manager", protect, checkRole([Role.Admin]), createManager);

export default router;
