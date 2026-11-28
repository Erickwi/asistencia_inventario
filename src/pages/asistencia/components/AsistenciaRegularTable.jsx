import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
} from "@/components/ui/pagination";

export default function AsistenciaRegularTable({
  isLoading,
  error,
  currentRecords,
  isDesktop,
  currentPage,
  setCurrentPage,
  totalPages,
  formatDateForDisplay,
  formatTimeForDisplay,
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">
          Registros de Asistencia Diaria
        </CardTitle>
        <CardDescription className="text-xs md:text-[13px] sm:text-sm">
          Ver y gestionar los registros de asistencia de los empleados.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <p className="text-xs md:text-[13px] sm:text-sm">Cargando datos...</p>
        )}
        {error && (
          <p className="text-red-500 text-xs md:text-[13px] sm:text-sm">
            {error}
          </p>
        )}
        {!isLoading && !error && (
          <>
            {currentRecords.length === 0 ? (
              <Alert variant="destructive">
                <AlertTitle>No hay registros</AlertTitle>
                <AlertDescription>
                  No se encontraron registros para la búsqueda o filtros
                  seleccionados.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="overflow-x-auto w-full">
                <div className="max-h-[500px] overflow-y-auto">
                  <Table className="min-w-[700px] text-xs md:text-[13px] sm:text-sm">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead className="hidden md:table-cell">
                          Departamento
                        </TableHead>
                        <TableHead>Entrada</TableHead>
                        <TableHead>Salida</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="hidden lg:table-cell">
                          Fecha
                        </TableHead>
                        <TableHead className="hidden lg:table-cell">
                          Observación/Novedad
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentRecords.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.nombre}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            {item.departamento}
                          </TableCell>
                          <TableCell>
                            {item.entrada
                              ? formatTimeForDisplay(item.entrada)
                              : "No registra entrada"}
                          </TableCell>
                          <TableCell>
                            {item.salida
                              ? formatTimeForDisplay(item.salida)
                              : "No registra salida"}
                          </TableCell>
                          <TableCell>
                            {item.estado === 1 ? (
                              <Badge variant="presente">Completo</Badge>
                            ) : (
                              <Badge variant="no_asistio">Pendiente</Badge>
                            )}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            {formatDateForDisplay(item.fecha)}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            {item.observacion || "No registra novedades"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Paginación */}
        {currentRecords.length > 0 && isDesktop && (
          <Pagination className="mt-4" style={{ minHeight: "48px" }}>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  aria-disabled={currentPage === 1}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    isActive={currentPage === i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  aria-disabled={currentPage === totalPages}
                  className={
                    currentPage === totalPages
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
