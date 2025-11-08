import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import bcrypt from "bcryptjs";
import { Role } from "../middleware/rbac";
import { Project } from "./Project";
import { Task } from "./Task";

export interface UserAttributes {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  position?: string;
  role: Role;

  // Optional temporary property for exposing raw password
  plainPassword?: string;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, "id" | "plainPassword"> {}

export class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  public id!: number;
  public firstName!: string;
  public lastName!: string;
  public email!: string;
  public passwordHash!: string;
  public position?: string;
  public role!: Role;

  public plainPassword?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public static async comparePassword(
    candidatePassword: string,
    hash: string
  ): Promise<boolean> {
    return bcrypt.compare(candidatePassword, hash);
  }

  static associate(models: { Project: typeof Project; Task: typeof Task }) {
    User.hasMany(models.Project, {
      foreignKey: "managerId",
      as: "ManagedProjects",
    });

    User.hasMany(models.Task, {
      foreignKey: "assignedToId",
      as: "AssignedTasks",
    });
  }
}

export const initUser = (sequelize: Sequelize) => {
  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      firstName: { type: DataTypes.STRING(128), allowNull: false },
      lastName: { type: DataTypes.STRING(128), allowNull: false },
      email: { type: DataTypes.STRING(128), allowNull: false, unique: true },
      passwordHash: { type: DataTypes.STRING(128), allowNull: false },
      position: { type: DataTypes.STRING(128), allowNull: true },
      role: {
        type: DataTypes.ENUM(...Object.values(Role)),
        allowNull: false,
        defaultValue: Role.Employee,
      },
    },
    {
      tableName: "users",
      freezeTableName: true,
      sequelize,
      hooks: {
        beforeCreate: async (user: User) => {
          // If passwordHash is empty, generate a random 4-digit password
          if (!user.passwordHash) {
            const rawPassword = Math.floor(
              1000 + Math.random() * 9000
            ).toString();
            user.plainPassword = rawPassword; // store temporarily
            user.passwordHash = rawPassword; // will be hashed
          }

          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
        },
        afterCreate: (user: User) => {
          // Optionally expose the generated password
          if (user.plainPassword) {
            // user.plainPassword is already set
          }
        },
      },
    }
  );
};
