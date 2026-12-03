import type { Metadata } from "next";
import { FlashcardDeck } from "@/components/flashcard-deck";
import { flashcards } from "@/lib/flashcards";

export const metadata: Metadata = { title: "FAA Part 107 Flashcards" };

export default function FlashcardsPage() {
  return <FlashcardDeck title="All Flashcards" cards={flashcards} activityHref="/flashcards" />;
}
