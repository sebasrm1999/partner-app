import { addDays, addMonths, endOfMonth, endOfWeek, format, parseISO, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import { Pressable, View } from 'react-native';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { TextLink } from './text-link';

const MAX_DOTS = 3;
const INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

type Props = {
  /** YYYY-MM. */
  month: string;
  /** YYYY-MM-DD, like all the days. */
  selected: string;
  today: string;
  /** How many things there are on a day. Shown as dots. */
  countOf: (date: string) => number;
  onSelect: (date: string) => void;
  onChangeMonth: (month: string) => void;
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Whole weeks, from Monday. */
function weeksOf(month: string): string[][] {
  const first = startOfWeek(parseISO(`${month}-01`), { weekStartsOn: 1 });
  const last = endOfWeek(endOfMonth(parseISO(`${month}-01`)), { weekStartsOn: 1 });
  const weeks: string[][] = [];
  for (let monday = first; monday <= last; monday = addDays(monday, 7)) {
    const start = monday;
    weeks.push(INITIALS.map((_, index) => format(addDays(start, index), 'yyyy-MM-dd')));
  }
  return weeks;
}

/** One month, to pick a day and see which ones have something. */
export function MonthCalendar({
  month,
  selected,
  today,
  countOf,
  onSelect,
  onChangeMonth,
}: Readonly<Props>) {
  const move = (months: number) =>
    onChangeMonth(format(addMonths(parseISO(`${month}-01`), months), 'yyyy-MM'));

  return (
    <View className="px-5">
      <View className="-mr-2.5 flex-row items-center">
        <AppText className="flex-1" variant="label">
          {capitalize(format(parseISO(`${month}-01`), 'MMMM yyyy', { locale: es }))}
        </AppText>
        <TextLink onPress={() => onSelect(today)} title="Hoy" />
        <IconButton
          android="chevron_left"
          ios="chevron.left"
          label="Mes anterior"
          onPress={() => move(-1)}
        />
        <IconButton
          android="chevron_right"
          ios="chevron.right"
          label="Mes siguiente"
          onPress={() => move(1)}
        />
      </View>
      <View
        accessibilityElementsHidden
        className="flex-row"
        importantForAccessibility="no-hide-descendants"
      >
        {INITIALS.map((initial, index) => (
          <AppText
            className="flex-1 text-center"
            key={`${initial}${index}`}
            tone="muted"
            variant="caption"
          >
            {initial}
          </AppText>
        ))}
      </View>
      {weeksOf(month).map((week) => (
        <View className="flex-row" key={week[0]}>
          {week.map((date) => (
            <Day
              count={countOf(date)}
              date={date}
              isOutside={!date.startsWith(month)}
              isSelected={date === selected}
              isToday={date === today}
              key={date}
              onPress={() => onSelect(date)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

type DayProps = {
  date: string;
  count: number;
  isSelected: boolean;
  isToday: boolean;
  /** Of the month before or after. */
  isOutside: boolean;
  onPress: () => void;
};

function Day({ date, count, isSelected, isToday, isOutside, onPress }: Readonly<DayProps>) {
  const name = capitalize(format(parseISO(date), "EEEE d 'de' MMMM", { locale: es }));
  const outline = isToday && !isSelected ? 'border-primary-strong' : 'border-transparent';
  const tone = isOutside ? 'muted' : 'default';
  return (
    <Pressable
      accessibilityLabel={count ? `${name}, ${count}` : name}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      className={`h-11 flex-1 items-center justify-center rounded-2xl border-2 active:opacity-70 ${outline} ${isSelected ? 'bg-primary' : ''}`}
      onPress={onPress}
    >
      <AppText
        tone={isSelected ? 'onPrimary' : tone}
        variant={isSelected || count ? 'label' : 'caption'}
      >
        {Number(date.slice(8))}
      </AppText>
      <View className="h-[5px] flex-row gap-[3px]">
        {Array.from({ length: Math.min(count, MAX_DOTS) }, (_, index) => (
          <View
            className={`h-[5px] w-[5px] rounded-full ${isSelected ? 'bg-on-primary' : 'bg-primary-strong'}`}
            key={index}
          />
        ))}
      </View>
    </Pressable>
  );
}
