const getDate= () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0'); // Get the month, if less than 10, add 0
    const day = today.getDate().toString().padStart(2, '0'); // Get the date, if less than 10, add 0
    let dateStr = `${year}-${month}-${day}`;

    return {
        today,
        month,
        day,
        dateStr
      };
}

const daysBetween = (date) => {
  const oneDayMs = 86400000; // Milliseconds in a day
  const today = new Date(); // Gets the current date object
  const targetDate = new Date(date); // Converts the target date string to a date object
  const diffMs = targetDate.getTime() - today.getTime(); // Calculate the millisecond difference between two dates
  const diffDays = Math.ceil(diffMs / oneDayMs); // Convert the millisecond difference to the number of days and round it up
  return diffDays;
};

export {getDate,daysBetween};
