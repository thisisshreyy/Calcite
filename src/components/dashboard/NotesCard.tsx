import { ExternalLink, FileText } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { useCalcite } from "@/state/CalciteStore"

function NotesCard() {
  const { state } = useCalcite()
  const navigate = useNavigate()

  const recentNotes = [...state.notes]
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, 4)

  const folderForNote = (folderId: string) =>
    state.noteFolders.find((folder) => folder.id === folderId)

  return (
    <section className="calcite-card calcite-card-interactive rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#B9AEC9]">Recent notes</p>
          <p className="mt-0.5 text-xs text-[#6F687A]">
            {state.notes.length === 0
              ? "Capture thoughts in Markdown"
              : `${state.notes.length} note${state.notes.length === 1 ? "" : "s"} across ${state.noteFolders.length} folder${state.noteFolders.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <Link
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#191326]/40 px-3 py-1.5 text-xs font-medium text-[#B9AEC9] opacity-60 transition hover:border-[#9B6CFF]/50 hover:bg-[#191326]/80 hover:text-[#F4F0FF] hover:opacity-100"
          to="/notes"
        >
          Open notes
          <ExternalLink size={12} />
        </Link>
      </div>

      {recentNotes.length > 0 ? (
        <div className="mt-4 divide-y divide-white/[0.06]">
          {recentNotes.map((note) => {
            const folder = folderForNote(note.folderId)
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => navigate("/notes", { state: { noteId: note.id } })}
                className="flex w-full items-start gap-3 py-2.5 text-left transition hover:opacity-85"
              >
                <FileText
                  size={15}
                  className="mt-0.5 shrink-0 text-[#9B6CFF]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-[#F4F0FF]">
                    {note.title || "Untitled note"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#777080]">
                    {folder?.name ?? "Inbox"}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="mt-3.5 rounded-xl border border-dashed border-white/[0.08] bg-[#0B0812]/50 px-3.5 py-2.5 text-xs text-[#777080]">
          No notes yet. Click New Note above to start writing.
        </div>
      )}
    </section>
  )
}

export default NotesCard
