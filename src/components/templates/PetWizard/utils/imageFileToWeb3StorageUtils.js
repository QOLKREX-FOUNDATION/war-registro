import { upload } from "../../../../utils/war/pets";
import { toFileWeb3Storage } from "../../../../utils/war/toFileWe3Storage";
import { toastMessage } from "../../../../utils/toastMessage";

export const imageFileToWeb3StorageUtils = async ({
  handlePreloader,
  watchPet,
  setImage,
  setPedigree,
}) => {
  const imageFile = watchPet("image");
  const pedigreeFile = watchPet("pedigree")?.[0];
  if (!imageFile?.name && !pedigreeFile?.name) return;

  handlePreloader(true);
  try {
    if (imageFile?.name) {
      setImage("");
      const imageCid = await toFileWeb3Storage(imageFile, imageFile.name);
      if (!imageCid) throw new Error("No se recibió el CID de la imagen");
      setImage(imageCid);
    }

    if (pedigreeFile?.name) {
      setPedigree("");
      const pedigreeCid = await toFileWeb3Storage(
        pedigreeFile,
        pedigreeFile.name,
      );
      if (!pedigreeCid) throw new Error("No se recibió el CID del pedigree");
      setPedigree(pedigreeCid);
    }
  } catch (error) {
    console.error(error);
    toastMessage({
      type: "error",
      text: "No se pudieron guardar los archivos en IPFS. Vuelve a seleccionarlos.",
    });
  } finally {
    handlePreloader(false);
  }
};

export const imageFileUpload = async ({ watchPet, token }) => {
  const imageFile = watchPet("image");
  if (imageFile?.name) {
    await upload(
      {
        name: "image",
        chip: watchPet("chip"),
        file: imageFile,
      },
      token,
    );
  }

  const pedigreeFile = watchPet("pedigree")?.[0];
  if (pedigreeFile?.name) {
    await upload(
      {
        name: "pedigree",
        chip: watchPet("chip"),
        file: pedigreeFile,
      },
      token,
    );
  }
};
