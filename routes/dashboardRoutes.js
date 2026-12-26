import express from "express";
import {
  fetchDashboardStatistics,
  fetchMonthlyStatistics,
  fetchKitchenList,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/statistics", fetchDashboardStatistics);
router.get("/monthly", fetchMonthlyStatistics);
router.get("/kitchen-list", fetchKitchenList);

export default router;