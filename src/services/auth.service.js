import api from './api';

const mapUserFromApi = (apiResponse) => {
  const { user, token, company } = apiResponse;
  return {
    success: true,
    data: {
      user: {
        id: user.userID,
        userID: user.userID,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
      company: {
        id: company.companyID,
        companyID: company.companyID,
        companyName: company.companyName,
        currencySymbol: company.currencySymbol,
        address: company.address,
        city: company.city,
        zipCode: company.zip,
        industry: company.industry,
      },
      token,
    },
  };
};

const handleApiSuccess = (response) => {
  if (response.status >= 200 && response.status < 300) {
    return response.data;
  }
  return { success: false, error: { message: response.statusText || 'Request failed' }, status: response.status };
};

const handleApiError = (error) => {
  if (error.response) {
    const message = error.response.data?.message || error.response.data || error.message || 'An error occurred';
    return { success: false, error: { message }, status: error.response.status };
  }
  return { success: false, error: { message: error.message || 'Network error' } };
};

export const authService = {
  async login(credentials) {
    try {
      const response = await api.post('/Auth/Login', credentials);
      return mapUserFromApi(handleApiSuccess(response));
    } catch (error) {
      return handleApiError(error);
    }
  },

  async signup(data) {
    try {
      const formData = new FormData();
      
      formData.append('FirstName', data.firstName || '');
      formData.append('LastName', data.lastName || '');
      formData.append('Email', data.email || '');
      formData.append('Password', data.password || '');
      formData.append('CompanyName', data.companyName || '');
      formData.append('Address', data.address || '');
      formData.append('City', data.city || '');
      formData.append('ZipCode', data.zip || '');
      formData.append('Industry', data.industry || '');
      formData.append('CurrencySymbol', data.currencySymbol || '');
      
      if (data.logo instanceof File) {
        formData.append('logo', data.logo);
      }

      const response = await api.post('/Auth/Signup', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return mapUserFromApi(handleApiSuccess(response));
    } catch (error) {
      return handleApiError(error);
    }
  },

  async checkEmail(email) {
    try {
      const response = await api.post('/Auth/CheckEmail', { email });
      return handleApiSuccess(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getCompanyLogoUrl(companyId) {
    try {
      const response = await api.get(`/Auth/GetCompanyLogoUrl/${companyId}`);
      return handleApiSuccess(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getCompanyLogoThumbnailUrl(companyId) {
    try {
      const response = await api.get(`/Auth/GetCompanyLogoThumbnailUrl/${companyId}`);
      return handleApiSuccess(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async logout() {
    try {
      await api.post('/Auth/Logout');
    } catch (error) {
      return handleApiError(error);
    }
  },

  async refreshToken() {
    try {
      const response = await api.post('/Auth/RefreshToken');
      return handleApiSuccess(response);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
