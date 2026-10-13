import express from "express";
import {
  fetchDeliveryRouteSnapshotHandler,
  upsertDeliveryRouteSnapshotHandler,
} from "../controllers/deliveryRouteController.js";

const router = express.Router();

router.get("/:date", fetchDeliveryRouteSnapshotHandler);
router.put("/:date", upsertDeliveryRouteSnapshotHandler);

export default router;
