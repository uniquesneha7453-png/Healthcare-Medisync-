import { useState } from 'react';

function Appointment() {

 const [appointment,setAppointment] =
 useState({
   patient:'',
   doctor:'',
   date:''
 });

 const submit=(e)=>{
   e.preventDefault();
   alert("Appointment Booked");
 };

 return (
  <form onSubmit={submit}>
   <input
    placeholder="Patient Name"
    onChange={(e)=>
    setAppointment({
      ...appointment,
      patient:e.target.value
    })
    }
   />

   <input
    placeholder="Doctor Name"
    onChange={(e)=>
    setAppointment({
      ...appointment,
      doctor:e.target.value
    })
    }
   />

   <input
    type="date"
    onChange={(e)=>
    setAppointment({
      ...appointment,
      date:e.target.value
    })
    }
   />

   <button>
      Book
   </button>
  </form>
 );
}

export default Appointment;