import { API } from "../../config";

export const handlePost = async (data, token, method) => {
  const content = await fetch(`${API.war}pets`, {
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      "x-token": token,
    },
    method,
  });
  const response = await content.json();

  if (!content.ok || !response?.ok) {
    throw new Error(
      response?.msg || "No se pudo guardar la mascota en MongoDB",
    );
  }

  return response;
};

export const verifyPetRegistration = async (token, chip, hash) => {
  const query = new URLSearchParams({ chip });
  const content = await fetch(`${API.war}pets?${query}`, {
    headers: {
      "Content-Type": "application/json",
      "x-token": token,
    },
  });
  const response = await content.json();

  return (
    content.ok &&
    response?.ok &&
    String(response.pet?.hash).toLowerCase() === String(hash).toLowerCase()
  );
};

export const handlePostStatus = async (data, token) => {
  try {
    const content = await fetch(`${API.war}pets/status/`, {
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
        "x-token": token,
      },
      method: "POST",
    });
    const response = await content.json();
    return response;
  } catch (error) {
    console.log(error);
  }
};

export const getPetChipApi = async (token, chip) => {
  try {
    const response = await fetch(`${API.war}pets?chip=${chip}`, {
      headers: {
        "Content-Type": "application/json",
        "x-token": token,
      },
    })
      .then((content) => {
        if (content.ok) {
          return content.json();
        }
        throw new Error("Something went wrong");
      })
      .then((responseJson) => {
        return responseJson;
      });

    return response;
  } catch (error) {
    console.log(error);
  }
};

export const getRecordPet = async (data, token) => {
  try {
    const content = await fetch(`${API.war}pets?${data}`, {
      headers: {
        "Content-Type": "application/json",
        "x-token": token,
      },
    });
    const response = await content.json();
    return response;
  } catch (error) {
    console.log(error);
  }
};

export const upload = async (object, token) => {
  // console.log("=====upload======")
  // console.log("object", object)
  // console.log("token", token)
  const data = new FormData();
  data.append("name", object.name);
  data.append("file", object.file);
  data.append("chip", object.chip);
  const content = await fetch(`${API.war}files`, {
    body: data,
    headers: {
      "x-token": token,
    },
    method: "PUT",
  });
  const response = await content.json();

  if (!content.ok || !response?.ok) {
    throw new Error(response?.msg || "No se pudo subir la imagen a Cloudinary");
  }

  return response;
};

export const deleteImage = async (chip, name, token) => {
  const data = {
    chip,
    name,
  };
  try {
    const content = await fetch(`${API.war}files`, {
      headers: {
        "Content-Type": "application/json",
        "x-token": token,
      },
      body: JSON.stringify(data),
      method: "DELETE",
    });
    const response = await content.json();
    console.log("response", response);
    return response;
  } catch (error) {
    console.log(error);
  }
};
