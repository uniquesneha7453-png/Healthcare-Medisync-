function MedicalRecord() {

 const records = [
  {
   id:1,
   patient:"Rahul",
   diagnosis:"Fever"
  },
  {
   id:2,
   patient:"Sneha",
   diagnosis:"Cold"
  }
 ];

 return (
  <div>
   <h2>Medical Records</h2>

   {records.map(record=>(
    <div key={record.id}>
      <h4>{record.patient}</h4>
      <p>{record.diagnosis}</p>
    </div>
   ))}
  </div>
 );
}

export default MedicalRecord;
