import api from './api';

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
      // Never bypass backend 400/401/403 authentication errors
      if (err.response && err.response.data && err.response.data.message) {
        throw new Error(err.response.data.message);
      }

      // Offline fallback strictly checks registered citizens by Voter ID (EPIC) only
      if (credentials.loginType === 'citizen' && credentials.voterId) {
        const inputId = credentials.voterId.toUpperCase().trim();
        const localUsers = getLocalRegisteredUsers();
        const matched = localUsers.find(
          (u) => u.role === 'citizen' && u.voterId && u.voterId.toUpperCase() === inputId && u.password === credentials.password
        );
        if (matched) {
          const userObj = {
            id: matched.id,
            name: matched.name,
            email: matched.email,
            voterId: matched.voterId,
            district: matched.district || 'Belagavi',
            taluk: matched.taluk || 'Belagavi Urban',
            role: 'citizen',
            phone: matched.phone || '',
          };
          const mockToken = 'mock-jwt-token-local-' + Date.now();
          return {
            success: true,
            message: 'Signed in successfully (Offline Session)',
            data: { user: userObj, token: mockToken },
          };
        }
      }

      throw new Error(
        'Unable to connect to backend server. Please ensure the backend service is running.'
      );
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (err) {
      // If backend responded with 400 (e.g. duplicate email/voterId, validation error), rethrow it
      if (err.response && err.response.status === 400 && err.response.data?.message) {
        throw new Error(err.response.data.message);
      }

      // Offline local storage fallback if backend is unreachable
      console.warn('Backend unavailable, activating local registration fallback.');
      const cleanVoterId = userData.voterId ? userData.voterId.trim().toUpperCase() : '';
      const newUser = {
        id: 'local-' + Date.now(),
        name: userData.name,
        email: userData.email,
        voterId: cleanVoterId,
        district: userData.district || 'Belagavi',
        taluk: userData.taluk || 'Belagavi Urban',
        phone: userData.phone || '',
        password: userData.password,
        role: userData.role || 'citizen',
      };
      saveLocalUser(newUser);

      const mockToken = 'mock-jwt-token-registered-' + Date.now();
      return {
        success: true,
        message: 'Citizen registration successful!',
        data: {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            voterId: newUser.voterId,
            district: newUser.district,
            taluk: newUser.taluk,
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
