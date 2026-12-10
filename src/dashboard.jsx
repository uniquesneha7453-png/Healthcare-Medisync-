import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function Dashboard() {

    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {

        const { data } = await supabase
            .from("appointments")
            .select("*");

        setAppointments(data);
    };

    return (
        <div>
            <h2>Total Appointments</h2>
            <p>{appointments.length}</p>
        </div>
    );
}
