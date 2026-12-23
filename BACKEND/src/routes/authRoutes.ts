import { Router } from "express"
import { getMe, authCallback } from "../controllers/authcontroller"
import { protectedRoute } from "../middleware/auth";


const router = Router()

router.get("/me",protectedRoute, getMe)
router.post("/me", authCallback)

export default router