let lastCloseTime = null;

export const getSessionStart = () => {
  if (lastCloseTime) return lastCloseTime;
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  return midnight;
};

export const setSessionStart = (time) => {
  lastCloseTime = time instanceof Date ? time : new Date(time);
};

export const resetToMidnight = () => {
  lastCloseTime = null;
};
