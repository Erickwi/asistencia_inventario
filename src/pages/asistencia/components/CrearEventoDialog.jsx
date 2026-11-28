import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function CrearEventoDialog({
  showCreateEvent,
  setShowCreateEvent,
  newEvent,
  setNewEvent,
  nombreError,
  horaError,
  isLoading,
  handleCreateEvent,
}) {
  return (
    <Dialog open={showCreateEvent} onOpenChange={setShowCreateEvent}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear nuevo evento</DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleCreateEvent}>
          <Input
            placeholder="Nombre del evento"
            value={newEvent.nombre}
            onChange={(e) =>
              setNewEvent({ ...newEvent, nombre: e.target.value })
            }
            required
          />
          {nombreError && (
            <span className="text-xs md:text-[13px] sm:text-sm text-red-500">
              {nombreError}
            </span>
          )}
          <label className="text-xs md:text-[13px] sm:text-sm text-muted-foreground mb-1">
            Establezca la hora de inicio y fin del evento
          </label>
          <Input
            type="time"
            placeholder="Hora de ingreso"
            value={newEvent.horaIngreso}
            onChange={(e) =>
              setNewEvent({ ...newEvent, horaIngreso: e.target.value })
            }
            required
          />
          <Input
            type="time"
            placeholder="Hora de salida"
            value={newEvent.horaSalida}
            onChange={(e) =>
              setNewEvent({ ...newEvent, horaSalida: e.target.value })
            }
            required
          />
          {horaError && (
            <span className="text-xs md:text-[13px] sm:text-sm text-red-500">
              {horaError}
            </span>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowCreateEvent(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !!nombreError || !!horaError}
            >
              Guardar evento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
