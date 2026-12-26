import {
    createMonthlyTiffinBill,
    updateMonthlyTiffinBill,
    getMonthlyTiffinBills,
    getMonthlyTiffinBillById,
    deleteMonthlyTiffinBill,
    markMonthlyTiffinBillPaid,
    increaseMonthlyTiffinReminder,
  } from "../services/monthlyTiffinService.js";

  export const createMonthlyTiffinBillHandler = async (req, res) => {
    try {
      const {
        from_date,
        to_date,
        customer_name,
        dishes,
      } = req.body;

      if (
        !from_date ||
        !to_date ||
        !customer_name ||
        !Array.isArray(dishes) ||
        dishes.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields",
        });
      }

      for (const dish of dishes) {
        if (!dish?.dish_name?.trim() || dish.rate_per_day == null) {
          return res.status(400).json({
            success: false,
            message: "Each dish needs a name and rate/day",
          });
        }
      }

      const bill = await createMonthlyTiffinBill(req.body);

      res.status(201).json({
        success: true,
        message: "Monthly Tiffin Bill created successfully.",
        data: bill,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const updateMonthlyTiffinBillHandler = async (req, res) => {
    try {
      const { bill_id, from_date, to_date, customer_name, dishes } = req.body;

      if (!bill_id) {
        return res.status(400).json({
          success: false,
          message: "bill_id is required",
        });
      }

      if (
        !from_date ||
        !to_date ||
        !customer_name ||
        !Array.isArray(dishes) ||
        dishes.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields",
        });
      }

      for (const dish of dishes) {
        if (!dish?.dish_name?.trim() || dish.rate_per_day == null) {
          return res.status(400).json({
            success: false,
            message: "Each dish needs a name and rate/day",
          });
        }
      }

      const bill = await updateMonthlyTiffinBill(req.body);

      if (!bill) {
        return res.status(404).json({
          success: false,
          message: "Bill not found",
        });
      }

      res.json({
        success: true,
        message: "Monthly Tiffin Bill updated successfully.",
        data: bill,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const fetchMonthlyTiffinBills = async (req, res) => {
    try {
      const { search = "" } = req.query;
  
      const bills = await getMonthlyTiffinBills(search);
  
      res.json({
        success: true,
        data: bills,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const fetchMonthlyTiffinBillById = async (req, res) => {
    try {
      const { bill_id } = req.params;
  
      const bill = await getMonthlyTiffinBillById(bill_id);
  
      res.json({
        success: true,
        data: bill,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };



  export const removeMonthlyTiffinBill = async (req, res) => {
    try {
      const { bill_id } = req.body;
  
      if (!bill_id) {
        return res.status(400).json({
          success: false,
          message: "bill_id is required",
        });
      }
  
      const bill = await deleteMonthlyTiffinBill(bill_id);
  
      res.json({
        success: true,
        message: "Monthly Tiffin Bill deleted successfully.",
        data: bill,
      });
    } catch (error) {
      console.error(error);
  
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


  export const updateMonthlyTiffinPaymentStatus = async (req, res) => {
    try {
      const { bill_id } = req.body;

      if (!bill_id) {
        return res.status(400).json({
          success: false,
          message: "bill_id is required",
        });
      }

      const bill = await markMonthlyTiffinBillPaid(bill_id);

      res.json({
        success: true,
        message: "Bill marked as paid.",
        data: bill,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  export const updateMonthlyTiffinReminderCount = async (req, res) => {
    try {
      const { bill_id } = req.body;

      if (!bill_id) {
        return res.status(400).json({
          success: false,
          message: "bill_id is required",
        });
      }

      const bill = await increaseMonthlyTiffinReminder(bill_id);

      res.json({
        success: true,
        message: "Reminder count updated.",
        data: bill,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };


