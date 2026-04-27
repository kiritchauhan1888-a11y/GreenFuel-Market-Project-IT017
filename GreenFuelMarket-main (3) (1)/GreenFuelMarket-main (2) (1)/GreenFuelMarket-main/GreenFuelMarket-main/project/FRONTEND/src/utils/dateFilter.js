export const filterByDateRange = (dataArray, startDate, endDate, dateField = 'createdAt') => {
  if (!dataArray || !Array.isArray(dataArray)) return dataArray;
  if (!startDate && !endDate) return dataArray;
  
  return dataArray.filter(item => {
    const itemDate = new Date(item[dateField]);
    let isValid = true;
    
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // start of day
      if (itemDate < start) isValid = false;
    }
    
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // end of day
      if (itemDate > end) isValid = false;
    }
    
    return isValid;
  });
};

export const getPresetDateRange = (period) => {
  const now = new Date();
  const formatDate = (date) => {
    // Adjust to local timezone to prevent offset issues
    const offsetDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
    return offsetDate.toISOString().split('T')[0];
  };

  if (!period || period === 'all') {
    return { startDate: '', endDate: '' };
  }

  const end = formatDate(now);
  let start = '';

  if (period === 'today') {
    start = formatDate(now);
  } else if (period === 'week') {
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    start = formatDate(startOfWeek);
  } else if (period === 'month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    start = formatDate(startOfMonth);
  } else if (period === 'year') {
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    start = formatDate(startOfYear);
  }

  return { startDate: start, endDate: end };
};

export const filterByDate = filterByDateRange;
