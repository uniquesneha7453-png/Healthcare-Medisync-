import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";
import "./AppointmentManagement.css";

const AppointmentManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newStart, setNewStart] = useState("");
  const [newEnd, setNewEnd] = useState("");

  // Fetch appointments
  const fetchAppointments = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          id,
          patient_id,
          doctor_id,
          department_id,
          start_at,
          end_at,
          appointment_type,
          reason,
          status,
          created_at
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setAppointments(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Search and filter
  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        String(item.id).toLowerCase().includes(keyword) ||
        String(item.patient_id).toLowerCase().includes(keyword) ||
        String(item.doctor_id).toLowerCase().includes(keyword) ||
        String(item.reason || "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        item.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, search, statusFilter]);

  // Calculate statistics
  const statistics = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(
      (a) => a.status?.toLowerCase() === "pending"
    ).length,
    approved: appointments.filter(
      (a) => ["approved", "confirmed"].includes(
        a.status?.toLowerCase()
      )
    ).length,
    cancelled: appointments.filter(
      (a) => ["cancelled", "canceled"].includes(
        a.status?.toLowerCase()
      )
    ).length,
  }), [appointments]);

  // Update appointment status
  const updateStatus = async (id, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status} this appointment?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("appointments")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      setSuccess(`Appointment ${status} successfully.`);
      await fetchAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Open reschedule form
  const openReschedule = (appointment) => {
    setSelectedAppointment(appointment);

    setNewStart(
      appointment.start_at
        ? new Date(appointment.start_at)
            .toISOString()
            .slice(0, 16)
        : ""
    );

    setNewEnd(
      appointment.end_at
        ? new Date(appointment.end_at)
            .toISOString()
            .slice(0, 16)
        : ""
    );
  };

  // Save rescheduled appointment
  const saveReschedule = async (e) => {
    e.preventDefault();

    if (!selectedAppointment) return;

    if (
      !newStart ||
      !newEnd ||
      new Date(newEnd) <= new Date(newStart)
    ) {
      setError("Please enter a valid appointment time range.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("appointments")
        .update({
          start_at: new Date(newStart).toISOString(),
          end_at: new Date(newEnd).toISOString(),
          status: "pending",
        })
        .eq("id", selectedAppointment.id);

      if (error) throw error;

      setSelectedAppointment(null);
      setSuccess("Appointment rescheduled successfully.");
      await fetchAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Export appointment records
  const exportAppointments = () => {
    const headers = [
      "ID",
      "Patient ID",
      "Doctor ID",
      "Department ID",
      "Start Time",
      "End Time",
      "Appointment Type",
      "Reason",
      "Status",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredAppointments.map((a) => [
      a.id,
      a.patient_id,
      a.doctor_id,
      a.department_id,
      a.start_at,
      a.end_at,
      a.appointment_type,
      a.reason,
      a.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "MediSync_Appointments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="am-loading">
        <div className="am-spinner"></div>
        <h3>Loading Appointments...</h3>
      </div>
    );
  }

  return (
    <div className="am-container">

      {/* Header */}
      <header className="am-header">
        <div>
          <span className="am-label">MEDISYNC AI / MANAGEMENT</span>
          <h1>Appointment Management</h1>
          <p>Manage hospital appointments and patient bookings.</p>
        </div>

        <div className="am-actions">
          <button onClick={fetchAppointments} disabled={saving}>
            ↻ Refresh
          </button>

          <button className="am-export" onClick={exportAppointments}>
            ↓ Export CSV
          </button>
        </div>
      </header>

      {/* Notifications */}
      {error && (
        <div className="am-alert am-error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="am-alert am-success">
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* Statistics */}
      <section className="am-stats">
        <div className="am-stat-card">
          <span>Total Appointments</span>
          <h2>{statistics.total}</h2>
          <span className="am-stat-icon">📅</span>
        </div>

        <div className="am-stat-card">
          <span>Pending</span>
          <h2>{statistics.pending}</h2>
          <span className="am-stat-icon">⏳</span>
        </div>

        <div className="am-stat-card">
          <span>Approved</span>
          <h2>{statistics.approved}</h2>
          <span className="am-stat-icon">✓</span>
        </div>

        <div className="am-stat-card">
          <span>Cancelled</span>
          <h2>{statistics.cancelled}</h2>
          <span className="am-stat-icon">✕</span>
        </div>
      </section>

      {/* Appointment List */}
      <section className="am-panel">

        <div className="am-panel-header">
          <div>
            <h2>All Appointments</h2>
            <p>Search, filter and manage patient bookings.</p>
          </div>

          <span className="am-count">
            {filteredAppointments.length} records
          </span>
        </div>

        {/* Search and Filter */}
        <div className="am-filters">
          <input
            type="search"
            placeholder="Search patient, doctor, ID or reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>

        {/* Table */}
        <div className="am-table-wrapper">
          <table className="am-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient ID</th>
                <th>Doctor ID</th>
                <th>Appointment Date</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.map((item) => (
                <tr key={item.id}>
                  <td className="am-id">
                    {String(item.id).slice(0, 8)}
                  </td>

                  <td>{String(item.patient_id).slice(0, 8)}</td>

                  <td>{String(item.doctor_id).slice(0, 8)}</td>

                  <td>{formatDate(item.start_at)}</td>

                  <td>{item.appointment_type || "Consultation"}</td>

                  <td>
                    <span
                      className={`am-badge ${
                        item.status?.toLowerCase() || "unknown"
                      }`}
                    >
                      {item.status || "Unknown"}
                    </span>
                  </td>

                  <td>
                    <div className="am-row-actions">
                      <button
                        className="am-view"
                        onClick={() => setSelectedAppointment(item)}
                      >
                        View
                      </button>

                      {item.status?.toLowerCase() === "pending" && (
                        <button
                          className="am-approve"
                          disabled={saving}
                          onClick={() => updateStatus(item.id, "approved")}
                        >
                          Approve
                        </button>
                      )}

                      {!["cancelled", "canceled"].includes(
                        item.status?.toLowerCase()
                      ) && (
                        <>
                          <button
                            className="am-reschedule"
                            onClick={() => openReschedule(item)}
                          >
                            Reschedule
                          </button>

                          <button
                            className="am-cancel"
                            disabled={saving}
                            onClick={() => updateStatus(item.id, "cancelled")}
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan="7" className="am-empty">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="am-overlay">
          <div className="am-modal">
            <div className="am-modal-header">
              <h2>
                {newStart
                  ? "Reschedule Appointment"
                  : "Appointment Details"}
              </h2>

              <button
                onClick={() => {
                  setSelectedAppointment(null);
                  setNewStart("");
                  setNewEnd("");
                }}
              >
                ×
              </button>
            </div>

            {newStart ? (
              <form onSubmit={saveReschedule}>
                <label>New Start Time</label>
                <input
                  type="datetime-local"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  required
                />

                <label>New End Time</label>
                <input
                  type="datetime-local"
                  value={newEnd}
                  min={newStart}
                  onChange={(e) => setNewEnd(e.target.value)}
                  required
                />

                <button
                  className="am-save"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save New Schedule"}
                </button>
              </form>
            ) : (
              <div className="am-details">
                <p><strong>Appointment ID:</strong> {selectedAppointment.id}</p>
                <p><strong>Patient ID:</strong> {selectedAppointment.patient_id}</p>
                <p><strong>Doctor ID:</strong> {selectedAppointment.doctor_id}</p>
                <p><strong>Department ID:</strong> {selectedAppointment.department_id}</p>
                <p><strong>Start:</strong> {formatDate(selectedAppointment.start_at)}</p>
                <p><strong>End:</strong> {formatDate(selectedAppointment.end_at)}</p>
                <p><strong>Type:</strong> {selectedAppointment.appointment_type}</p>
                <p><strong>Reason:</strong> {selectedAppointment.reason || "Not provided"}</p>
                <p><strong>Status:</strong> {selectedAppointment.status}</p>
                <p><strong>Created:</strong> {formatDate(selectedAppointment.created_at)}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="am-footer">
        MediSync AI · Appointment Management System
      </footer>
    </div>
  );
};

export default AppointmentManagement;