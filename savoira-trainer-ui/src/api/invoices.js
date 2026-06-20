import client from "./client";

export async function getInvoices() {
  const response = await client.get("/trainer/me/invoices");
  return response.data;
}
