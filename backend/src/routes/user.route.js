import { Router } from "express";
import {
  createUser,
  deleteUserById,
  getCurrentUser,
  updateUser,
  userDashboard,
} from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", createUser);
router.get("/", verifyToken, getCurrentUser);
router.delete("/", verifyToken, deleteUserById);
router.patch("/", verifyToken, updateUser);
router.get("/dashboard", verifyToken, userDashboard);

export default router;
