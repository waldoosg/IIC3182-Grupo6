import { useState } from "react"
import { StickyNoteIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { hasNoteContent, NoteFields } from "@/components/note-fields"
import { ANCHOR_LABELS } from "@/domain/constants"
import { presetLabel } from "@/domain/format"
import type { Note, NoteAnchor, NotePreset } from "@/domain/types"
import { addNote, deleteNote, updateNote } from "@/storage/store"

function noteBody(note: Note): string {
  const presets = note.presets.map((preset) => presetLabel(preset)).join(", ")
  if (presets && note.text) return `${presets}. ${note.text}`
  return presets || note.text
}

function notePayload(
  presets: NotePreset[],
  text: string,
  anchor: NoteAnchor,
  sessionId?: string,
  exerciseId?: string,
  routineId?: string,
) {
  return {
    presets,
    text: text.trim(),
    anchor,
    sessionId: anchor === "routine" ? undefined : sessionId,
    exerciseId: anchor === "exercise" ? exerciseId : undefined,
    routineId: anchor === "routine" ? routineId : undefined,
  }
}

export function NoteDialog({
  triggerLabel,
  defaultAnchor,
  anchors,
  sessionId,
  exerciseId,
  routineId,
  note,
}: {
  triggerLabel: string
  defaultAnchor: NoteAnchor
  anchors: NoteAnchor[]
  sessionId?: string
  exerciseId?: string
  routineId?: string
  note?: Note
}) {
  const [open, setOpen] = useState(false)
  const [presets, setPresets] = useState<NotePreset[]>([])
  const [text, setText] = useState("")
  const [anchor, setAnchor] = useState<NoteAnchor>(defaultAnchor)
  const [error, setError] = useState("")
  const editing = Boolean(note)

  function save(event: { preventDefault: () => void }) {
    if (!hasNoteContent(presets, text)) {
      event.preventDefault()
      setError("Escribe una nota o elige una opción rápida.")
      return
    }
    const payload = notePayload(presets, text, anchor, sessionId, exerciseId, routineId)
    if (note) {
      updateNote(note.id, payload)
      toast.success("Nota actualizada")
    } else {
      addNote(payload)
      toast.success("Nota guardada")
    }
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) {
          setPresets(note?.presets ?? [])
          setText(note?.text ?? "")
          setAnchor(note?.anchor ?? defaultAnchor)
          setError("")
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className={editing ? undefined : "w-full"}
          aria-label={editing ? triggerLabel : undefined}
        >
          {editing ? null : <StickyNoteIcon data-icon="inline-start" />}
          {editing ? "Editar" : triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent
        closeSize="icon-lg"
        className="flex max-h-[85svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
      >
        <DialogHeader className="shrink-0 gap-1 px-4 pt-4 pr-16 pb-2">
          <DialogTitle>{editing ? "Editar nota" : "Nota"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Los datos actuales ya están cargados."
              : "Elige una opción rápida o escribe qué pasó."}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-1">
          <NoteFields
            compact
            presets={presets}
            onPresets={setPresets}
            text={text}
            onText={setText}
            anchor={anchor}
            onAnchor={setAnchor}
            anchors={anchors}
            error={error}
          />
        </div>
        <DialogFooter className="m-0 shrink-0 sm:flex-col">
          <DialogClose asChild>
            <Button type="button" size="lg" className="min-h-11 w-full" onClick={save}>
              {editing ? "Guardar cambios" : "Guardar nota"}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function SavedNote({
  note,
  anchors,
  sessionId,
  exerciseId,
  routineId,
}: {
  note: Note
  anchors: NoteAnchor[]
  sessionId?: string
  exerciseId?: string
  routineId?: string
}) {
  const body = noteBody(note)
  const label = ANCHOR_LABELS[note.anchor].toLowerCase()

  return (
    <li className="flex flex-col gap-2 rounded-xl border p-3">
      <p className="text-sm text-muted-foreground">Asociada a {label}</p>
      <p>{body}</p>
      <div className="flex flex-wrap gap-2">
        <NoteDialog
          triggerLabel={`Editar nota ${body}`}
          defaultAnchor={note.anchor}
          anchors={anchors}
          sessionId={sessionId}
          exerciseId={exerciseId}
          routineId={routineId}
          note={note}
        />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="destructive" size="lg" aria-label={`Eliminar nota ${body}`}>
              Eliminar
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar nota?</AlertDialogTitle>
              <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel size="lg">Cancelar</AlertDialogCancel>
              <AlertDialogAction
                size="lg"
                variant="destructive"
                onClick={() => {
                  deleteNote(note.id)
                  toast.success("Nota eliminada")
                }}
              >
                Eliminar nota
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  )
}
