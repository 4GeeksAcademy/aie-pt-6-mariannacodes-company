"use client";
import { useState } from "react";
import { formatDate } from "@/lib/labels";
import { useNotes } from "@/hooks/useNotes";
interface NotesSectionProps {
  candidateId: string;
}
const NotesSection = ({ candidateId }: NotesSectionProps) => {
  const [content, setContent] = useState("");
  const {
    notes,
    isLoading,
    error,
    isAdding,
    addError,
    deletingId,
    addNote,
    removeNote,
    reload,
  } = useNotes(candidateId);
  const submitNote = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (await addNote(content)) setContent("");
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Notas internas</h2>
      <form className="mt-4 space-y-3" onSubmit={submitNote}>
        <label htmlFor="new-note" className="block text-sm font-medium text-gray-700">Nueva nota</label>
        <textarea
          id="new-note"
          rows={4}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={!content.trim() || isAdding}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAdding ? "Añadiendo…" : "Añadir nota"}
        </button>
        {addError && <p className="text-sm text-red-700" role="alert">{addError}</p>}
      </form>
      <div className="mt-6 space-y-3">
        {isLoading ? (
          <p className="text-sm text-gray-500">Cargando notas…</p>
        ) : error ? (
          <div role="alert" className="text-sm text-red-700">
            <p>{error}</p>
            <button type="button" onClick={reload} className="mt-2 font-semibold underline">Reintentar</button>
          </div>
        ) : notes.length === 0 ? (
          <p className="text-sm text-gray-500">Aún no hay notas para esta candidatura.</p>
        ) : (
          notes.map((note) => (
            <article key={note.id} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="whitespace-pre-wrap break-words text-sm text-gray-800">{note.content}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <time className="text-xs text-gray-500" dateTime={note.created_at}>{formatDate(note.created_at)}</time>
                <button
                  type="button"
                  disabled={deletingId === note.id}
                  onClick={() => void removeNote(note.id)}
                  className="text-sm font-medium text-red-700 hover:underline disabled:opacity-50"
                >
                  {deletingId === note.id ? "Eliminando…" : "Eliminar"}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default NotesSection;
