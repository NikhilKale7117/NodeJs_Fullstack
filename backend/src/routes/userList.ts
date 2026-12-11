import { Router } from "express";
import auth from "../middleware/auth.ts";
import admin from "../middleware/admin.ts";
import {
  deleteUserList,
  getUserList,
  updateUserList,
} from "../controller/userListController.ts";

const router = Router();

router.get("/users", auth, admin, getUserList);
router.put("/updateUsers/:id", auth, admin, updateUserList);
router.delete("/deleteUsers/:id", auth, admin, deleteUserList);

export default router;
