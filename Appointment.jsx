import { supabase } from "../supabaseClient";

const bookAppointment = async (
  patientId,
  doctorId,
  appointmentDate
) => {

  const { error } = await supabase
    .from("appointments")
    .insert([
      {
        patient_id: patientId,
        doctor_id: doctorId,
        appointment_date: appointmentDate,
      },
    ]);

  if (!error) {
    alert("Appointment Booked");
  }
};

export default bookAppointment;