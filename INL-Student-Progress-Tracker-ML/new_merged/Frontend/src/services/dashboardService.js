import { request } from './apiClient'

// ---------------------------------------------------
// LECTURER DASHBOARD SERVICES
// ---------------------------------------------------

export async function getDashboardSummary(token) {
  // Fetch from the Lecturer backend route
  const students = await request('/students', { token });

  // Safety check: ensure students is an array
  const safeStudents = Array.isArray(students) ? students : [];

  return {
    metrics: [
      { label: 'Total Students', value: safeStudents.length, tone: 'neutral' },
      { label: 'High Risk', value: safeStudents.filter(s => s.Risk_Status === 'High Risk').length, tone: 'danger' },
      { label: 'Medium Risk', value: safeStudents.filter(s => s.Risk_Status === 'Medium Risk').length, tone: 'warning' },
      { label: 'Avg Attendance', value: `${(safeStudents.reduce((acc, s) => acc + (s.Attendance_Percentage || 0), 0) / (safeStudents.length || 1)).toFixed(0)}%`, tone: 'success' },
    ],
    departments: [
      { name: 'Information Technology', value: safeStudents.length, tone: 'danger' }
    ],
    
    // ✅ CRITICAL FIX: Pass the raw data straight through without renaming variables!
    // We append the raw data exactly as the backend sent it, and just add the department string.
    students: safeStudents.map(s => {
      return {
        ...s,
        department: 'Information Technology' 
      }
    })
  };
}

export async function getStudentDirectory(token) {
  // This just grabs the exact same raw data from the summary above
  const data = await getDashboardSummary(token);
  return data.students; 
}

export async function getRiskAnalyticsData(token) {
  return {
    modelName: 'Machine Learning Model v2.4',
    modelSubtitle: 'Random Forest Classifier',
    modelCaption: 'Training Accuracy: 94.2%',
    dashboardSubtitle: 'Real-time student success trends',
    dashboardCaption: 'Updated every 24 hours',
    sources: ['Power BI', 'Tableau']
  };
}

export async function getSettings(token) {
  return { highRiskAlerts: true, weeklySummary: true, interventionReminders: false };
}

export async function updateSettings(token, settings) {
  return settings;
}