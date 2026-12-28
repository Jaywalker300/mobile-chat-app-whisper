import { Router } from "express"
import { protectedRoute } from "../middleware/auth";
import { getChats, getOrCreateChat } from "../controllers/chatController";

const router = Router()

router.use(protectedRoute)

router.get("/",  getChats)
router.post("/with/:partcipantId", getOrCreateChat)

export default router