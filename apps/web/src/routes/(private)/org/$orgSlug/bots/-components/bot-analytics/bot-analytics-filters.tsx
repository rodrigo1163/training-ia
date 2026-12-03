import { useEffect, useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { CalendarDays, RotateCcw } from "lucide-react";

import { Button } from "@training-ia/ui/components/ui/button";
import type { DateRange } from "@training-ia/ui/components/ui/calendar";
import { Calendar } from "@training-ia/ui/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@training-ia/ui/components/ui/popover";

import {
  formatDateInput,
  getAnalyticsPeriod,
} from "../../-helpers/bot-analytics";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

function parseDateInput(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateRange(range: DateRange | undefined) {
  if (!range?.from) return "Selecione o período";

  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const from = formatter.format(range.from);

  if (!range.to) return `${from} - ...`;

  return `${from} - ${formatter.format(range.to)}`;
}

export function BotAnalyticsFilters() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from: searchFrom, to: searchTo } = botDetailsRouteApi.useSearch();
  const navigate = useNavigate();
  const period = getAnalyticsPeriod(searchFrom, searchTo);
  const initialPeriod = getAnalyticsPeriod(undefined, undefined);
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>({
    from: parseDateInput(period.from),
    to: parseDateInput(period.to),
  });

  useEffect(() => {
    setRange({
      from: parseDateInput(period.from),
      to: parseDateInput(period.to),
    });
  }, [period.from, period.to]);

  const updatePeriod = async (nextRange: DateRange | undefined) => {
    setRange(nextRange);

    const { from, to } = nextRange ?? {};
    if (!from || !to) return;

    await navigate({
      params: { botSlug, orgSlug },
      replace: true,
      search: (previous) => ({
        ...previous,
        tab: "analytics",
        from: formatDateInput(from),
        to: formatDateInput(to),
      }),
      to: "/org/$orgSlug/bots/$botSlug",
    });
  };

  const resetPeriod = async () => {
    await updatePeriod({
      from: parseDateInput(initialPeriod.from),
      to: parseDateInput(initialPeriod.to),
    });
  };

  return (
    <div className="flex justify-end">
      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          <Button
            className="w-full justify-start text-left font-normal sm:w-auto sm:min-w-64"
            variant="outline"
          >
            <CalendarDays />
            <span className="truncate">{formatDateRange(range)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto p-0">
          <Calendar
            defaultMonth={range?.from}
            mode="range"
            numberOfMonths={2}
            onSelect={updatePeriod}
            selected={range}
          />
          <div className="border-t p-3">
            <Button
              className="w-full"
              onClick={resetPeriod}
              type="button"
              variant="ghost"
            >
              <RotateCcw />
              Resetar período
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
