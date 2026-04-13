import api from './api';

const mapItemFromApi = (item) => ({
  id: item.primaryKeyID || item.itemID,
  itemId: item.itemID,
  name: item.itemName,
  description: item.description,
  saleRate: item.salesRate,
  discountPercent: item.discountPct,
  createdByUserName: item.createdByUserName,
  createdOn: item.createdOn,
  updatedByUserName: item.updatedByUserName,
  updatedOn: item.updatedOn,
  image: item.pictureUrl || null,
});

const mapItemListFromApi = (items) => {
  if (Array.isArray(items)) {
    return items.map(mapItemFromApi);
  }
  return items;
};

const handleApiError = (error) => {
  if (error.response) {
    const message = error.response.data?.message || error.response.data || error.message || 'An error occurred';
    return { success: false, error: { message }, status: error.response.status };
  }
  return { success: false, error: { message: error.message || 'Network error' } };
};

export const itemService = {
  async getItems(params) {
    try {
      const response = await api.get('/Item/GetList');
      let allItems = mapItemListFromApi(response.data);
      
      const imagePromises = allItems.map(async (item) => {
        if (item.id) {
          try {
            const thumbResponse = await api.get(`/Item/PictureThumbnail/${item.id}`);
            return { id: item.id, image: thumbResponse.data };
          } catch {
            return { id: item.id, image: null };
          }
        }
        return { id: item.id, image: null };
      });
      
      const images = await Promise.all(imagePromises);
      const imageMap = new Map(images.map(img => [img.id, img.image]));
      allItems = allItems.map(item => ({
        ...item,
        image: item.image || imageMap.get(item.id) || null,
      }));
      
      let filteredItems = allItems;
      if (params?.search) {
        const searchLower = params.search.toLowerCase();
        filteredItems = allItems.filter(item => 
          item.name?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower)
        );
      }
      
      const page = params?.page || 1;
      const pageSize = params?.pageSize || 10;
      const startIndex = (page - 1) * pageSize;
      const paginatedItems = filteredItems.slice(startIndex, startIndex + pageSize);
      
      return {
        success: true,
        data: paginatedItems,
        total: filteredItems.length,
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getItem(id) {
    try {
      const response = await api.get(`/Item/${id}`);
      return {
        success: true,
        data: mapItemFromApi(response.data),
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createItem(data) {
    try {
      const payload = {
        itemName: data.name,
        description: data.description || '',
        salesRate: parseFloat(data.saleRate) || 0,
        discountPct: parseFloat(data.discountPercent) || 0,
      };
      const response = await api.post('/Item', payload);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updateItem(id, data, updatedOn) {
    try {
      const payload = {
        itemID: id,
        itemName: data.name,
        description: data.description || '',
        salesRate: parseFloat(data.saleRate) || 0,
        discountPct: parseFloat(data.discountPercent) || 0,
        updatedOn: updatedOn,
      };
      const response = await api.put('/Item', payload);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async deleteItem(id) {
    try {
      await api.delete(`/Item/${id}`);
      return { success: true };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async checkItemName(name, excludeId) {
    try {
      const response = await api.get('/Item/CheckDuplicateItemName', {
        params: { ItemName: name, ExcludeID: excludeId || '' },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getPictureUrl(itemId) {
    try {
      const response = await api.get(`/Item/Picture/${itemId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getPictureThumbnailUrl(itemId) {
    try {
      const response = await api.get(`/Item/PictureThumbnail/${itemId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updateItemPicture(itemId, file) {
    try {
      const formData = new FormData();
      formData.append('ItemID', itemId);
      formData.append('File', file);
      const response = await api.post('/Item/UpdateItemPicture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getLookupList() {
    try {
      const response = await api.get('/Item/GetLookupList');
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async exportItems() {
    try {
      const response = await api.get('/Item/Export', {
        responseType: 'blob',
      });
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
};
