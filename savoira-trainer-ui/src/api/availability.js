import client from "./client";

export async function getAvailability(month) {
  const response = await client.get(
    `/trainer/me/availability?month=${encodeURIComponent(
      month
    )}`
  );

  return response.data;
}

export async function updateAvailability(
  date,
  status,
  note
) {
  const response = await client.put(
    `/trainer/me/availability/${date}`,
    {
      status,
      note,
    }
  );

  return response.data;
}