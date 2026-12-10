import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";
import "./HospitalAnalytics.css";

const HospitalAnalytics = () => {
    const [stats, setStats] = useState({
        patients: 0,
        doctors: 0,
        departments: 0,
        appointments: 0,
        pending: 0,
        approved: 0,
        cancelled: 0,
    });

    const [appointments, setAppointments] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            // Fetch hospital statistics
            const [
                patientResult,
                doctorResult,
                departmentResult,
                appointmentResult,
            ] = await Promise.all([
                supabase.from("profiles").select("*", {
                    count: "exact",
                    head: true,
                }),
                supabase.from("doctors").select("*", {
                    count: "exact",
                    head: true,
                }),
                supabase.from("departments").select("*", {
                    count: "exact",
                    head: true,
                }),
                supabase.from("appointments").select("*", {
                    count: "exact",
                    head: true,
                }),
            ]);

            const countResults = [
                patientResult,
                doctorResult,
                departmentResult,
                appointmentResult,
            ];

            const failedCount = countResults.find((r) => r.error);
            if (failedCount) throw failedCount.error;

            // Fetch appointment records
            const { data, error: appointmentError } = await supabase
                .from("appointments")
                .select(
                    "id, appointment_date, appointment_time, status, reason"
                )
                .order("appointment_date", { ascending: false })
                .limit(1000);

            if (appointmentError) throw appointmentError;

            const records = data || [];

            const normalize = (value) =>
                String(value || "").toLowerCase().trim();

            const pending = records.filter(
                (a) => normalize(a.status) === "pending"
            ).length;

            const approved = records.filter((a) =>
                ["approved", "confirmed", "accepted"].includes(
                    normalize(a.status)
                )
            ).length;

            const cancelled = records.filter((a) =>
                ["cancelled", "canceled", "rejected"].includes(
                    normalize(a.status)
                )
            ).length;

            setStats({
                patients: patientResult.count || 0,
                doctors: doctorResult.count || 0,
                departments: departmentResult.count || 0,
                appointments: appointmentResult.count || 0,
                pending,
                approved,
                cancelled,
            });

            setAppointments(records);

            // Generate last six months' appointment statistics
            const months = [];

            for (let i = 5; i >= 0; i--) {
                const date = new Date();
                date.setDate(1);
                date.setMonth(date.getMonth() - i);

                months.push({
                    month: date.toLocaleString("en-US", {
                        month: "short",
                    }),
                    year: date.getFullYear(),
                    count: 0,
                });
            }

            records.forEach((appointment) => {
                if (!appointment.appointment_date) return;

                const date = new Date(
                    appointment.appointment_date + "T00:00:00"
                );

                const matchingMonth = months.find(
                    (m) =>
                        m.month ===
                        date.toLocaleString("en-US", { month: "short" }) &&
                        m.year === date.getFullYear()
                );

                if (matchingMonth) matchingMonth.count++;
            });

            setMonthlyData(months);
        } catch (err) {
            console.error("Hospital dashboard error:", err);
            setError(err.message || "Unable to load dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    // Filter appointment records
    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const matchesSearch =
                String(appointment.id)
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                String(appointment.reason || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                String(appointment.status || "").toLowerCase() ===
                statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [appointments, search, statusFilter]);

    // Export appointments as CSV
    const exportCSV = () => {
        const headers = [
            "Appointment ID",
            "Date",
            "Time",
            "Reason",
            "Status",
        ];

        const rows = filteredAppointments.map((a) => [
            a.id,
            a.appointment_date,
            a.appointment_time || "",
            a.reason || "",
            a.status || "",
        ]);

        const escapeCSV = (value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "medisync-appointments.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const maxCount = Math.max(
        ...monthlyData.map((item) => item.count),
        1
    );

    const cards = [
        {
            label: "Total Patients",
            value: stats.patients,
            icon: "👥",
            color: "blue",
        },
        {
            label: "Total Doctors",
            value: stats.doctors,
            icon: "🩺",
            color: "green",
        },
        {
            label: "Departments",
            value: stats.departments,
            icon: "🏥",
            color: "purple",
        },
        {
            label: "Appointments",
            value: stats.appointments,
            icon: "📅",
            color: "orange",
        },
    ];

    if (loading) {
        return (
            <div className="ha-loading">
                <div className="ha-spinner"></div>
                <h3>Loading MediSync Analytics...</h3>
                <p>Fetching hospital data from Supabase</p>
            </div>
        );
    }

    return (
        <div className="ha-container">

            {/* Dashboard Header */}
            <header className="ha-header">
                <div>
                    <span className="ha-eyebrow">
                        MEDISYNC AI / ADMIN PANEL
                    </span>

                    <h1>Hospital Analytics</h1>

                    <p>
                        Monitor hospital operations and performance.
                    </p>
                </div>

                <div className="ha-header-actions">
                    <button
                        className="ha-refresh"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>

                    <button
                        className="ha-export"
                        onClick={exportCSV}
                    >
                        ↓ Export CSV
                    </button>
                </div>
            </header>

            {error && (
                <div className="ha-error">
                    <span>{error}</span>
                    <button onClick={loadDashboard}>Retry</button>
                </div>
            )}

            {/* Statistics Cards */}
            <section className="ha-stats-grid">
                {cards.map((card) => (
                    <div
                        className="ha-stat-card"
                        key={card.label}
                    >
                        <div className="ha-stat-top">
                            <span>{card.label}</span>
                            <span className={`ha-icon ${card.color}`}>
                                {card.icon}
                            </span>
                        </div>

                        <h2>{card.value.toLocaleString("en-IN")}</h2>

                        <span className="ha-stat-note">
                            Database records
                        </span>
                    </div>
                ))}
            </section>

            {/* Appointment Status */}
            <section className="ha-panel">
                <div className="ha-panel-heading">
                    <div>
                        <h2>Appointment Status</h2>
                        <p>Current booking distribution</p>
                    </div>
                </div>

                <div className="ha-status-grid">
                    {[
                        {
                            name: "Pending",
                            value: stats.pending,
                            color: "#f59e0b",
                        },
                        {
                            name: "Approved",
                            value: stats.approved,
                            color: "#10b981",
                        },
                        {
                            name: "Cancelled",
                            value: stats.cancelled,
                            color: "#ef4444",
                        },
                    ].map((item) => (
                        <div className="ha-status-card" key={item.name}>
                            <div className="ha-status-title">
                                <span
                                    className="ha-status-dot"
                                    style={{ background: item.color }}
                                ></span>
                                {item.name}
                            </div>

                            <h3>{item.value}</h3>

                            <div className="ha-progress">
                                <div
                                    style={{
                                        width:
                                            stats.appointments > 0
                                                ? `${Math.min(
                                                    (item.value / stats.appointments) *
                                                    100,
                                                    100
                                                )}%`
                                                : "0%",
                                        background: item.color,
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Monthly Analytics */}
            <section className="ha-panel">
                <div className="ha-panel-heading">
                    <div>
                        <h2>Monthly Appointment Analytics</h2>
                        <p>Appointments over the last six months</p>
                    </div>
                </div>

                <div className="ha-chart">
                    {monthlyData.map((item) => (
                        <div
                            className="ha-chart-column"
                            key={`${item.month}-${item.year}`}
                        >
                            <span className="ha-chart-value">
                                {item.count}
                            </span>

                            <div className="ha-bar-area">
                                <div
                                    className="ha-bar"
                                    style={{
                                        height: `${(item.count / maxCount) * 100}%`,
                                        minHeight: item.count > 0 ? "6px" : "0",
                                    }}
                                ></div>
                            </div>

                            <span className="ha-month">
                                {item.month} {String(item.year).slice(-2)}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Appointment Management */}
            <section className="ha-panel">
                <div className="ha-panel-heading">
                    <div>
                        <h2>Appointment Records</h2>
                        <p>Search and monitor hospital bookings</p>
                    </div>

                    <span className="ha-record-count">
                        {filteredAppointments.length} records
                    </span>
                </div>

                <div className="ha-filters">
                    <input
                        type="text"
                        placeholder="Search ID or reason..."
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
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                <div className="ha-table-wrapper">
                    <table className="ha-table">
                        <thead>
                            <tr>
                                <th>Appointment ID</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Reason</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredAppointments.slice(0, 50).map((a) => (
                                <tr key={a.id}>
                                    <td className="ha-id">
                                        {String(a.id).slice(0, 8)}
                                    </td>

                                    <td>{a.appointment_date || "-"}</td>

                                    <td>{a.appointment_time || "-"}</td>

                                    <td>{a.reason || "General Consultation"}</td>

                                    <td>
                                        <span
                                            className={`ha-badge ${String(
                                                a.status || "unknown"
                                            )
                                                .toLowerCase()
                                                .replace(/\s+/g, "-")}`}
                                        >
                                            {a.status || "Unknown"}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {filteredAppointments.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="ha-empty">
                                        No appointment records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {filteredAppointments.length > 50 && (
                    <p className="ha-table-note">
                        Showing the first 50 matching records.
                    </p>
                )}
            </section>

            <footer className="ha-footer">
                MediSync AI · Hospital Management & Analytics
            </footer>

        </div>
    );
};

export default HospitalAnalytics;