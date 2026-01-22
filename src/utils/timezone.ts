export const indonesiaTimezones = {
  WIB: "Asia/Jakarta",
  WITA: "Asia/Makassar",
  WIT: "Asia/Jayapura",
} as const;

export type IndonesiaTimezone = keyof typeof indonesiaTimezones;

export const detectUserTimezone = (): IndonesiaTimezone => {
  const timezoneOffset = new Date().getTimezoneOffset();
  const utcOffset = -timezoneOffset / 60;

  if (utcOffset === 7) return "WIB";
  if (utcOffset === 8) return "WITA";
  if (utcOffset === 9) return "WIT";

  return "WIB";
};

export const formatDateWithTimezone = (
  dateString: string,
  timezone: IndonesiaTimezone = "WIB",
): string => {
  const date = new Date(dateString);

  return date.toLocaleDateString("id-ID", {
    timeZone: indonesiaTimezones[timezone],
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTimeWithTimezone = (
  dateTimeString: string,
  timezone: IndonesiaTimezone = "WIB",
): string => {
  const date = new Date(dateTimeString);

  const dateFormatted = date.toLocaleDateString("id-ID", {
    timeZone: indonesiaTimezones[timezone],
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const timeFormatted = date.toLocaleTimeString("id-ID", {
    timeZone: indonesiaTimezones[timezone],
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateFormatted} • ${timeFormatted} ${timezone}`;
};

export const formatTimeWithTimezone = (
  dateTimeString: string,
  timezone: IndonesiaTimezone = "WIB",
): string => {
  const date = new Date(dateTimeString);

  return date
    .toLocaleTimeString("id-ID", {
      timeZone: indonesiaTimezones[timezone],
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    })
    .replace("GMT+7", "WIB")
    .replace("GMT+8", "WITA")
    .replace("GMT+9", "WIT");
};

export const formatForDateTimeInput = (
  dateTimeString: string | null,
  timezone: IndonesiaTimezone = "WIB",
): string => {
  if (!dateTimeString) return "";

  const date = new Date(dateTimeString);

  const localDate = new Date(
    date.toLocaleString("en-US", {
      timeZone: indonesiaTimezones[timezone],
    }),
  );

  return localDate.toISOString().slice(0, 16);
};

export const localToUTC = (
  localDateTime: string,
  timezone: IndonesiaTimezone = "WIB",
): string => {
  if (!localDateTime) return "";

  const [datePart, timePart] = localDateTime.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);

  const localDate = new Date(Date.UTC(year, month - 1, day, hours, minutes));

  let offset = 0;
  if (timezone === "WIB") offset = -7;
  if (timezone === "WITA") offset = -8;
  if (timezone === "WIT") offset = -9;

  const utcDate = new Date(localDate.getTime() + offset * 60 * 60 * 1000);

  return utcDate.toISOString();
};
