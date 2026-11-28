import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

export default function AsistenciaStats({
  totalEmployees,
  presentToday,
  absentToday,
  currentTime,
  isDesktop,
  availableHeight,
}) {
  const stats = [
    { title: "Total Empleados", value: totalEmployees },
    { title: "Presentes Hoy", value: presentToday },
    { title: "Ausentes", value: absentToday },
    {
      title: "Hora Actual",
      value: currentTime,
      icon: (
        <span className="hidden sm:inline-block mr-2">
          <Clock className="h-4 w-4" />
        </span>
      ),
    },
  ];

  return (
    <div
      className="
        grid
        grid-cols-2
        grid-rows-2
        gap-4
        sm:grid-cols-2
        sm:grid-rows-1
        md:grid-cols-3
        lg:grid-cols-4
      "
      style={isDesktop ? { maxHeight: availableHeight, overflowY: "auto" } : {}}
    >
      {stats.map(({ title, value, icon }, index) => (
        <Card
          key={index}
          className="p-1 sm:p-2 h-full flex flex-col justify-center min-h-0"
          style={{ minHeight: 60, height: "auto" }}
        >
          <CardHeader className="pb-0 flex-1 flex flex-col items-center">
            <CardTitle className="text-xs md:text-[13px] sm:text-sm font-medium text-center leading-tight">
              {title}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-1">
            <div className="text-sm sm:text-xl font-bold flex items-center justify-center text-center">
              {icon} {value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
