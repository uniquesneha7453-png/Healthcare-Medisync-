import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    const { data } = await supabase
      .from("doctors")
      .select("*");

    setDoctors(data);
  };

  return (
    <div>
      {doctors.map((doctor) => (
        <div key={doctor.id}>
          <h3>{doctor.name}</h3>
          <p>{doctor.specialization}</p>
        </div>
      ))}
    </div>
  );
}
