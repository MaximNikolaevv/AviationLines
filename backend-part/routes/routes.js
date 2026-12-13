import { Router } from "express";
import Controllers from "../Controllers/controllers.js";
import AuthControllers from "../Controllers/authControllers.js";
import OffersControllers from "../Controllers/OffersControllers.js";

const router = Router();

router.use("/info", Controllers);
router.use("/api", AuthControllers);
router.use("/offers", OffersControllers);

export default router;
