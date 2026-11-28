import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
} from "@/components/ui/pagination";

export default function AsistenciaEventosTable({
  selectedEvent,
  setSelectedEvent,
  availableEvents,
  isLoading,
  filteredEventRecords,
  eventCurrentRecords,
  formatTimeForDisplay,
  isDesktop,
  eventCurrentPage,
  setEventCurrentPage,
  eventTotalPages,
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">
          Asistencia en Eventos
        </CardTitle>
        <CardDescription className="text-xs md:text-[13px] sm:text-sm">
          Registro de asistencia por evento
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-xs md:text-[13px] sm:text-sm font-semibold mb-2">
              Evento:
            </h3>
            <Select
              value={selectedEvent}
              onValueChange={(value) => setSelectedEvent(value)}
            >
              <SelectTrigger className="text-xs md:text-[13px] sm:text-sm w-[200px] sm:w-[250px]">
                <SelectValue
                  className="text-xs md:text-[13px] sm:text-sm"
                  placeholder="Seleccione el evento"
                />
              </SelectTrigger>
              <SelectContent>
                {availableEvents.length === 0 ? (
                  <div className="px-4 py-2 text-muted-foreground text-sm">
                    No hay eventos disponibles
                  </div>
                ) : (
                  availableEvents.map((event) => (
                    <SelectItem
                      className="text-xs md:text-[13px] sm:text-sm"
                      key={event}
                      value={event}
                    >
                      {event}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedEvent ? (
          <>
            {isLoading ? (
              <div className="text-center p-8">
                <div className="h-6 w-6 animate-spin mx-auto mb-2">⟳</div>
                <p>Cargando datos...</p>
              </div>
            ) : filteredEventRecords.length === 0 ? (
              <div className="text-center p-8 border rounded-md">
                <p className="text-xs md:text-[13px] sm:text-sm text-muted-foreground">
                  No hay asistencias registradas para este evento.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[600px] text-xs md:text-[13px] sm:text-sm">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Departamento</TableHead>
                      <TableHead>Entrada</TableHead>
                      <TableHead>Salida</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eventCurrentRecords.map((attendee) => {
                      const tieneEntrada = !!attendee.entrada;
                      const tieneSalida = !!attendee.salida;
                      let estadoBadge = "no_asistio";
                      let estadoTexto = "Falta registrar";
                      if (tieneEntrada && tieneSalida) {
                        estadoBadge = "presente";
                        estadoTexto = "Completo";
                      } else if (tieneEntrada && !tieneSalida) {
                        estadoBadge = "no_asistio";
                        estadoTexto = "Incompleto";
                      }
                      return (
                        <TableRow key={attendee.id}>
                          <TableCell>{attendee.nombre}</TableCell>
                          <TableCell>{attendee.departamento}</TableCell>
                          <TableCell>
                            {attendee.entrada
                              ? formatTimeForDisplay(attendee.entrada)
                              : "Falta registrar"}
                          </TableCell>
                          <TableCell>
                            {attendee.salida
                              ? formatTimeForDisplay(attendee.salida)
                              : "Falta registrar"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={estadoBadge}>{estadoTexto}</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-8 border rounded-md">
            <p className="text-muted-foreground">
              Selecciona un evento para ver las asistencias
            </p>
          </div>
        )}
        {eventCurrentRecords.length > 0 && isDesktop && (
          <Pagination className="mt-4" style={{ minHeight: "48px" }}>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setEventCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  aria-disabled={eventCurrentPage === 1}
                  className={
                    eventCurrentPage === 1
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
              {Array.from({ length: eventTotalPages }, (_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    isActive={eventCurrentPage === i + 1}
                    onClick={() => setEventCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setEventCurrentPage((prev) =>
                      Math.min(prev + 1, eventTotalPages)
                    )
                  }
                  aria-disabled={eventCurrentPage === eventTotalPages}
                  className={
                    eventCurrentPage === eventTotalPages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </CardContent>
    </Card>
  );
}
