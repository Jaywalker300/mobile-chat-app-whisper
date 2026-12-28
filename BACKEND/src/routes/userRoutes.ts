import { Router } from "express"
import app from "../app";
import { protectedRoute } from "../middleware/auth";
import { getUsers } from "../controllers/userController";

const router = Router()
router.get("/", protectedRoute, getUsers)
export default router