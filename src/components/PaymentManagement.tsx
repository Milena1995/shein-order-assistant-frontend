import { useState, useEffect } from "react";
import {
  CreditCard,
  Clock,
  Ban,
  Users,
  Search,
  Filter,
  Loader2,
  Check,
  X,
  Calendar,
  DollarSign,
  ExternalLink,
  Link,
} from "lucide-react";
import { OrderHistoryRow } from "../types";
import apiService from "../services/api";

interface ClientPayment {
  orderId: string;
  orderDate: string;
  clientName: string;
  clientEmail: string;
  totalUsd: number;
  totalMur: number;
  paymentStatus: "pending" | "paid" | "cancelled";
  emailSuccess: boolean;
  cartLinks?: string[];
}

const PaymentManagement = () => {
  const [payments, setPayments] = useState<ClientPayment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<ClientPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "paid" | "cancelled"
  >("all");
  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [paymentUpdateLoading, setPaymentUpdateLoading] = useState<
    string | null
  >(null);

  useEffect(() => {
    loadPayments();
  }, []);

  useEffect(() => {
    filterPayments();
  }, [payments, searchQuery, statusFilter, orderFilter]);

  const loadPayments = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getOrderHistoryWithLinks();

      if (response.success) {
        // Transform order history into payment records
        const paymentRecords: ClientPayment[] = response.orders.map(
          (order) => ({
            orderId: order.id,
            orderDate: order.timestamp,
            clientName: order.name,
            clientEmail: order.client_email,
            totalUsd: order.total_usd,
            totalMur: order.total_mur,
            paymentStatus: order.payment_status || "pending",
            emailSuccess: order.email_success === 1,
            cartLinks: order.cartLinks || [
              // Liens d'exemple pour les anciennes commandes (à supprimer après test)
              "https://fr.shein.com/cart/share/landing?group_id=123456",
              "https://fr.shein.com/cart/share/landing?group_id=789012",
            ],
          })
        );

        setPayments(paymentRecords);
        setError("");
      } else {
        setError("Erreur lors du chargement des paiements");
      }
    } catch (error: any) {
      console.error("Payment loading error:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  const filterPayments = () => {
    let filtered = payments;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (payment) =>
          payment.clientName
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          payment.clientEmail
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          payment.orderId.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (payment) => payment.paymentStatus === statusFilter
      );
    }

    // Filter by order
    if (orderFilter !== "all") {
      filtered = filtered.filter((payment) => payment.orderId === orderFilter);
    }

    setFilteredPayments(filtered);
  };

  const updatePaymentStatus = async (
    orderId: string,
    clientEmail: string,
    status: "pending" | "paid" | "cancelled"
  ) => {
    const loadingKey = `${orderId}-${clientEmail}`;
    try {
      setPaymentUpdateLoading(loadingKey);
      const response = await apiService.updatePaymentStatus(
        orderId,
        clientEmail,
        status
      );

      if (response.success) {
        // Update local state
        setPayments(
          payments.map((payment) =>
            payment.orderId === orderId && payment.clientEmail === clientEmail
              ? { ...payment, paymentStatus: status }
              : payment
          )
        );
      } else {
        setError("Failed to update payment status");
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      setError("Failed to update payment status");
    } finally {
      setPaymentUpdateLoading(null);
    }
  };

  const getStatusIcon = (status: "pending" | "paid" | "cancelled") => {
    switch (status) {
      case "paid":
        return <CreditCard className="h-4 w-4 text-green-500" />;
      case "cancelled":
        return <Ban className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusText = (status: "pending" | "paid" | "cancelled") => {
    switch (status) {
      case "paid":
        return "Payé";
      case "cancelled":
        return "Annulé";
      default:
        return "En attente";
    }
  };

  const getStatusColor = (status: "pending" | "paid" | "cancelled") => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get unique orders for filter dropdown
  const uniqueOrders = Array.from(new Set(payments.map((p) => p.orderId)))
    .map((orderId) => {
      const firstPayment = payments.find((p) => p.orderId === orderId);
      return {
        id: orderId,
        date: firstPayment?.orderDate || "",
        clientCount: payments.filter((p) => p.orderId === orderId).length,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Statistics
  const stats = {
    total: payments.length,
    paid: payments.filter((p) => p.paymentStatus === "paid").length,
    pending: payments.filter((p) => p.paymentStatus === "pending").length,
    cancelled: payments.filter((p) => p.paymentStatus === "cancelled").length,
    totalAmount: payments.reduce((sum, p) => sum + p.totalMur, 0),
    paidAmount: payments
      .filter((p) => p.paymentStatus === "paid")
      .reduce((sum, p) => sum + p.totalMur, 0),
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex items-center space-x-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg text-gray-600">
            Chargement des paiements...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-blue-600 p-3 rounded-xl shadow-lg">
          <CreditCard className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Gestion des Paiements
          </h2>
          <p className="text-sm text-gray-500 font-medium">
            Suivez et gérez les paiements de chaque client individuellement
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-xl shadow-lg">
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-500">Total Clients</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center space-x-3">
            <CreditCard className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-500">Clients Payés</p>
              <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center space-x-3">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-sm text-gray-500">En Attente</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center space-x-3">
            <DollarSign className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-sm text-gray-500">Montant Collecté</p>
              <p className="text-2xl font-bold text-purple-600">
                Rs {stats.paidAmount.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Rechercher par nom, email ou ID commande..."
            />
          </div>

          {/* Order Filter */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
            >
              <option value="all">Toutes les commandes</option>
              {uniqueOrders.map((order) => (
                <option key={order.id} value={order.id}>
                  {formatDate(order.date)} - {order.clientCount} client
                  {order.clientCount > 1 ? "s" : ""} ({order.id.slice(0, 8)}...)
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="paid">Payé</option>
              <option value="cancelled">Annulé</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <p className="text-sm text-gray-600">
            {filteredPayments.length} client
            {filteredPayments.length > 1 ? "s" : ""} trouvé
            {filteredPayments.length > 1 ? "s" : ""}
          </p>
          {orderFilter !== "all" && (
            <div className="flex items-center space-x-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg">
              <Calendar className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-blue-700 font-medium">
                Commande: {orderFilter.slice(0, 8)}...
              </span>
              <button
                onClick={() => setOrderFilter("all")}
                className="text-blue-500 hover:text-blue-700 ml-1"
                title="Voir toutes les commandes"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payment List */}
      {filteredPayments.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-xl font-semibold mb-2 text-gray-700">
            {searchQuery || statusFilter !== "all"
              ? "Aucun résultat"
              : "Aucun paiement"}
          </p>
          <p className="text-sm text-gray-500">
            {searchQuery || statusFilter !== "all"
              ? "Essayez de modifier vos filtres"
              : "Les paiements apparaîtront ici après création de commandes"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPayments.map((payment) => {
            const loadingKey = `${payment.orderId}-${payment.clientEmail}`;
            const isUpdating = paymentUpdateLoading === loadingKey;

            return (
              <div
                key={`${payment.orderId}-${payment.clientEmail}`}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  {/* Client Info */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {payment.clientName}
                      </h3>
                      <div
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          payment.paymentStatus
                        )}`}
                      >
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(payment.paymentStatus)}
                          <span>{getStatusText(payment.paymentStatus)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <span className="font-medium">Email:</span>{" "}
                          {payment.clientEmail}
                        </div>
                        <div>
                          <span className="font-medium">Commande:</span>{" "}
                          {payment.orderId.slice(0, 8)}...
                        </div>
                        <div>
                          <span className="font-medium">Date:</span>{" "}
                          {formatDate(payment.orderDate)}
                        </div>
                      </div>

                      {/* Cart Links Row */}
                      {payment.cartLinks && payment.cartLinks.length > 0 && (
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Liens:</span>
                          <div className="flex flex-wrap gap-1">
                            {payment.cartLinks.map((link, index) => (
                              <a
                                key={index}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-xs font-medium transition-colors duration-200"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Panier {index + 1}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-4 mt-2 text-sm">
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4 text-green-500" />
                        <span className="font-medium">
                          ${payment.totalUsd.toFixed(2)}
                        </span>
                        <span className="text-gray-500">
                          / Rs {payment.totalMur.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {payment.emailSuccess ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <X className="h-4 w-4 text-red-500" />
                        )}
                        <span
                          className={
                            payment.emailSuccess
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          Email {payment.emailSuccess ? "envoyé" : "échoué"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-6">
                    {payment.paymentStatus !== "paid" && (
                      <button
                        onClick={() =>
                          updatePaymentStatus(
                            payment.orderId,
                            payment.clientEmail,
                            "paid"
                          )
                        }
                        disabled={isUpdating}
                        className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CreditCard className="h-4 w-4" />
                        )}
                        <span>Marquer payé</span>
                      </button>
                    )}

                    {payment.paymentStatus !== "cancelled" && (
                      <button
                        onClick={() =>
                          updatePaymentStatus(
                            payment.orderId,
                            payment.clientEmail,
                            "cancelled"
                          )
                        }
                        disabled={isUpdating}
                        className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Ban className="h-4 w-4" />
                        )}
                        <span>Annuler</span>
                      </button>
                    )}

                    {payment.paymentStatus !== "pending" && (
                      <button
                        onClick={() =>
                          updatePaymentStatus(
                            payment.orderId,
                            payment.clientEmail,
                            "pending"
                          )
                        }
                        disabled={isUpdating}
                        className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                        <span>En attente</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;
