import {
  getDeliveryRouteSnapshot,
  upsertDeliveryRouteSnapshot,
} from "../services/deliveryRouteService.js";

export const fetchDeliveryRouteSnapshotHandler = async (req, res) => {
  try {
    const data = await getDeliveryRouteSnapshot(req.params.date);
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertDeliveryRouteSnapshotHandler = async (req, res) => {
  try {
    const data = await upsertDeliveryRouteSnapshot(req.params.date, req.body || {});
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
