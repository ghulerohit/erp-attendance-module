// Set this to your backend ngrok URL if accessing frontend via a different tunnel
// Example: const API_BASE = "https://fiscally-unshipped-scoff.ngrok-free.dev";
const API_BASE = ""; // Leaving empty uses current origin (ideal for ngrok + Vite proxy)

async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${url}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                ...options.headers,
            },
        });

        if (!response.ok) {
            let errorMessage = `API Error: ${response.status}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch (e) {}
            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        console.error("Fetch Error:", error);
        throw error;
    }
}

export async function fetchSessions() {
  return apiRequest('/sessions');
}

export async function fetchStudentAttendance() {
  return apiRequest('/attendance/students');
}

export async function fetchStudentAttendanceRegister(startDate = '', endDate = '', sessionType = '') {
  let url = '/attendance/students/register';
  const params = new URLSearchParams();
  if (startDate) params.append('start_date', startDate);
  if (endDate) params.append('end_date', endDate);
  if (sessionType) params.append('session_type', sessionType);
  if (params.toString()) url += `?${params.toString()}`;
  return apiRequest(url);
}

export async function fetchEmployeeAttendance() {
  return apiRequest('/attendance/employees');
}

export async function fetchEmployeeAttendanceRegister(startDate = '', endDate = '') {
  let url = '/attendance/employees/register';
  const params = new URLSearchParams();
  if (startDate) params.append('start_date', startDate);
  if (endDate) params.append('end_date', endDate);
  if (params.toString()) url += `?${params.toString()}`;
  return apiRequest(url);
}

export async function fetchAuditLogs() {
  return apiRequest('/audit-logs');
}

export async function createSession(data) {
  return apiRequest('/sessions', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function updateSession(id, data) {
  return apiRequest(`/sessions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export async function deleteSession(id) {
  return apiRequest(`/sessions/${id}`, {
    method: 'DELETE'
  });
}

export async function createEmployeeAttendance(data) {
  return apiRequest('/attendance/employees', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}


