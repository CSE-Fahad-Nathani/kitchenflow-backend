import {
  addOrder,
  getOrders,
  getTodaysOrders,
  getOpenPartialOrders,
  getOrderById,
  markOrderPaid,
  recordPartialPayment,
  getOpenPartialPaymentsForCustomer,
  clearPartialPaymentsForCustomer,
  deleteOrder,
  updateOrder,
  increaseReminderCount,
} from "../services/orderService.js";



export const createOrder = async (req, res) => {
  try {
    const { total_amount, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one item is required",
      });
    }

    if (!total_amount || Number(total_amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid total amount",
      });
    }

    const order = await addOrder(req.body);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const fetchOrders = async (req, res) => {
    try {
      const orders = await getOrders();
  
      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const fetchTodaysOrders = async (req, res) => {
    try {
      const orders = await getTodaysOrders();
  
      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const fetchPartialOrders = async (req, res) => {
    try {
      const orders = await getOpenPartialOrders();

      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const fetchOrderById = async (req, res) => {
    try {
      const order = await getOrderById(req.params.order_id);
      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }
      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const updateOrderPaymentStatus = async (req, res) => {
    try {
      const { order_id } = req.body;
  
      if (!order_id) {
        return res.status(400).json({
          success: false,
          message: "order_id is required",
        });
      }
  
      const order = await markOrderPaid(order_id);
  
      res.json({
        success: true,
        message: "Order marked as paid.",
        data: order,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const editOrder = async (req, res) => {
    try {
      const { order_id, items } = req.body;
  
      if (!order_id) {
        return res.status(400).json({
          success: false,
          message: "order_id is required",
        });
      }
  
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one item is required",
        });
      }
  
      const order = await updateOrder(req.body);
  
      res.json({
        success: true,
        message: "Order updated successfully.",
        data: order,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
  
  export const removeOrder = async (req, res) => {
    try {
      const { order_id } = req.body;
  
      if (!order_id) {
        return res.status(400).json({
          success: false,
          message: "order_id is required",
        });
      }
  
      const order = await deleteOrder(order_id);
  
      res.json({
        success: true,
        message: "Order deleted successfully.",
        data: order,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
  
  export const updateReminderCount = async (req, res) => {
    try {
      const { order_id } = req.body;
  
      if (!order_id) {
        return res.status(400).json({
          success: false,
          message: "order_id is required",
        });
      }
  
      const order = await increaseReminderCount(order_id);
  
      res.json({
        success: true,
        message: "Reminder count updated.",
        data: order,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const recordOrderPartialPayment = async (req, res) => {
    try {
      const { order_id, amount } = req.body;

      if (!order_id) {
        return res.status(400).json({
          success: false,
          message: "order_id is required",
        });
      }

      if (!(Number(amount) > 0)) {
        return res.status(400).json({
          success: false,
          message: "amount must be greater than 0",
        });
      }

      const order = await recordPartialPayment(order_id, amount);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      res.json({
        success: true,
        message: order.is_paid
          ? "Order marked as fully paid."
          : "Partial payment recorded.",
        data: order,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const fetchCustomerPartialBalance = async (req, res) => {
    try {
      const { customer_id, customer_name } = req.query;
      const data = await getOpenPartialPaymentsForCustomer({
        customer_id,
        customer_name,
      });

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const clearCustomerPartialBalance = async (req, res) => {
    try {
      const { customer_id, customer_name } = req.body;
      const data = await clearPartialPaymentsForCustomer({
        customer_id,
        customer_name,
      });

      res.json({
        success: true,
        message: "Pending partial balance marked as settled.",
        data,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  
  