import mongoose from "mongoose";

const todoSchema2 = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    givenName: {
      type: String,
      required: true,
    },
    surname: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userLoginForm",
      required: true,
    },
  },
  { timestamps: true },
);
2;

export const NewTodo = mongoose.model("todo", todoSchema2);
