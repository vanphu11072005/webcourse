import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../../../services/axiosClient";
import type { Order } from "../../../types/order";
import { FaArrowLeft } from "react-icons/fa";

export default function OrderEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`/orders/${id}`)
        .then((res) => {
          const orderData = res.data.data;
          setOrder(orderData);
          setPaymentStatus(orderData.paymentStatus || "");
          setStatus(orderData.status || "");
        })
        .catch((err) => {
          console.error("Lỗi khi fetch order:", err);
          setOrder(null);
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!paymentStatus) {
      newErrors.paymentStatus = "Vui lòng chọn trạng thái thanh toán.";
    }
    
    if (!status) {
      newErrors.status = "Vui lòng chọn trạng thái đơn hàng.";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await axios.put(`/orders/${id}`, {
        paymentStatus,
        status,
      });

      alert("Cập nhật đơn hàng thành công!");
      navigate(`/admin/orders/${id}`);
    } catch (err: any) {
      console.error("Lỗi khi cập nhật đơn hàng:", err);
      alert(
        err?.response?.data?.message || 
        "Đã xảy ra lỗi khi cập nhật đơn hàng"
      );
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <p className="text-gray-600 text-lg">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-6 flex flex-col items-center 
                      justify-center min-h-screen">
        <p className="text-red-600 text-lg font-semibold">
          Không tìm thấy dữ liệu đơn hàng
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 bg-indigo-600 hover:bg-indigo-700 
                     text-white font-medium px-6 py-2 rounded-lg"
        >
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl text-center font-extrabold 
                       text-indigo-600 tracking-wide">
          Chỉnh sửa đơn hàng
        </h1>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 bg-gray-500 
                     hover:bg-gray-600 text-white px-4 py-2 
                     rounded-lg transition-all"
        >
          <FaArrowLeft />
          Quay lại
        </button>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Thông tin đơn hàng */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Mã đơn hàng:</span> {order.id}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              <span className="font-semibold">Khách hàng:</span>{" "}
              {order.user?.name || "Ẩn danh"}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              <span className="font-semibold">Tổng tiền:</span>{" "}
              {Number(order.totalAmount).toLocaleString("vi-VN")} đ
            </p>
          </div>

          {/* Trạng thái thanh toán */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái thanh toán <span className="text-red-500">*</span>
            </label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 
                         focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Chọn trạng thái thanh toán --</option>
              <option value="unpaid">Chưa thanh toán (unpaid)</option>
              <option value="paid">Đã thanh toán (paid)</option>
              <option value="failed">Thất bại (failed)</option>
            </select>
            {errors.paymentStatus && (
              <p className="text-red-500 text-sm mt-1">
                {errors.paymentStatus}
              </p>
            )}
          </div>

          {/* Trạng thái đơn hàng */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái đơn hàng <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 
                         focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Chọn trạng thái đơn hàng --</option>
              <option value="pending">Chờ xử lý (pending)</option>
              <option value="paid">Đã thanh toán (paid)</option>
              <option value="cancelled">Đã hủy (cancelled)</option>
            </select>
            {errors.status && (
              <p className="text-red-500 text-sm mt-1">{errors.status}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 
                         text-white font-medium px-6 py-3 rounded-lg 
                         transition-all shadow-md hover:shadow-lg"
            >
              Lưu thay đổi
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 bg-gray-500 hover:bg-gray-600 
                         text-white font-medium px-6 py-3 rounded-lg 
                         transition-all"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
