import { Router } from "express";
import { getProfile } from "../controllers/userController";
import { protect } from "../middlewares/auth";

const router = Router();

router.get("/profile", protect, getProfile);

export default router;
