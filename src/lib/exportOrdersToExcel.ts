import * as XLSX from "xlsx";

export function exportOrdersToExcel(orders: any[], filenamePrefix = "stock_sell_clothing_orders") {
  if (!orders || orders.length === 0) {
    alert("No orders available to export.");
    return;
  }

  const rows = orders.map((order) => {
    // Format order items into a single readable string
    let itemsStr = "";
    let totalQty = 0;
    let skusStr = "";
    try {
      const items = Array.isArray(order.orderItems)
        ? order.orderItems
        : typeof order.orderItems === "string"
        ? JSON.parse(order.orderItems)
        : [];

      skusStr = items.map((item: any) => item.sku || "—").join("; ");
      itemsStr = items
        .map((item: any) => {
          const qty = Number(item.productQuantity || item.quantity || 1);
          totalQty += qty;
          const sku = item.sku ? `, SKU: ${item.sku}` : "";
          const color = item.selectedColor ? `, Variant: ${item.selectedColor}` : "";
          const price = item.productPrice ? `, Rs. ${Number(item.productPrice).toLocaleString()}` : "";
          return `${item.productName || "Item"} (Qty: ${qty}${sku}${color}${price})`;
        })
        .join("; ");
    } catch {
      itemsStr = String(order.orderItems || "");
    }

    const createdDate = order.createdAt ? new Date(order.createdAt) : null;
    const formattedDate = createdDate
      ? createdDate.toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

    return {
      "Order ID": order.orderId || "",
      "Order Date": formattedDate,
      "Customer Name": order.customerName || "",
      "Phone Number": order.phoneNumber || "",
      "Email": order.email || "",
      "Delivery Address": order.deliveryAddress || "",
      "District": order.district || "—",
      "Delivery Area":
        order.deliveryArea === "inside_valley"
          ? "Inside Valley"
          : order.deliveryArea === "outside_valley"
          ? "Outside Valley"
          : order.deliveryArea || "",
      "Order Items": itemsStr,
      "SKU": skusStr,
      "Total Items": totalQty,
      "Subtotal (Rs.)": Number(order.subtotal || 0),
      "Delivery Fee (Rs.)": Number(order.deliveryCharge || 0),
      "Total Amount (Rs.)": Number(order.total || 0),
      "Payment Method":
        order.paymentMethod === "fonepay"
          ? "Fonepay QR"
          : order.paymentMethod === "cash_on_delivery"
          ? "Cash On Delivery"
          : order.paymentMethod || "",
      "Payment Ref / PRN": order.paymentRef || "—",
      "Order Status":
        order.orderStatus === "out_for_delivery"
          ? "Out for Delivery"
          : order.orderStatus === "processing"
          ? "Processing"
          : order.orderStatus === "cancelled"
          ? "Cancelled"
          : order.orderStatus
          ? order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)
          : "",
      "Special Notes": order.specialRequest || "",
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set friendly column widths
  worksheet["!cols"] = [
    { wch: 12 }, // Order ID
    { wch: 20 }, // Order Date
    { wch: 22 }, // Customer Name
    { wch: 15 }, // Phone
    { wch: 24 }, // Email
    { wch: 32 }, // Address
    { wch: 18 }, // District
    { wch: 15 }, // Area
    { wch: 55 }, // Order Items (Single cell with all items)
    { wch: 22 }, // SKU
    { wch: 12 }, // Total Items
    { wch: 14 }, // Subtotal
    { wch: 16 }, // Delivery Fee
    { wch: 16 }, // Total Amount
    { wch: 18 }, // Payment Method
    { wch: 18 }, // Payment Ref
    { wch: 14 }, // Order Status
    { wch: 30 }, // Special Notes
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");

  const today = new Date().toISOString().split("T")[0];
  XLSX.writeFile(workbook, `${filenamePrefix}_${today}.xlsx`);
}
