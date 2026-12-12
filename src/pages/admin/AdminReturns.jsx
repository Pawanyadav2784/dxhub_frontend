import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  FaArrowLeft,
  FaCheck,
  FaExchangeAlt,
  FaMoneyBillWave,
  FaTimes,
  FaTruck,
  FaSyncAlt,
  FaUndo,
  FaBoxOpen,
  FaCheckCircle,
  FaClock,
  FaExternalLinkAlt
} from "react-icons/fa"
import returnService from "../../services/returnService"

const STATUS_BADGES = {
  requested: { label: "Requested", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  approved: { label: "Approved", cls: "bg-blue-100 text-blue-800 border-blue-200" },
  "pickup-scheduled": { label: "Pickup Scheduled", cls: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  "picked-up": { label: "Picked Up", cls: "bg-sky-100 text-sky-800 border-sky-200" },
  received: { label: "Received at Hub", cls: "bg-slate-200 text-slate-800 border-slate-300" },
  "qc-passed": { label: "QC Passed", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  "qc-failed": { label: "QC Failed", cls: "bg-rose-100 text-rose-800 border-rose-200" },
  "refund-processing": { label: "Refund Processing", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  refunded: { label: "Refunded", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  "exchange-processing": { label: "Exchange Processing", cls: "bg-purple-100 text-purple-800 border-purple-200" },
  "exchange-shipped": { label: "Replacement Shipped", cls: "bg-purple-100 text-purple-800 border-purple-200" },
  completed: { label: "Completed", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  rejected: { label: "Rejected", cls: "bg-rose-100 text-rose-800 border-rose-200" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200" }
}

const AdminReturns = ({ embedded = false }) => {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [workingId, setWorkingId] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [toast, setToast] = useState("")

  // Pickup Modal State
  const [pickupModalRequest, setPickupModalRequest] = useState(null)
  const [pickupProvider, setPickupProvider] = useState("Shiprocket")
  const [pickupTracking, setPickupTracking] = useState("")

  // Reject Modal State
  const [rejectModalRequest, setRejectModalRequest] = useState(null)
  const [rejectReason, setRejectReason] = useState("")

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(""), 3200)
  }

  const loadRequests = async () => {
    setRefreshing(true)
    try {
      const data = await returnService.getAllRequests()
      setRequests(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Failed to fetch return requests:", err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const runAction = async (id, action, successMsg) => {
    setWorkingId(id)
    try {
      const updated = await action()
      setRequests((current) =>
        current.map((req) => (req._id === id ? updated : req))
      )
      if (successMsg) showToast(successMsg)
    } catch (error) {
      alert(error.response?.data?.message || "Action failed")
    } finally {
      setWorkingId("")
    }
  }

  const updateStatus = (request, status, extra = {}, note = "") => {
    return runAction(
      request._id,
      () => returnService.updateStatus(request._id, { status, note, ...extra }),
      `Request ${request.rmaNumber} updated to "${status.replaceAll("-", " ")}"`
    )
  }

  const submitPickupSchedule = (e) => {
    e.preventDefault()
    if (!pickupModalRequest || !pickupTracking.trim()) return
    const reqTarget = pickupModalRequest
    setPickupModalRequest(null)
    updateStatus(
      reqTarget,
      "pickup-scheduled",
      {
        pickup: {
          provider: pickupProvider.trim() || "Shiprocket",
          trackingNumber: pickupTracking.trim(),
          scheduledAt: new Date().toISOString()
        }
      },
      `Reverse pickup scheduled via ${pickupProvider}`
    )
    setPickupTracking("")
  }

  const submitReject = (e) => {
    e.preventDefault()
    if (!rejectModalRequest || !rejectReason.trim()) return
    const reqTarget = rejectModalRequest
    setRejectModalRequest(null)
    updateStatus(reqTarget, "rejected", { rejectionReason: rejectReason.trim() })
    setRejectReason("")
  }

  const filteredRequests = requests.filter((r) => {
    if (statusFilter === "all") return true
    if (statusFilter === "pending") return r.status === "requested"
    if (statusFilter === "in-progress") {
      return ["approved", "pickup-scheduled", "picked-up", "received", "qc-passed", "refund-processing", "exchange-processing", "exchange-shipped"].includes(r.status)
    }
    if (statusFilter === "closed") return ["refunded", "completed", "rejected", "cancelled", "qc-failed"].includes(r.status)
    return r.status === statusFilter
  })

  const pendingCount = requests.filter((r) => r.status === "requested").length
  const inProgressCount = requests.filter((r) =>
    ["approved", "pickup-scheduled", "picked-up", "received", "qc-passed", "refund-processing", "exchange-processing", "exchange-shipped"].includes(r.status)
  ).length
  const completedCount = requests.filter((r) => ["refunded", "completed"].includes(r.status)).length

  return (
    <div className={embedded ? "space-y-6 font-sans" : "min-h-screen bg-slate-50 text-slate-900 font-sans"}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-500/50">
          <FaCheckCircle className="text-emerald-400 text-lg shrink-0" />
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      {/* Standalone Header Bar (hidden when embedded inside AdminDashboard tabs) */}
      {!embedded && (
        <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => navigate("/admin")}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-bold border border-slate-700 transition cursor-pointer"
              >
                <FaArrowLeft size={11} />
                <span>Admin Dashboard</span>
              </button>

              <div className="h-6 w-px bg-slate-700 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/dxhub_logo_clean.png"
                    alt="DXHUB"
                    className="w-full h-full object-contain"
                    onError={(e) => { e.currentTarget.src = "/dxhub_logo.png" }}
                  />
                </div>
                <div>
                  <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white leading-tight">
                    Returns &amp; Exchange Desk
                  </h1>
                  <p className="text-[11px] text-slate-400 hidden sm:block">
                    Approve pickup, inspect returns, issue refunds &amp; replacements
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={loadRequests}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
              >
                <FaSyncAlt className={refreshing ? "animate-spin text-blue-400" : ""} size={11} />
                <span>Refresh</span>
              </button>
              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
              >
                <span>Website</span>
                <FaExternalLinkAlt size={10} />
              </Link>
            </div>
          </div>
        </header>
      )}

      {embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 sm:px-5 border border-slate-200/80 shadow-2xs">
          <div>
            <h2 className="text-base font-black text-slate-900">Returns &amp; Exchange Requests</h2>
            <p className="text-xs text-slate-500">Approve pickup, inspect returns, issue refunds and create replacements</p>
          </div>
          <button
            onClick={loadRequests}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition cursor-pointer self-start sm:self-auto"
          >
            <FaSyncAlt className={refreshing ? "animate-spin text-blue-600" : ""} size={11} />
            <span>Refresh Requests</span>
          </button>
        </div>
      )}

      <div className={embedded ? "space-y-6" : "max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6"}>
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Requests</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{requests.length}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FaUndo size={18} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Approval</p>
              <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FaClock size={18} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pickup &amp; QC Active</p>
              <p className="text-2xl font-black text-indigo-600 mt-1">{inProgressCount}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FaTruck size={18} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Refunded / Completed</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">{completedCount}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FaCheckCircle size={18} />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All (${requests.length})` },
              { id: "pending", label: `Pending (${pendingCount})` },
              { id: "in-progress", label: `In Progress (${inProgressCount})` },
              { id: "closed", label: "Completed / Closed" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Showing {filteredRequests.length} request(s)
          </span>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">Loading return &amp; exchange requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200/90 shadow-xs text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <FaBoxOpen size={28} />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              No Return or Exchange Requests Found
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 max-w-md mx-auto">
              Jab bhi koi customer app ya website se kisi order par &ldquo;Return / Exchange&rdquo; submit karega, uski poori detail aur approve/pickup buttons yahan dikhenge.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredRequests.map((request) => {
              const badge = STATUS_BADGES[request.status] || {
                label: request.status,
                cls: "bg-slate-100 text-slate-800 border-slate-200"
              }
              return (
                <article
                  key={request._id}
                  className="bg-white rounded-2xl shadow-xs border border-slate-200/90 p-6 text-slate-900"
                >
                  <div className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs font-mono font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg">
                          {request.rmaNumber || `#RMA-${String(request._id).slice(-6).toUpperCase()}`}
                        </span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {request.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-2 font-medium">
                        Customer: <strong className="text-slate-900">{request.user?.name || "DXHUB Customer"}</strong>{" "}
                        ({request.user?.email || request.user?.phone || "Verified Buyer"}) • Order:{" "}
                        <strong className="text-slate-900">
                          {request.order?.orderNumber || `#${String(request.order?._id || "").slice(-6).toUpperCase()}`}
                        </strong>
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <p className="font-semibold text-slate-700">
                        {new Date(request.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {/* Items Grid */}
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 my-5">
                    {(request.items || []).map((item, idx) => (
                      <div
                        key={item._id || idx}
                        className="border border-slate-200 bg-slate-50/60 rounded-xl p-3.5 flex gap-3 items-center"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                            <FaBoxOpen size={18} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-xs truncate">{item.name}</p>
                          <p className="text-xs font-semibold text-slate-700 mt-0.5">
                            Qty: {item.quantity} • ₹{Number(item.unitPrice || 0).toLocaleString("en-IN")}
                          </p>
                          <p className="text-[11px] text-rose-700 font-medium mt-1">
                            Reason: {item.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Evidence & Tracking Pills */}
                  {request.pickup?.trackingNumber && (
                    <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl mb-4 text-xs text-blue-900">
                      Reverse Pickup Scheduled: <strong>{request.pickup.provider}</strong> • AWB:{" "}
                      <strong className="font-mono">{request.pickup.trackingNumber}</strong>
                    </div>
                  )}
                  {request.refund?.razorpayRefundId && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl mb-4 text-xs text-emerald-900">
                      Refund Processed: <strong>₹{request.refund.amount}</strong> • Ref ID:{" "}
                      <strong className="font-mono">{request.refund.razorpayRefundId}</strong>
                    </div>
                  )}
                  {request.replacementOrder && (
                    <div className="bg-purple-50 border border-purple-200 p-3 rounded-xl mb-4 text-xs text-purple-900">
                      Replacement Order Created: <strong className="font-mono">{request.replacementOrder.orderNumber}</strong>
                    </div>
                  )}
                  {request.rejectionReason && (
                    <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl mb-4 text-xs text-rose-900">
                      Rejection Reason: <strong>{request.rejectionReason}</strong>
                    </div>
                  )}

                  {/* Workflow Action Buttons */}
                  <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                    {request.status === "requested" && (
                      <>
                        <button
                          disabled={workingId === request._id}
                          onClick={() => updateStatus(request, "approved")}
                          className="action-button bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <FaCheck size={11} /> Approve Return
                        </button>
                        <button
                          disabled={workingId === request._id}
                          onClick={() => {
                            setRejectModalRequest(request)
                            setRejectReason("")
                          }}
                          className="action-button bg-rose-600 hover:bg-rose-700 text-white"
                        >
                          <FaTimes size={11} /> Reject
                        </button>
                      </>
                    )}
                    {request.status === "approved" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() => {
                          setPickupModalRequest(request)
                          setPickupProvider("Shiprocket")
                          setPickupTracking(`REV-${Date.now().toString().slice(-6)}`)
                        }}
                        className="action-button bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <FaTruck size={11} /> Schedule Reverse Pickup
                      </button>
                    )}
                    {request.status === "pickup-scheduled" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() => updateStatus(request, "picked-up")}
                        className="action-button bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <FaTruck size={11} /> Mark Picked Up
                      </button>
                    )}
                    {request.status === "picked-up" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() => updateStatus(request, "received")}
                        className="action-button bg-slate-800 hover:bg-slate-900 text-white"
                      >
                        <FaCheck size={11} /> Mark Received at Hub
                      </button>
                    )}
                    {request.status === "received" && (
                      <>
                        <button
                          disabled={workingId === request._id}
                          onClick={() => updateStatus(request, "qc-passed")}
                          className="action-button bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <FaCheck size={11} /> QC Passed
                        </button>
                        <button
                          disabled={workingId === request._id}
                          onClick={() => updateStatus(request, "qc-failed")}
                          className="action-button bg-rose-600 hover:bg-rose-700 text-white"
                        >
                          <FaTimes size={11} /> QC Failed
                        </button>
                      </>
                    )}
                    {request.status === "qc-passed" && request.type === "return" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() =>
                          runAction(
                            request._id,
                            () => returnService.processRefund(request._id),
                            "Refund processed & stock restored!"
                          )
                        }
                        className="action-button bg-emerald-700 hover:bg-emerald-800 text-white"
                      >
                        <FaMoneyBillWave size={12} /> Issue Refund &amp; Restock
                      </button>
                    )}
                    {request.status === "qc-passed" && request.type === "exchange" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() =>
                          runAction(
                            request._id,
                            () => returnService.processExchange(request._id),
                            "Replacement order created!"
                          )
                        }
                        className="action-button bg-purple-700 hover:bg-purple-800 text-white"
                      >
                        <FaExchangeAlt size={12} /> Create Replacement Order
                      </button>
                    )}
                    {request.status === "exchange-processing" && request.replacementOrder && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() => updateStatus(request, "exchange-shipped")}
                        className="action-button bg-purple-700 hover:bg-purple-800 text-white"
                      >
                        <FaTruck size={11} /> Mark Replacement Shipped
                      </button>
                    )}
                    {request.status === "exchange-shipped" && (
                      <button
                        disabled={workingId === request._id}
                        onClick={() => updateStatus(request, "completed")}
                        className="action-button bg-emerald-700 hover:bg-emerald-800 text-white"
                      >
                        <FaCheck size={11} /> Complete Exchange
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Pickup Schedule Modal */}
      {pickupModalRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={submitPickupSchedule}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-slate-900"
          >
            <h3 className="text-base font-extrabold text-slate-900">Schedule Reverse Pickup</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Courier Partner</label>
              <input
                type="text"
                required
                value={pickupProvider}
                onChange={(e) => setPickupProvider(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tracking / AWB Number</label>
              <input
                type="text"
                required
                value={pickupTracking}
                onChange={(e) => setPickupTracking(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPickupModalRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                Confirm Pickup
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={submitReject}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-slate-900"
          >
            <h3 className="text-base font-extrabold text-slate-900">Reject Return Request</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Rejection *</label>
              <textarea
                rows={3}
                required
                placeholder="Write clear reason visible to customer..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalRequest(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Reject Request
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .action-button {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.5rem 0.9rem;
          border-radius: 0.65rem;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .action-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}

export default AdminReturns
