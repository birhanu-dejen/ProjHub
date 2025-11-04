import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./User";
import { Task } from "./Task";

/**
 * Simplified Project model to match the Fullstack Developer Test requirements.
 *
 * Kept fields:
 * - id, name, description
 * - managerId (owner: Project Manager or Admin)
 * - startDate, endDate (optional)
 * - status (reduced enum)
 *
 * Removed fields that are unnecessary for the MVP / test:
 * - priority, color, tags
 *
 * Notes:
 * - Relationships: Project hasMany Task, Project belongsTo User as Manager.
 * - Validation is kept minimal (name required).
 */

export enum ProjectStatus {
  PLANNING = "planning",
  ACTIVE = "active",
  COMPLETED = "completed",
}

export interface ProjectAttributes {
  id: number;
  name: string;
  description?: string | null;
  status: ProjectStatus;
  managerId: number;
  startDate: Date;
  endDate?: Date | null;
}

export interface ProjectCreationAttributes
  extends Optional<
    ProjectAttributes,
    "id" | "status" | "description" | "endDate"
  > {}

export class Project
  extends Model<ProjectAttributes, ProjectCreationAttributes>
  implements ProjectAttributes
{
  public id!: number;
  public name!: string;
  public description?: string | null;
  public managerId!: number;
  public status!: ProjectStatus;
  public startDate!: Date;
  public endDate?: Date | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations (populated by associate)
  public readonly Manager?: User;
  public readonly Tasks?: Task[];

  static associate(models: { User: typeof User; Task: typeof Task }) {
    Project.belongsTo(models.User, {
      foreignKey: "managerId",
      as: "Manager",
    });

    Project.hasMany(models.Task, {
      foreignKey: "projectId",
      as: "Tasks",
      onDelete: "CASCADE",
    });
  }
}

export const initProject = (sequelize: Sequelize) => {
  Project.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: new DataTypes.STRING(128),
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 128],
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ProjectStatus)),
        allowNull: false,
        defaultValue: ProjectStatus.PLANNING,
      },
      managerId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
      },
      startDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      endDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "projects",
      sequelize,
      indexes: [
        {
          fields: ["managerId"],
        },
        {
          fields: ["status"],
        },
      ],
    }
  );
};
