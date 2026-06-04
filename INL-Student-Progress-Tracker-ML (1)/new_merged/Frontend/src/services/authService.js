import { request } from './apiClient'

const SESSION_STORAGE_KEY = 'bc_auth_session'

// Keep the storage functions exactly as they were
export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function persistSession(session) {
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(SESSION_STORAGE_KEY)
}

// 🧠 HELPER: Decodes the real JWT to find out who logged in
function decodeToken(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch (e) {
    return null;
  }
}

export async function login({ email, password }) {
  // 1. Hit your real Node.js backend (Note: It's '/login', not '/auth/login')
  const response = await request('/login', {
    method: 'POST',
    body: { email, password }, // We don't send role, the backend figures it out!
  })

  const token = response.token;
  const decoded = decodeToken(token);
  
  // 2. Build a basic user object for the AuthContext so the UI knows where to route them
  const user = {
    id: decoded.userId,
    role: decoded.role,
    email: email
  };

  return { token, user };
}

export async function getCurrentUser(token) {
  const decoded = decodeToken(token);
  if (!decoded) throw new Error("Invalid token");

  // If a student reloads the page, fetch their real name for the TopNav profile
  if (decoded.role === 'student') {
    const myData = await request('/my-data', { token });
    return {
      id: myData.Student_ID,
      name: `${myData.First_Name} ${myData.Last_Name}`,
      initials: myData.First_Name[0] + myData.Last_Name[0],
      role: 'student',
      department: 'Information Technology'
    };
  } 
  
  // If a lecturer reloads, return their generic details
  return { 
    id: decoded.userId, 
    name: 'Lecturer', 
    role: 'lecturer',
    initials: 'L'
  };
}


export async function activateAccount({ email, password, role }) {
  // This hits your app.post("/activate") in Node.js
  return request('/activate', {
    method: 'POST',
    body: { email, password, role },
  });
}