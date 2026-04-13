import api from "./api";
import { generateInvoiceNumber } from "@/utils/format.utils";

const mapLineFromApi = (line) => ({
  rowNo: line.rowNo,
  itemId: line.itemID,
  description: line.description,
  quantity: line.quantity,
  rate: line.rate,
  discountPercent: line.discountPct,
});

const mapInvoiceFromApi = (invoice) => ({
  id: invoice.primaryKeyID || invoice.invoiceID,
  invoiceId: invoice.invoiceID,
  invoiceNumber: invoice.invoiceNo || invoice.invoiceNo?.toString(),
  date: invoice.invoiceDate,
  customerName: invoice.customerName,
  address: invoice.address,
  city: invoice.city,
  taxPercentage: invoice.taxPercentage,
  notes: invoice.notes,
  lines: (invoice.lines || []).map(mapLineFromApi),
  subTotal: invoice.subTotal,
  taxAmount: invoice.taxAmount,
  total: invoice.invoiceAmount,
  createdByUserName: invoice.createdByUserName,
  createdOn: invoice.createdOn,
  updatedByUserName: invoice.updatedByUserName,
  updatedOn: invoice.updatedOn,
  taxPercent: invoice.taxPercentage,
});

const mapInvoiceListItemFromApi = (invoice) => ({
  id: invoice.primaryKeyID || invoice.invoiceID,
  invoiceId: invoice.invoiceID,
  invoiceNumber: invoice.invoiceNo || invoice.invoiceNo?.toString(),
  date: invoice.invoiceDate,
  customerName: invoice.customerName,
  subTotal: invoice.subTotal,
  taxPercentage: invoice.taxPercentage,
  taxAmount: invoice.taxAmount,
  total: invoice.invoiceAmount,
  itemsCount: invoice.totalItems,
  updatedOn: invoice.updatedOn,
});

const handleApiError = (error) => {
  if (error.response) {
    const message =
      error.response.data?.message ||
      error.response.data ||
      error.message ||
      "An error occurred";
    return {
      success: false,
      error: { message },
      status: error.response.status,
    };
  }
  return {
    success: false,
    error: { message: error.message || "Network error" },
  };
};

export const invoiceService = {
  async getInvoices(params) {
    try {
      const queryParams = {};
      if (params?.from) queryParams.from = params.from;
      if (params?.to) queryParams.to = params.to;
      if (params?.invoiceID) queryParams.invoiceID = params.invoiceID;
      if (params?.page) queryParams.page = params.page;
      if (params?.pageSize) queryParams.pageSize = params.pageSize;

      const response = await api.get("/Invoice/GetList", {
        params: queryParams,
      });
      return {
        success: true,
        data: (response.data || []).map(mapInvoiceListItemFromApi),
        total: response.data?.length || (response.data || []).length,
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getInvoice(id) {
    try {
      const response = await api.get(`/Invoice/${id}`);
      return {
        success: true,
        data: mapInvoiceFromApi(response.data),
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getNextInvoiceNo() {
    try {
      const response = await api.get("/Invoice/GetNextInvoiceNo");
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async createInvoice(data) {
    try {
      const payload = {
        invoiceNo: data.invoiceNo ? parseInt(data.invoiceNo, 10) : null,
        invoiceDate: data.date || new Date().toISOString().split("T")[0],
        customerName: data.customerName || "",
        address: data.customerAddress || "",
        city: data.city || "",
        taxPercentage: parseFloat(data.taxPercent) || 0,
        notes: data.notes || "",
        lines: (data.items || []).map((line, index) => ({
          rowNo: index + 1,
          itemID: line.itemId || null,
          description: line.itemName || "",
          quantity: parseFloat(line.quantity) || 1,
          rate: parseFloat(line.rate) || 0,
          discountPct: parseFloat(line.discountPercent) || 0,
        })),
      };
      const response = await api.post("/Invoice", payload);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async updateInvoice(id, invoiceNumber, data) {
    try {
      const payload = {
        updatedOn: data.updatedOn || null,
        invoiceID: id,
        invoiceNo: invoiceNumber ? parseInt(invoiceNumber, 10) : null,
        invoiceDate: data.date || new Date().toISOString().split("T")[0],
        customerName: data.customerName || "",
        address: data.customerAddress || "",
        city: data.city || "",
        taxPercentage: parseFloat(data.taxPercent) || 0,
        notes: data.notes || "",
        lines: (data.items || []).map((line, index) => ({
          rowNo: index + 1,
          itemID: line.itemId || null,
          description: line.itemName || "",
          quantity: parseFloat(line.quantity) || 1,
          rate: parseFloat(line.rate) || 0,
          discountPct: parseFloat(line.discountPercent) || 0,
        })),
      };
      const response = await api.put("/Invoice", payload);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async deleteInvoice(id) {
    try {
      const response = await api.delete(`/Invoice/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getMetrics(from, to) {
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get("/Invoice/GetMetrices", { params });
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getTrend12M() {
    try {
      const response = await api.get("/Invoice/GetTrend12M");
      return {
        success: true,
        data: response.data || [],
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getTopItems(topN = 5) {
    try {
      const response = await api.get("/Invoice/TopItems", {
        params: { topN },
      });
      return {
        success: true,
        data: response.data || [],
      };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async printInvoice(id) {
    try {
      const response = await api.get(`/Invoice/Print/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async sendInvoice(id, email) {
    try {
      const response = await api.post(`/Invoice/Send/${id}`, { email });
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  async exportInvoices(params) {
    try {
      const queryParams = {};
      if (params?.from) queryParams.from = params.from;
      if (params?.to) queryParams.to = params.to;

      const response = await api.get("/Invoice/Export", {
        params: queryParams,
        responseType: "blob",
      });
      return { success: true, data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
};
