import type { Request, Response } from "express";
import { NewTodo } from "../models/todo.ts";
import { AnyAaaaRecord } from "dns";
export const fetchController = async (req: Request, res: Response) => {
  try {
    const todos = await NewTodo.find().populate("createdBy", "username");
    res.status(200).json({ message: "Fetched todos successfully", todos });
  } catch (error: any) {
    res.status(500).json({
      error: "An error occurs while request processing",
      message: error?.message,
    });
  }
};

export const sendController = async (req: any, res: any) => {
  try {
    const createdBy = req.user?.id;
    if (!createdBy) {
      return res.status(401).json({
        message: "Invalid authentication token. Please log in again.",
      });
    }

    const todo = await NewTodo.create({
      title: req.body.title,
      givenName: req.body.givenName,
      surname: req.body.surname,
      description: req.body.description,
      createdBy,
    });

    res.status(201).json({ message: "Todo created successfully", todo });
  } catch (error: any) {
    res.status(500).json({
      error: "An error occurs while request processing",
      message: error?.message,
    });
  }
};

export const updateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, givenName, surname, description } = req.body;
    const todo = await NewTodo.findByIdAndUpdate(
      id,
      { title, givenName, surname, description },
      { new: true },
    );

    res.status(200).json({ message: "Todo updated successfully", todo });
  } catch (error: any) {
    res.status(500).json({
      error: "An error occurs while request processing",
      message: error?.message,
    });
  }
};

export const deleteController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const todo = await NewTodo.findByIdAndDelete(id);
    res.status(200).json({ message: "Todo deleted successfully", todo });
  } catch (error: any) {
    res.status(500).json({
      error: "An error occurs while request processing",
      message: error?.message,
    });
  }
};
