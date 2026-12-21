export const formatPhoneNumber = (phone, phoneCode, codes = []) => {
  const number = String(phone ?? "").trim();
  if (!number) return "";

  const prefix =
    phoneCode && typeof phoneCode === "object"
      ? phoneCode.phoneCode
      : codes.find(
          (code) =>
            String(code.id ?? code._id).toLowerCase() ===
              String(phoneCode).toLowerCase() ||
            String(code.phoneCode) === String(phoneCode),
        )?.phoneCode;

  if (!prefix) return number;

  const normalizedPrefix = String(prefix).trim();
  return number.startsWith(normalizedPrefix)
    ? number
    : `${normalizedPrefix} ${number}`;
};
