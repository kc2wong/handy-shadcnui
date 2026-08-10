import { useContext } from 'react';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';

import { useLogger } from './use-logger';

type LocalDate = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** Returns handlers to get/set the current timezone, and to extract date parts of a date in it. */
const useTimeZone = () => {
  const ctx = useContext(HandyShadcnUiContext);
  if (!ctx) {
    throw new Error('useTimeZone must be used within HandyShadcnUiProvider');
  }

  const logger = useLogger();

  const isValidTimeZone = (tz: string): boolean => {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      logger.warn(`Invalid timeZone = ${tz}`);
      return false;
    }
  };

  const setTimeZone = (tz: string) => {
    if (isValidTimeZone(tz)) {
      ctx.setTimeZone(tz);
    }
  };

  const zonedDate2LocalDate = (date: Date, tz?: string): LocalDate => {
    if (tz && !isValidTimeZone(tz)) {
      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        day: date.getDate(),
        hour: date.getHours(),
        minute: date.getMinutes(),
        second: date.getSeconds(),
      };
    }

    const parts = new Intl.DateTimeFormat(undefined, {
      timeZone: tz ?? ctx.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);

    const { year, month, day, hour, minute, second } = Object.fromEntries(
      parts
        .filter(
          (
            part
          ): part is Intl.DateTimeFormatPart & {
            type: Exclude<Intl.DateTimeFormatPartTypes, 'literal'>;
          } => part.type !== 'literal'
        )
        .map((part) => [part.type, Number(part.value)])
    );

    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
    };
  };

  return {
    timeZone: ctx.timeZone,
    setTimeZone,
    zonedDate2LocalDate,
  };
};

export { useTimeZone };
export type { LocalDate };
