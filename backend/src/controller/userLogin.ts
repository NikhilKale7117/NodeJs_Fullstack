import { UserLoginForm } from "../models/user.ts";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
export const userSignupPostController = async (req: any, res: any) => {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    // Here you would typically save the user to the database
    const newUser = await UserLoginForm.create({
      username,
      email,
      password: hashedPassword,
      role: "user",
    });
    res.status(201).json({
      message: "User created successfully",
      newUser,
    });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const userLoginPostController = async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    // Here you would typically save the user to the database
    const user = (await UserLoginForm.findOne({ email })) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET as string,
    );

    res.status(201).json({ message: "User logged in successfully", token });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
