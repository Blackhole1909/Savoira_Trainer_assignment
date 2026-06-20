import client from "./client";

export async function getMe() {
  const response = await client.get("/trainer/me");
  return response.data;
}

export async function updateMe(payload) {
  const response = await client.patch(
    "/trainer/me",
    payload
  );

  return response.data;
}

export async function uploadAvatar(
  formData
) {
  const response = await client.post(
    "/trainer/me/avatar",
    formData,
    {
      headers: {
        "Content-Type":
          "multipart/form-data",
      },
    }
  );

  return response.data;
}