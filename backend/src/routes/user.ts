import Router from "express";
import {
  userLoginPostController,
  userSignupPostController,
} from "../controller/userLogin.ts";
const router = Router();

router.post("/login", userLoginPostController);
router.post("/signup", userSignupPostController);

export default router;
