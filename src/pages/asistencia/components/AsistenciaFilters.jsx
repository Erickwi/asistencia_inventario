import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AsistenciaFilters({
  searchQuery,
  setSearchQuery,
  selectedDepartment,
  setSelectedDepartment,
  Departments,
  dateFilter,
  setDateFilter,
}) {
  return (
    <div
      className="
        grid
        gap-4
        mb-4
        w-full
        grid-cols-1
        xs:grid-cols-1
        sm:grid-cols-2
        md:grid-cols-2
      "
    >
      <div className="w-full flex items-center mt-5.5">
        <TabsList className="flex flex-wrap gap-1 px-1 py-0 w-full">
          <TabsTrigger
            value="regular"
            className="text-[10px] md:text-[11px] sm:text-[11px] px-2 py-1"
          >
            Asistencia Diaria
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="text-[10px] md:text-[11px] sm:text-[11px] px-2 py-1"
          >
            Asistencia en Eventos
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 gap-4 w-full xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col w-full">
          <label className="mb-1 text-xs md:text-[13px] sm:text-sm font-medium">
            Buscar empleado
          </label>
          <Input
            placeholder="Buscar empleado..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs md:text-[13px] sm:text-sm"
          />
        </div>

        <div className="flex flex-col w-full">
          <label className="mb-1 text-xs md:text-[13px] sm:text-sm font-medium">
            Departamento
          </label>
          <Select
            onValueChange={setSelectedDepartment}
            value={selectedDepartment}
          >
            <SelectTrigger className="w-full border border-gray-300 rounded-md bg-white p-2 shadow-sm focus:ring-2 focus:ring-indigo-500 text-xs md:text-[13px] sm:text-sm">
              <SelectValue
                placeholder="Seleccionar Departamento"
                className="departamento"
              />
            </SelectTrigger>
            <SelectContent>
              {Departments.map((dept) => (
                <SelectItem
                  key={dept.value}
                  value={dept.value}
                  className="text-xs md:text-[13px] sm:text-sm"
                >
                  <span role="img" aria-label={dept.label}></span>{" "}
                  {dept.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col w-full">
          <label className="mb-1 text-xs md:text-[13px] sm:text-sm font-medium">
            Fecha
          </label>
          <Select onValueChange={setDateFilter} value={dateFilter}>
            <SelectTrigger className="w-full border border-gray-300 rounded-md bg-white p-2 shadow-sm focus:ring-2 focus:ring-indigo-500 text-xs md:text-[13px] sm:text-sm">
              <SelectValue placeholder="Seleccionar Fecha" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value="all"
                className="text-xs md:text-[13px] sm:text-sm"
              >
                <span role="img" aria-label="Todos">
                  📅
                </span>{" "}
                Todos
              </SelectItem>
              <SelectItem
                value="today"
                className="text-xs md:text-[13px] sm:text-sm"
              >
                <span role="img" aria-label="Hoy">
                  🗓️
                </span>{" "}
                Hoy
              </SelectItem>
              <SelectItem
                value="thisWeek"
                className="text-xs md:text-[13px] sm:text-sm"
              >
                <span role="img" aria-label="Esta Semana">
                  📅
                </span>{" "}
                Esta Semana
              </SelectItem>
              <SelectItem
                value="lastMonth"
                className="text-xs md:text-[13px] sm:text-sm"
              >
                <span role="img" aria-label="Mes Anterior">
                  📆
                </span>{" "}
                Mes Anterior
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
