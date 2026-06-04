import { request } from './apiClient'

// ✅ Updated to match our new official Risk Score brackets!
function getRiskTone(score) {
  if (score >= 50) return 'danger';
  if (score >= 25) return 'warning';
  return 'success';
}

export async function getStudentHome(token) {
  const myData = await request('/my-data', { token });
  
  // ✅ FIXED: Now correctly grabbing the backend's calculated Risk_Score
  const score = myData?.Risk_Score || 0;

  return {
    profile: {
      name: `${myData?.First_Name || 'Student'} ${myData?.Last_Name || ''}`,
      studentId: myData?.Student_ID || 'N/A',
      department: 'Information Technology',
      initials: (myData?.First_Name?.[0] || 'S') + (myData?.Last_Name?.[0] || ''),
      
      // ✅ FIXED: Now correctly grabbing the backend's calculated Risk_Status
      riskLabel: myData?.Risk_Status || 'Low Risk',
    },
    stats: [
      { label: 'Attendance', value: `${myData?.Attendance_Percentage || 0}%`, tone: myData?.Attendance_Percentage < 75 ? 'danger' : 'success' },
      { label: 'Average Mark', value: `${myData?.Assignment_Average || 0}%`, tone: myData?.Assignment_Average < 50 ? 'danger' : 'neutral' },
      // Note: We leave Late Sub here because your StudentHomePage.jsx acts as a bouncer and filters it out anyway!
      { label: 'Late Sub', value: (myData?.Late_Submissions || 0).toString(), tone: myData?.Late_Submissions > 2 ? 'warning' : 'success' },
      
      // ✅ FIXED: Now passes the actual calculated 11% score!
      { label: 'Risk Score', value: `${score}%`, tone: getRiskTone(score) },
    ],
    riskPanel: { title: 'ML Risk Score Gauge', subtitle: 'Real-time prediction based on your academic stream' },
  };
}

export async function getStudentAcademic(token) {
  const myData = await request('/my-data', { token });
  const realModules = myData?.Modules || [];

  return {
    modules: realModules.map(mod => ({
      name: mod?.name || 'Unknown Module',
      attendance: mod?.attendance || 0,
      mark: mod?.mark || 0,
      risk: mod?.risk || 'Low Risk'
    })),
    // Note: The assignments array is still here, but StudentAcademicPage.jsx now ignores it completely!
    assignments: [], 
  };
}

export async function getStudentSupport(token) {
  const myData = await request('/my-data', { token });
  const tips = [];

  if (myData?.Attendance_Percentage < 75) {
    tips.push({ title: 'Priority Action Needed: Attendance', description: `Your attendance is at ${myData?.Attendance_Percentage || 0}%. Attending classes is essential.`, tone: 'danger' });
  } else if (myData?.Assignment_Average < 50) {
    tips.push({ title: 'Academic Alert', description: `Your average mark is ${myData?.Assignment_Average || 0}%. Please book a tutoring session.`, tone: 'warning' });
  } else {
    tips.push({ title: 'Keep up the good work!', description: 'You are currently on track. Joining a study group can help you maintain your excellent grades.', tone: 'success' });
  }

  return {
    tips: tips,
    helpActions: [
      { title: 'Email Your Lecturer', description: 'Get academic support', tone: 'blue' },
      { title: 'Book Tutoring', description: 'Schedule a tutor session', tone: 'gold' },
      { title: 'Study Groups', description: 'Join peer learning', tone: 'green' },
      { title: 'Counseling', description: 'Mental health support', tone: 'purple' },
    ],
  };
}