// invoicesService.ts
import apiClient from "./apiClient";

import { InvoiceDto } from '../models/InvoiceDto';

export const getInvoices = () => apiClient.get("/Invoices");

export const getInvoiceById = (id: number) => apiClient.get(`/Invoices/${id}`);

export const createInvoice = (data : InvoiceDto ) =>
  apiClient.post("/Invoices", data);

export const updateInvoice = (id: number, data : InvoiceDto ) =>
  apiClient.put(`/Invoices/${id}`, data);

export const deleteInvoice = (id: number) =>
  apiClient.delete(`/Invoices/${id}`);
