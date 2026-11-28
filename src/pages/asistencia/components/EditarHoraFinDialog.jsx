import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function EditarHoraFinDialog({
  showEditHoraFin,
  setShowEditHoraFin,
  selectedEvent,
  nuevaHoraFin,
  setNuevaHoraFin,
  handleEditarHoraFin,
  isLoading,
}) {
  return (
    <Dialog open={showEditHoraFin} onOpenChange={setShowEditHoraFin}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar hora de fin</DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleEditarHoraFin}>
          <label className="text-xs md:text-[13px] sm:text-sm text-muted-foreground mb-1">
            Nueva hora de fin para <b>{selectedEvent}</b>
          </label>
          <Input
            type="time"
            value={nuevaHoraFin}
            onChange={(e) => setNuevaHoraFin(e.target.value)}
            required
          />
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowEditHoraFin(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
