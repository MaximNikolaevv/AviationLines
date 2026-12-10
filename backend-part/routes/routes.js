import { Router } from "express";
import Controllers from "../Controllers/controllers.js";
import AuthControllers from "../Controllers/authControllers.js";
<<<<<<< Updated upstream
import OffersControllers from "../Controllers/offersControllers.js";
=======
<<<<<<< Updated upstream
=======
import OffersControllers from "../Controllers/OffersControllers.js";
>>>>>>> Stashed changes
>>>>>>> Stashed changes

const router = Router();

router.use("/info", Controllers);
router.use("/api", AuthControllers);
router.use("/offers", OffersControllers);

export default router;
