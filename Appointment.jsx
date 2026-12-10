
import { supabase } from "../supabaseClient";

const bookAppointment = async (
  doctorId,
  appointmentDate,
  appointmentTime,
  reason = "General consultation"
) => {
  try {
    // 1. Get the currently logged-in patient
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("Please log in before booking an appointment.");
    }

    // 2. Get the selected doctor's department
    const { data: doctor, error: doctorError } = await supabase
      .from("doctors")
      .select("id, department_id, is_active")
      .eq("id", doctorId)
      .single();

    if (doctorError) throw doctorError;

    if (!doctor.is_active) {
      throw new Error("This doctor is currently unavailable.");
    }

    // 3. Convert selected date and time into timestamps
    const startDate = new Date(
      `${appointmentDate}T${appointmentTime}:00`
    );

    if (Number.isNaN(startDate.getTime())) {
      throw new Error("Invalid appointment date or time.");
    }

    if (startDate <= new Date()) {
      throw new Error("Please select a future appointment time.");
    }

    // 4. Calculate 30-minute appointment duration
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

    // 5. Save appointment in Supabase
    const { data, error } = await supabase
      .from("appointments")
      .insert([
        {
          patient_id: user.id,
          doctor_id: doctor.id,
          department_id: doctor.department_id,
          start_at: startDate.toISOString(),
          end_at: endDate.toISOString(),
          appointment_type: "consultation",
          reason: reason,
          status: "pending",
        },
      ])
      .select()
      .single();

    if (error) throw error;

    alert("Appointment booked successfully!");

    return data;

  } catch (error) {
    console.error("Appointment booking error:", error);
    alert(error.message || "Unable to book appointment.");

    return null;
  }
};

export default bookAppointment;
