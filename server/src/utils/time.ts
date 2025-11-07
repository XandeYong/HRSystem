/**
 * Utility functions for handling TIME columns in PostgreSQL/Prisma
 * TIME columns are stored as DateTime in Prisma but represent only time values
 */

/**
 * Converts a time string (HH:MM:SS or HH:MM) to a Date object
 * Uses a fixed date (1970-01-01) as the base since TIME columns don't store dates
 * Uses UTC to avoid timezone conversion issues
 */
export function timeStringToDateTime(timeString: string | null | undefined): Date | null {
  if (!timeString) return null;
  
  // Handle formats like "09:00:00" or "09:00"
  const parts = timeString.split(':');
  if (parts.length < 2) return null;
  
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parts.length > 2 ? parseInt(parts[2], 10) : 0;
  
  // Use UTC to avoid timezone conversion - TIME columns store time without timezone
  const date = new Date(Date.UTC(1970, 0, 1, hours, minutes, seconds));
  return date;
}

/**
 * Converts a Date object to a time string (HH:MM:SS)
 * Extracts only the time portion from the DateTime using UTC methods
 * This ensures we get the exact time as stored in the database without timezone conversion
 */
export function dateTimeToTimeString(date: Date | null | undefined): string | null {
  if (!date) return null;
  
  // Use UTC methods to avoid timezone conversion - TIME columns are timezone-agnostic
  const hours = date.getUTCHours().toString().padStart(2, '0');
  const minutes = date.getUTCMinutes().toString().padStart(2, '0');
  const seconds = date.getUTCSeconds().toString().padStart(2, '0');
  
  return `${hours}:${minutes}:${seconds}`;
}

