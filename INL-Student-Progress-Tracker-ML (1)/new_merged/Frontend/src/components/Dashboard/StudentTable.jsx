// Helper function to dynamically color the risk pill
function getRiskClass(status) {
  if (status === 'High Risk') return 'risk-pill risk-pill--high'
  if (status === 'Medium Risk') return 'risk-pill risk-pill--medium'
  return 'risk-pill risk-pill--low'
}

function StudentTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>ID</th>
            <th>Department</th>
            <th>Attendance</th>
            <th>Avg Mark</th>

            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id || row.Student_ID}>
              {/* ✅ Mapped to the new exact backend variables */}
              <td>{row.First_Name} {row.Last_Name}</td>
              <td>{row.Student_ID}</td>
              <td>{row.department}</td>
              
              {/* ✅ Added the % sign back here since the raw data is just a number */}
              <td>{row.Attendance_Percentage}%</td>
              <td>{row.Assignment_Average}%</td>
              <td>{row.Risk_Score}%</td>
              
              <td>
                {/* ✅ Dynamic pill color based on the actual status string */}
                <span className={getRiskClass(row.Risk_Status)}>
                  {row.Risk_Status}
                </span>
              </td>
              
              <td>
                <button type="button" className="table-btn">
                  Send Email
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default StudentTable