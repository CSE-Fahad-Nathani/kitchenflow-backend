import express from "express";
import {
  createOrder,
  fetchOrders,
  fetchTodaysOrders,
  fetchPartialOrders,
  fetchOrderById,
  updateOrderPaymentStatus,
  recordOrderPartialPayment,
  fetchCustomerPartialBalance,
  clearCustomerPartialBalance,
  editOrder,
  removeOrder,
  updateReminderCount,
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/add-order", createOrder);

router.get("/fetch-orders", fetchOrders);

router.get("/fetch-todays-orders", fetchTodaysOrders);

router.get("/fetch-partial-orders", fetchPartialOrders);

router.get("/customer-partial-balance", fetchCustomerPartialBalance);

router.post("/clear-partial-balance", clearCustomerPartialBalance);

router.get("/:order_id", fetchOrderById);

router.patch("/mark-paid", updateOrderPaymentStatus);

router.patch("/partial-payment", recordOrderPartialPayment);

router.put("/update-order", editOrder);

router.patch("/increase-reminder", updateReminderCount);

router.delete("/delete-order", removeOrder);

export default router;