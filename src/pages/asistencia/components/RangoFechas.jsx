import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DayPicker } from "react-day-picker";
import { CalendarIcon, Calendar } from "lucide-react";
import "react-day-picker/dist/style.css";

export default function RangoFechas({ dateRange, setDateRange }) {
  return (
    <div
      className="
        space-y-3
        col-span-1
        sm:col-span-2
        lg:col-span-1
        sm:row-start-2
        lg:row-start-auto
        w-full
      "
    >
      <div className="flex items-center mb-2 sm:mb-3">
        <Calendar className="mr-2 h-5 w-5 text-muted-foreground" />
        <h3 className="font-semibold text-xs md:text-[13px] sm:text-sm">
          Rango de Fechas
        </h3>
      </div>

      <div className="border rounded-md p-2 sm:p-3 min-h-[120px] sm:min-h-[200px] bg-muted/30">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left"
            >
              <CalendarIcon className="mr-2" />
              {dateRange?.from ? (
                dateRange.to ? (
                  `${dateRange.from.toLocaleDateString()} - ${dateRange.to.toLocaleDateString()}`
                ) : (
                  dateRange.from.toLocaleDateString()
                )
              ) : (
                <span className="text-xs md:text-[13px] sm:text-sm">
                  Seleccionar rango de fechas
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <DayPicker
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              disabled={{ dayOfWeek: [0, 6] }}
            />
          </PopoverContent>
        </Popover>

        <div className="mt-4">
          {dateRange?.from && dateRange?.to ? (
            <div className="space-y-1">
              <p className="text-xs md:text-[13px] sm:text-sm">
                <span className="font-medium">Desde:</span>{" "}
                {dateRange.from.toLocaleDateString()}
              </p>
              <p className="text-xs md:text-[13px] sm:text-sm">
                <span className="font-medium">Hasta:</span>{" "}
                {dateRange.to.toLocaleDateString()}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Total:{" "}
                {Math.round(
                  (dateRange.to - dateRange.from) / (1000 * 60 * 60 * 24)
                )}{" "}
                días
              </p>
            </div>
          ) : (
            <p className="text-xs md:text-[13px] sm:text-sm text-muted-foreground mt-4">
              Seleccione un rango de fechas para el reporte
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
