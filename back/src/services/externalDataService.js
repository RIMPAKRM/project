import { User } from "../models/User.js";

let externalDataCache = null;

export const loadExternalDataCache = async () => {
  const response = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=kzt"
  );

  if (!response.ok) {
    throw new Error("Не удалось получить курс BTC/KZT");
  }

  const data = await response.json();
  externalDataCache = {
    data,
    updatedAt: new Date(),
  };

  await User.updateMany({}, { $set: { externalDataCache } });
};

export const getExternalDataCache = async () => {
  if (externalDataCache) return externalDataCache;

  const userWithCache = await User.findOne({ 'externalDataCache.data': { $ne: null } }).select('externalDataCache').lean();
  if (userWithCache && userWithCache.externalDataCache) {
    externalDataCache = userWithCache.externalDataCache;
    return externalDataCache;
  }


  return null;
};