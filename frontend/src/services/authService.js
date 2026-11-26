import api from './api';

// Pre-defined demo accounts for instant access
export const DEMO_ACCOUNTS = {
  citizen: {
    email: 'citizen@mahitsetu.gov.in',
    voterId: 'KA/08/042/198234',
    password: 'Citizen@123',
    role: 'citizen',
    name: 'Anand Kulkarni (Citizen Social Auditor)',
    designation: 'Registered Voting Citizen (Belagavi)',
    constituency: '011 - Belagavi Dakshin',
    district: 'Belagavi',
    taluk: 'Belagavi Urban',
  },
  official: {
    email: 'officer.belagavi@mahitsetu.gov.in',
    kgid: 'KGID-882941',
    password: 'Officer@123',
    role: 'official',
    name: 'Er. Basavaraj Patil',
    designation: 'Executive Engineer (PWD Belagavi Division)',
    department: 'Public Works Department (PWD)',
    district: 'Belagavi',
  },
  admin: {
    email: 'admin@mahitsetu.gov.in',
    kgid: 'KGID-990011',
    password: 'Admin@123',
    role: 'admin',
    name: 'MahitiSetu Super Admin',
    designation: 'State Vigilance & Transparency Directorate',
    department: 'Directorate of Administrative Reforms',
  },
};

const getLocalRegisteredUsers = () => {
  try {
    const raw = localStorage.getItem('mahitsetu_registered_users');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalUser = (user) => {
  try {
    const users = getLocalRegisteredUsers();
    users.push(user);
    localStorage.setItem('mahitsetu_registered_users', JSON.stringify(users));
  } catch (e) {}
};

export const authService = {
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (err) {
      const inputId = (credentials.email || credentials.voterId || credentials.kgid || '').toLowerCase().trim();

      // 1. Check pre-configured demo accounts
      for (const [key, demo] of Object.entries(DEMO_ACCOUNTS)) {
        const matchesIdentity =
          demo.email.toLowerCase() === inputId ||
          (demo.voterId && demo.voterId.toLowerCase() === inputId) ||
          (demo.kgid && demo.kgid.toLowerCase() === inputId);

        if (matchesIdentity && credentials.password === demo.password) {
          const userObj = {
            id: 'demo-' + key + '-id',
            name: demo.name,
            email: demo.email,
            role: demo.role,
            designation: demo.designation,
            voterId: demo.voterId || null,
            kgid: demo.kgid || null,
            constituency: demo.constituency || null,
            district: demo.district || 'Belagavi',
            taluk: demo.taluk || 'Belagavi Urban',
          };
          const mockToken = 'mock-jwt-token-' + key + '-' + Date.now();
          return {
            success: true,
            message: 'Signed in successfully via Demo Access',
            data: { user: userObj, token: mockToken },
          };
        }
      }

      // 2. Check locally registered users in browser
      const localUsers = getLocalRegisteredUsers();
      const matched = localUsers.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === credentials.password
      );
      if (matched) {
        const userObj = {
          id: matched.id,
          name: matched.name,
          email: matched.email,
          role: matched.role || 'citizen',
          phone: matched.phone || '',
        };
        const mockToken = 'mock-jwt-token-local-' + Date.now();
        return {
          success: true,
          message: 'Signed in successfully (Local Demo Session)',
          data: { user: userObj, token: mockToken },
        };
      }

      // If backend responded with 400/401, rethrow backend message
      if (err.response && err.response.data && err.response.data.message) {
        throw new Error(err.response.data.message);
      }

      // Unreachable server
      throw new Error(
        'Unable to connect to backend server on port 5000. You can sign in using one of the demo buttons below.'
      );
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (err) {
      // If backend responded with 400 (e.g. duplicate email, password too short), rethrow backend validation error
      if (err.response && err.response.status === 400 && err.response.data?.message) {
        throw new Error(err.response.data.message);
      }

      // If backend is offline (network error) or returns server error (500/502/504),
      // seamlessly register into local storage fallback so citizen is never blocked
      console.warn('Backend unavailable, activating instant local registration fallback.');
      const newUser = {
        id: 'local-' + Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone || '',
        password: userData.password,
        role: userData.role || 'citizen',
      };
      saveLocalUser(newUser);

      const mockToken = 'mock-jwt-token-registered-' + Date.now();
      return {
        success: true,
        message: 'Citizen registration successful! (Demo Mode Active)',
        data: {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            phone: newUser.phone,
          },
          token: mockToken,
        },
      };
    }
  },

  getProfile: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (err) {
      const saved = localStorage.getItem('mahitsetu_user');
      if (saved) {
        return { success: true, data: JSON.parse(saved) };
      }
      throw err;
    }
  },
};
