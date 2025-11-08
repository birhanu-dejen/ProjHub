import { Response } from "express";
import { User } from "../models/User";
import { AuthRequest, Role } from "../middleware/rbac";
import { Op } from "sequelize";
import bcrypt from "bcryptjs";

const DEFAULT_PAGE_SIZE = 10;

export const getPaginatedUsersByRole = async (
  req: AuthRequest,
  res: Response
) => {
  const { role, page = 1, limit = DEFAULT_PAGE_SIZE } = req.query;
  const pageNumber = parseInt(page as string);
  const pageSize = parseInt(limit as string);
  const offset = (pageNumber - 1) * pageSize;

  if (pageNumber < 1 || pageSize < 1 || isNaN(pageNumber) || isNaN(pageSize)) {
    return res.status(400).json({ message: "Invalid pagination parameters." });
  }

  let whereClause: any = {};

  if (role === "project_manager") {
    whereClause.role = Role.ProjectManager;
  } else if (role === "employee") {
    whereClause.role = Role.Employee;
  } else {
    // If no role specified, exclude admins
    whereClause.role = { [Op.ne]: Role.Admin };
  }

  try {
    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "role",
        "position",
        "createdAt",
        "updatedAt",
      ],
      order: [["id", "ASC"]],
    });

    const totalPages = Math.ceil(count / pageSize) || 1;

    if (pageNumber > totalPages && count > 0) {
      return res.status(400).json({ message: "Page number out of bounds." });
    }

    res.status(200).json({
      data: users,
      meta: {
        totalItems: count,
        totalPages,
        currentPage: pageNumber,
        pageSize,
      },
    });
  } catch (error) {
    console.error("Error in getPaginatedUsersByRole:", error);
    res.status(500).json({ message: "Server error fetching users" });
  }
};

export const createEmployee = async (req: AuthRequest, res: Response) => {
  const {
    firstName,
    lastName,
    email,
    role = Role.Employee,
    position,
  } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Generate a 4-digit random password
    const rawPassword = Math.floor(1000 + Math.random() * 9000).toString();
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      role,
      position,
      passwordHash,
    });

    // Return user data without passwordHash
    const { passwordHash: _, ...userData } = newUser.toJSON();

    res.status(201).json({
      message: "Employee created successfully",
      user: userData,
      plainPassword: rawPassword, // <-- generated password for admin
    });
  } catch (error: any) {
    console.error("Error creating employee:", error);
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: "Server error creating employee" });
  }
};
export const createManager = async (req: AuthRequest, res: Response) => {
  const {
    firstName,
    lastName,
    email,
    position,
    role = Role.ProjectManager,
  } = req.body;

  if (!firstName || !lastName || !email || !position) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Generate a 4-digit random password
    const rawPassword = Math.floor(1000 + Math.random() * 9000).toString();
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      role,
      position,
      passwordHash,
    });

    const { passwordHash: _, ...userData } = newUser.toJSON();

    res.status(201).json({
      message: "Project Manager created successfully",
      user: userData,
      plainPassword: rawPassword,
    });
  } catch (error: any) {
    console.error("Error creating project manager:", error);
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: "Server error creating project manager" });
  }
};
