import { useContext, useRef, useState } from "react";
import { PreloaderContext } from "../../../../contexts/Preloader/PreloaderContext";
import { orderJson } from "../utils/orderJson";
import { setData } from "../../../../utils/war/crud";
import { getAmountsIn } from "../../../../utils/getAmountRouter";
import { amountFiruUSDC } from "../../../../utils/bigNumber";
import { toastMessage } from "../../../../utils/toastMessage";
import { toFileWeb3Storage } from "../../../../utils/war/toFileWe3Storage";
import { handlePost, verifyPetRegistration } from "../../../../utils/war/pets";
import { TOKENS } from "../../../../config";
import {
  imageFileToWeb3StorageUtils,
  imageFileUpload,
} from "../utils/imageFileToWeb3StorageUtils";
import { estimateAmountOut } from "../../../../utils/war/oracle";
import { CorrelativeContext } from "../../../../contexts/CorrelativeContext";
import { useCorrelative } from "../../../../hooks/useCorrelative";

export const useRegister = ({
  update = false,
  request = {},
  handleSelection = undefined,
  petInit,
}) => {
  const { handlePreloader } = useContext(PreloaderContext);
  const [image, setImage] = useState("");
  const [pedigree, setPedigree] = useState("");
  const pendingRegistration = useRef(null);

  const { idCorrelative } = useContext(CorrelativeContext);
  console.log({ idCorrelative });

  const { setStatusCorrelative } = useCorrelative();

  const imageFileToWeb3Storage = ({ watchPet }) => {
    imageFileToWeb3StorageUtils({
      handlePreloader,
      watchPet,
      setImage,
      setPedigree,
    });
  };

  const handleFinish = async ({
    web3,
    account,
    price,
    coin,
    token,
    getPet,
    watchPet,
    reset,
  }) => {
    handlePreloader(true);
    try {
      let pending = pendingRegistration.current;

      if (!pending) {
        if (watchPet("image")?.name && !image) {
          throw new Error("La imagen todavía no termina de cargarse en IPFS");
        }
        if (watchPet("pedigree")?.[0]?.name && !pedigree) {
          throw new Error("El pedigree todavía no termina de cargarse en IPFS");
        }

        const info = orderJson({
          getPet,
          account,
          update,
          image,
          pedigree,
          petInit,
        });

        if (!info || !info.image) {
          throw new Error("Error en la sesión actual");
        }

        const blob = new Blob([JSON.stringify(info)], {
          type: "application/json",
        });
        const cid = await toFileWeb3Storage(blob, `${info.chip}.json`);
        if (!cid) throw new Error("Error al guardar data en el IPFS");
        info.url = cid;

        const imageUploaded = !update;
        if (imageUploaded) {
          await imageFileUpload({ watchPet, token });
        }

        const responseAmount = await estimateAmountOut(web3, "USDC", price);
        const response = await setData(
          web3,
          account,
          update ? 2 : 1,
          info.type,
          info.url,
          info.chip,
          web3.utils.toChecksumAddress(info.adopter),
          amountFiruUSDC(coin, price, responseAmount),
          amountFiruUSDC(coin, price, responseAmount, 2),
          coin == "FIRU" ? TOKENS.FIRU.address : TOKENS.USDC.address,
        );

        if (!response?.transactionHash) {
          throw new Error("Error al guardar en Blockchain");
        }

        info.hash = response.transactionHash;
        pending = {
          info,
          imageUploaded,
        };
        pendingRegistration.current = pending;
      }

      if (!pending.imageUploaded) {
        await imageFileUpload({ watchPet, token });
        pending.imageUploaded = true;
      }

      try {
        await handlePost(pending.info, token, update ? "PUT" : "POST");
      } catch (error) {
        const alreadySaved = await verifyPetRegistration(
          token,
          pending.info.chip,
          pending.info.hash,
        ).catch(() => false);
        if (!alreadySaved) throw error;
      }

      pendingRegistration.current = null;
      toastMessage({ text: "Registro realizado exitosamente" });
      reset();
      !update && setStatusCorrelative("registered-pet");
    } catch (error) {
      console.error(error);
      toastMessage({
        type: "error",
        text: pendingRegistration.current
          ? "Blockchain confirmó el registro, pero falta completar la sincronización. Pulsa Registrar para reintentar sin enviar otra transacción."
          : error.message || "No se pudo completar el registro",
      });
    } finally {
      handlePreloader(false);
    }
  };

  return {
    image,
    pedigree,
    handleFinish,
    imageFileToWeb3Storage,
  };
};
