import { UserList } from "../models/userList.ts";

export const getUserList = async (req: any, res: any) => {
  try {
    const userList = await UserList.find()
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json({ users: userList });
  } catch (error) {
    console.error("Error fetching user list:", error);
    res.status(500).json({ message: "Failed to fetch user list" });
  }
};

export const updateUserList = async (req: any, res: any) => {
  try {
    const { id } = req?.params;
    const { username, email, role } = req?.body;

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      (role !== "admin" && role !== "user")
    ) {
      return res.status(400).json({
        message: "Username, email, and a valid role are required.",
      });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim();
    if (!normalizedUsername || !normalizedEmail) {
      return res.status(400).json({
        message: "Username and email cannot be empty.",
      });
    }

    const updatedUser = await UserList.findByIdAndUpdate(
      id,
      {
        username: normalizedUsername,
        email: normalizedEmail,
        role,
      },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({ user: updatedUser });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
};

export const deleteUserList = async (req: any, res: any) => {
  try {
    const { id } = req?.params;
    const deletedUser = await UserList.findByIdAndDelete(id).select(
      "-password",
    );
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({ user: deletedUser });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};
