
import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrders } from "../features/orders/orderSlice";

const TransactionsSuccessful = () => {
  const dispatch = useDispatch();

  const { orders, getStatus, error } = useSelector(
    (state) => state.orders
  );

  const [search, setSearch] = useState("");

  // Ensure orders is always an array
  const safeOrders = Array.isArray(orders) ? orders : [];

  useEffect(() => {
    if (getStatus === "idle") {
      dispatch(fetchOrders());
    }
  }, [getStatus, dispatch]);

  const formatCurrency = (amount, currency = "NGN") => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Only successful transactions
  const successfulOrders = useMemo(() => {
    return safeOrders.filter(
      (order) => order.payment_status === "successful"
    );
  }, [safeOrders]);

  // Search successful transactions
  const filteredOrders = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return successfulOrders;

    return successfulOrders.filter((order) => {
      const items = Array.isArray(order.items) ? order.items : [];

      return (
        order.order_ref?.toLowerCase().includes(value) ||
        order.customer_name?.toLowerCase().includes(value) ||
        order.customer_email?.toLowerCase().includes(value) ||
        order.customer_phone?.toLowerCase().includes(value) ||
        order.payment_reference?.toLowerCase().includes(value) ||
        order.flutterwave_transaction_id?.toLowerCase().includes(value) ||
        items.some((item) =>
          item.product_title?.toLowerCase().includes(value)
        )
      );
    });
  }, [successfulOrders, search]);

  const totalRevenue = successfulOrders.reduce(
    (total, order) => total + Number(order.total_amount || 0),
    0
  );

  if (getStatus === "loading") {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        <span className="ml-3 text-gray-600">
          Loading transactions...
        </span>
      </div>
    );
  }

  if (getStatus === "failed" || getStatus === "faile") {
    return (
      <div className="p-6 text-center text-red-600 bg-red-50 rounded-xl">
        <p className="font-semibold">
          Unable to load transactions
        </p>

        <p className="text-sm mt-2">
          {typeof error === "string"
            ? error
            : error?.message || "Something went wrong"}
        </p>

        <button
          onClick={() => dispatch(fetchOrders())}
          className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const renderProducts = (items, currency) => {
    if (!Array.isArray(items) || items.length === 0) {
      return (
        <span className="text-gray-400 text-sm">
          No product details
        </span>
      );
    }

    return items.map((item) => (
      <div key={item.id} className="mb-2 last:mb-0">
        <p className="font-medium text-gray-800">
          {item.product_title}
        </p>
        <p className="text-xs text-gray-500">
          Qty: {item.quantity} ×{" "}
          {formatCurrency(item.unit_price, currency)}
        </p>
      </div>
    ));
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 p-3 sm:p-5 lg:p-8">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-7">

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Successful Transactions
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Monitor successful payments, customers and ordered products.
          </p>
        </div>

        <button
          onClick={() => dispatch(fetchOrders())}
          className="px-5 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
        >
          Refresh Transactions
        </button>

      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Successful Transactions
          </p>

          <h2 className="text-2xl font-bold text-green-600 mt-2">
            {successfulOrders.length}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Revenue
          </p>

          <h2 className="text-2xl font-bold text-gray-800 mt-2">
            {formatCurrency(totalRevenue)}
          </h2>
        </div>

      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search order reference, customer, email, phone or product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-100 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-4">Transaction</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Date Paid</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {filteredOrders.map((order) => {
                const items = Array.isArray(order.items)
                  ? order.items
                  : [];

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 transition"
                  >

                    {/* Transaction */}
                    <td className="px-5 py-4 min-w-[190px]">
                      <p className="font-semibold text-gray-800">
                        #{order.id}
                      </p>

                      <p className="text-xs text-blue-600 break-all mt-1">
                        {order.order_ref}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {order.payment_provider}
                      </p>
                    </td>

                    {/* Customer */}
                    <td className="px-5 py-4 min-w-[180px]">
                      <p className="font-semibold text-gray-800">
                        {order.customer_name}
                      </p>

                      <p className="text-xs text-gray-500 break-all mt-1">
                        {order.customer_email}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {order.customer_phone || "N/A"}
                      </p>
                    </td>

                    {/* Products */}
                    <td className="px-5 py-4 min-w-[200px]">
                      {renderProducts(items, order.currency)}
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="font-bold text-gray-800">
                        {formatCurrency(
                          order.total_amount,
                          order.currency
                        )}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Subtotal: {formatCurrency(
                          order.subtotal,
                          order.currency
                        )}
                      </p>
                    </td>

                    {/* Payment */}
                    <td className="px-5 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        Successful
                      </span>

                      <p className="text-xs text-gray-400 mt-2 break-all">
                        {order.payment_reference}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        ID: {order.flutterwave_transaction_id || "N/A"}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {formatDate(order.paid_at)}
                    </td>

                  </tr>
                );
              })}

            </tbody>
          </table>

        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">

        {filteredOrders.map((order) => {
          const items = Array.isArray(order.items)
            ? order.items
            : [];

          return (
            <div
              key={order.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm"
            >

              <div className="flex justify-between items-start gap-3">

                <div className="min-w-0">
                  <p className="font-bold text-gray-800 break-all">
                    {order.order_ref}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {formatDate(order.paid_at)}
                  </p>
                </div>

                <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  Successful
                </span>

              </div>

              <div className="border-t border-gray-100 my-4" />

              {/* Customer */}
              <div className="space-y-2 text-sm">

                <p className="font-semibold text-gray-800">
                  Customer Information
                </p>

                <p className="text-gray-700">
                  {order.customer_name}
                </p>

                <p className="text-gray-500 break-all">
                  {order.customer_email}
                </p>

                <p className="text-gray-500">
                  {order.customer_phone || "N/A"}
                </p>

              </div>

              <div className="border-t border-gray-100 my-4" />

              {/* Products */}
              <h3 className="font-semibold text-gray-700 text-sm mb-3">
                Ordered Products
              </h3>

              <div className="space-y-3">

                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 items-center"
                  >

                    {item.product_image && (
                      <img
                        src={item.product_image.startsWith("http")
                          ? item.product_image
                          : `/uploads/${item.product_image}`}
                        alt={item.product_title}
                        className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                      />
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {item.product_title}
                      </p>

                      <p className="text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-semibold whitespace-nowrap">
                      {formatCurrency(
                        item.subtotal,
                        order.currency
                      )}
                    </p>

                  </div>
                ))}

                {items.length === 0 && (
                  <p className="text-sm text-gray-400">
                    No product details available.
                  </p>
                )}

              </div>

              <div className="border-t border-gray-100 my-4" />

              {/* Amount */}
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">
                  Total Paid
                </span>

                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(
                    order.total_amount,
                    order.currency
                  )}
                </span>
              </div>

              <div className="mt-4 space-y-2">

                <p className="text-xs text-gray-400 break-all">
                  Payment Reference: {order.payment_reference || "N/A"}
                </p>

                <p className="text-xs text-gray-400 break-all">
                  Transaction ID: {order.flutterwave_transaction_id || "N/A"}
                </p>

                <p className="text-xs text-gray-400">
                  Order Status: {order.order_status}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center mt-4">

          <div className="text-4xl mb-3">📦</div>

          <h3 className="font-semibold text-gray-700">
            No successful transactions found
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            {search
              ? "Try another search keyword."
              : "Successful customer payments will appear here."}
          </p>

        </div>
      )}

      {/* Footer */}
      {filteredOrders.length > 0 && (
        <div className="mt-5 text-sm text-gray-500">
          Showing {filteredOrders.length} of {successfulOrders.length} successful transactions
        </div>
      )}

    </div>
  );
};

export default TransactionsSuccessful;
