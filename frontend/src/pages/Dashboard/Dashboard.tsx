import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { axiosPublic } from "../../api/axiosPublic";
import { useCurrentUser } from "../../hooks/useCurrentUser";

interface Product {
  productId: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

interface ShippingAddress {
  fullName: string;
  email: string;
  phoneNumber: string;
  streetAddress: string;
  city: string;
  postalCode: string;
}

interface Order {
  _id: string;
  userId: string;
  stripeSessionId?: string;
  products: Product[];
  totalPrice: number;
  shippingAddress: ShippingAddress;
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus: "pending" | "completed" | "failed" | "refunded";
  createdAt: string;
  updatedAt: string;
}

const Dashboard: FC = (): JSX.Element => {
  const navigate = useNavigate();
  const { user, authLoading } = useCurrentUser();

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["orders-list"],
    queryFn: async () => {
      const res = await axiosPublic.get("/users/dashboard", {
        withCredentials: true,
      });
      return res.data;
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-color"></div>
          <p className="text-primary-color mt-4 font-openSans">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h1 className="font-playFairDisplay text-3xl font-bold text-gray-800 mb-4">
            Please Log In
          </h1>
          <p className="text-gray-600 font-openSans mb-8">
            You need to be logged in to view your dashboard.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="bg-primary-color text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-all"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const getOrderStatusColor = (
    status: Order["orderStatus"]
  ): { bg: string; text: string } => {
    const colors = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
      processing: { bg: "bg-blue-100", text: "text-blue-800" },
      shipped: { bg: "bg-orange-100", text: "text-orange-800" },
      delivered: { bg: "bg-green-100", text: "text-green-800" },
      cancelled: { bg: "bg-red-100", text: "text-red-800" },
    };
    return colors[status];
  };

  const getPaymentStatusColor = (
    status: Order["paymentStatus"]
  ): { bg: string; text: string } => {
    const colors = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
      completed: { bg: "bg-green-100", text: "text-green-800" },
      failed: { bg: "bg-red-100", text: "text-red-800" },
      refunded: { bg: "bg-gray-100", text: "text-gray-800" },
    };
    return colors[status];
  };

  const totalSpent = orders?.reduce(
    (sum, order) => sum + order.totalPrice,
    0
  ) || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders =
    orders?.filter((order) => order.orderStatus === "pending").length || 0;
  const completedOrders =
    orders?.filter((order) => order.orderStatus === "delivered").length || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playFairDisplay text-4xl font-bold text-gray-800 mb-2">
            My Dashboard
          </h1>
          <p className="text-gray-600 font-openSans">
            Track your orders and manage your purchases
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Orders */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-openSans mb-1">
                  Total Orders
                </p>
                <p className="text-3xl font-bold text-gray-800 font-playFairDisplay">
                  {totalOrders}
                </p>
              </div>
              <div className="bg-primary-color bg-opacity-10 p-3 rounded-full">
                <svg
                  className="w-8 h-8 text-primary-color"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Total Spent */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-openSans mb-1">
                  Total Spent
                </p>
                <p className="text-3xl font-bold text-primary-color font-playFairDisplay">
                  ${totalSpent}
                </p>
              </div>
              <div className="bg-primary-color bg-opacity-10 p-3 rounded-full">
                <svg
                  className="w-8 h-8 text-primary-color"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-openSans mb-1">
                  Pending Orders
                </p>
                <p className="text-3xl font-bold text-yellow-600 font-playFairDisplay">
                  {pendingOrders}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <svg
                  className="w-8 h-8 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Completed Orders */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-openSans mb-1">
                  Completed
                </p>
                <p className="text-3xl font-bold text-green-600 font-playFairDisplay">
                  {completedOrders}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 md:px-8 py-6 border-b border-gray-200">
            <h2 className="font-playFairDisplay text-2xl font-bold text-gray-800">
              Recent Orders
            </h2>
          </div>

          {!orders || orders.length === 0 ? (
            <div className="p-12 text-center">
              <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                <svg
                  className="w-16 h-16 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <h3 className="font-playFairDisplay text-xl font-semibold text-gray-800 mb-2">
                No Orders Yet
              </h3>
              <p className="text-gray-600 font-openSans mb-6">
                Start shopping to see your orders here
              </p>
              <button
                onClick={() => navigate("/shop")}
                className="bg-primary-color text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-all font-openSans"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {orders.map((order) => {
                const orderStatusColors = getOrderStatusColor(
                  order.orderStatus
                );
                const paymentStatusColors = getPaymentStatusColor(
                  order.paymentStatus
                );

                return (
                  <div key={order._id} className="p-6 md:p-8 hover:bg-gray-50 transition-colors">
                    {/* Order Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-gray-800 font-openSans">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${orderStatusColors.bg} ${orderStatusColors.text}`}
                          >
                            {order.orderStatus.charAt(0).toUpperCase() +
                              order.orderStatus.slice(1)}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentStatusColors.bg} ${paymentStatusColors.text}`}
                          >
                            {order.paymentStatus.charAt(0).toUpperCase() +
                              order.paymentStatus.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 font-openSans">
                          Placed on{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </p>
                      </div>

                      <div className="text-left md:text-right">
                        <p className="text-sm text-gray-500 font-openSans mb-1">
                          Total Amount
                        </p>
                        <p className="text-2xl font-bold text-primary-color font-playFairDisplay">
                          ${order.totalPrice}
                        </p>
                      </div>
                    </div>

                    {/* Products */}
                    <div className="mb-4">
                      <div className="space-y-3">
                        {order.products.map((product, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                          >
                            {product.image && (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-16 h-16 object-cover rounded"
                              />
                            )}
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800 font-openSans">
                                {product.name}
                              </h4>
                              <p className="text-sm text-gray-500 font-openSans">
                                Quantity: {product.quantity} × ${product.price}
                              </p>
                            </div>
                            <p className="font-semibold text-gray-800 font-openSans">
                              ${product.price * product.quantity}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2 font-openSans">
                          Shipping To:
                        </p>
                        <div className="text-sm text-gray-600 font-openSans space-y-1">
                          <p className="font-semibold text-gray-800">
                            {order.shippingAddress.fullName}
                          </p>
                          <p>{order.shippingAddress.streetAddress}</p>
                          <p>
                            {order.shippingAddress.city},{" "}
                            {order.shippingAddress.postalCode}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2 font-openSans">
                          Contact Information:
                        </p>
                        <div className="text-sm text-gray-600 font-openSans space-y-1">
                          <p>{order.shippingAddress.email}</p>
                          <p>{order.shippingAddress.phoneNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
