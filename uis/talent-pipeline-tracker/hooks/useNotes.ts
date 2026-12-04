"use client";

import { useEffect, useState } from "react";
import { createNote, deleteNote, getNotes } from "@/services/api";
import type { Note } from "@/types/candidate";

const sortByNewest = (notes: Note[]): Note[] =>
  [...notes].sort(
    (first, second) =>
      new Date(second.created_at).getTime() -
      new Date(first.created_at).getTime(),
  );

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "No se pudieron cargar las notas.";

export const useNotes = (id: string) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    const loadNotes = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getNotes(id);
        if (!ignore) {
          setNotes(sortByNewest(result));
        }
      } catch (caughtError) {
        if (!ignore) {
          setError(getErrorMessage(caughtError));
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    void loadNotes();
    return () => {
      ignore = true;
    };
  }, [id, reloadCount]);

  const addNote = async (content: string): Promise<boolean> => {
    if (!content.trim()) {
      setAddError("La nota no puede estar vacía.");
      return false;
    }

    setIsAdding(true);
    setAddError(null);
    try {
      const createdNote = await createNote(id, content);
      if (createdNote) {
        setNotes((current) => sortByNewest([createdNote, ...current]));
      } else {
        setNotes(sortByNewest(await getNotes(id)));
      }
      return true;
    } catch (caughtError) {
      setAddError(getErrorMessage(caughtError));
      return false;
    } finally {
      setIsAdding(false);
    }
  };

  const removeNote = async (noteId: string): Promise<void> => {
    if (!window.confirm("¿Eliminar esta nota?")) {
      return;
    }

    setDeletingId(noteId);
    setError(null);
    try {
      await deleteNote(id, noteId);
      setNotes((current) => current.filter((note) => note.id !== noteId));
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setDeletingId(null);
    }
  };

  const reload = (): void => setReloadCount((count) => count + 1);

  return {
    notes,
    isLoading,
    error,
    isAdding,
    addError,
    deletingId,
    addNote,
    removeNote,
    reload,
  };
};
