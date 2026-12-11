import { Router, type Request, type Response } from "express";
import {
  deleteController,
  fetchController,
  sendController,
  updateController,
} from "../controller/controller.ts";
import auth from "../middleware/auth.ts";
import admin from "../middleware/admin.ts";

const router = Router();

router.get("/fetch", auth, fetchController);
router.post("/send", auth, admin, sendController);
router.put("/update/:id", auth, admin, updateController);
router.delete("/delete/:id", auth, admin, deleteController);

export default router;
