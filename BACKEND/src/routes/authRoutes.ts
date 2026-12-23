import { Router } from "express"
import { getMe, authCallback } from "../controllers/authcontroller"
import { protectRoute } from "../middleware/auth"

const router = Router()

router.get("/me",protectRoute, getMe)

router.post("/callback", authCallback)

export default router