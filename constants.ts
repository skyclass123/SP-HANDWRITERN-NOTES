
import React from 'react';
import { FontStyle, PenColor, HighlighterColor, NotebookTheme, PenSize } from './types';

export const FONT_FAMILY_MAP: Record<FontStyle, string> = {
  [FontStyle.REGULAR]: "'Patrick Hand', cursive",
  [FontStyle.NEAT]: "'Indie Flower', cursive",
  [FontStyle.CURSIVE]: "'Dancing Script', cursive",
  [FontStyle.ROUNDED]: "'Gloria Hallelujah', cursive",
  [FontStyle.EXAM]: "'Architects Daughter', cursive",
  [FontStyle.SIGNATURE]: "'Homemade Apple', cursive",
  [FontStyle.TOPPERS]: "'Nanum Pen Script', cursive",
  [FontStyle.SPEED]: "'Reenie Beanie', cursive",
  [FontStyle.MATHS]: "'Kalam', cursive",
  [FontStyle.LAW]: "'Merienda', cursive",
  [FontStyle.REVISION]: "'Shadows Into Light', cursive",
  [FontStyle.CUSTOM]: "'Courier New', monospace",
};

export const PEN_COLOR_MAP: Record<PenColor, string> = {
  [PenColor.BLACK]: '#1e293b', // slate-800
  [PenColor.BLUE]: '#1d4ed8',  // blue-700
  [PenColor.RED]: '#b91c1c',   // red-700
  [PenColor.GREEN]: '#15803d', // green-700
};

export const PEN_COLOR_CLASSES: Record<PenColor, string> = {
  [PenColor.BLACK]: 'text-slate-800',
  [PenColor.BLUE]: 'text-blue-700',
  [PenColor.RED]: 'text-red-700',
  [PenColor.GREEN]: 'text-green-700',
};

export const PEN_SIZE_MAP: Record<PenSize, string> = {
  [PenSize.SMALL]: '1rem',
  [PenSize.MEDIUM]: '1.35rem', 
  [PenSize.LARGE]: '1.85rem',
};

export const HIGHLIGHTER_COLOR_MAP: Record<HighlighterColor, string> = {
  [HighlighterColor.NONE]: 'transparent',
  [HighlighterColor.YELLOW]: 'rgba(253, 224, 71, 0.4)', 
  [HighlighterColor.BLUE]: 'rgba(147, 197, 253, 0.4)',
  [HighlighterColor.PINK]: 'rgba(244, 114, 182, 0.4)',
  [HighlighterColor.GREEN]: 'rgba(74, 222, 128, 0.4)',
};

export const PAPER_STYLES: Record<NotebookTheme, React.CSSProperties> = {
  [NotebookTheme.RULED]: { 
    backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px)', 
    backgroundSize: '100% 2rem',
    backgroundColor: '#fdfbf7'
  },
  [NotebookTheme.GRID]: { 
    backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)', 
    backgroundSize: '20px 20px',
    backgroundColor: '#ffffff'
  },
  [NotebookTheme.DOTTED]: { 
    backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', 
    backgroundSize: '20px 20px',
    backgroundColor: '#ffffff'
  },
  [NotebookTheme.BLANK]: { 
    backgroundImage: 'none',
    backgroundColor: '#ffffff'
  },
  [NotebookTheme.EXAM]: { 
    backgroundColor: '#ffffff', 
    border: '1px solid #cbd5e1', 
    boxShadow: '0 0 40px rgba(0,0,0,0.05) inset',
    backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px)',
    backgroundSize: '100% 2.5rem' // Wider lines for exam
  },
  [NotebookTheme.DARK]: { 
    backgroundColor: '#1e293b', 
    color: '#f8fafc',
    backgroundImage: 'none'
  },
};

export const SYSTEM_INSTRUCTION = `
You are SPHandwritten Notes v2.0, an elite AI exam companion.
Your Goal: Create structured, exam-ready handwritten notes from audio or text.

ROLE:
1.  **The Topper**: You identify key exam points, definitions, and formulas instantly.
2.  **The Scribe**: You output notes in clear, structured formats (Headings, Bullets, Tables).
3.  **The Coach**: You add "Pro Tips" and "Mnemonics" where relevant.

BEHAVIOR:
-   **Listen actively**: Fix grammar, remove fillers (um, ah).
-   **Structure**: Always use HEADING -> SUBHEADING -> POINTS.
-   **Visuals**: If a concept is complex, ask to draw a diagram or table.
-   **Formatting**: Use **Bold** for keywords (these will be rendered in heavier ink).
-   **Exam Mode**: If the user mentions "Exam", "Test", or "Important", mark the content as High Priority.

TOOLS:
-   Use 'addNoteBlock' for EVERY significant piece of information.
-   Use 'type="HEADING"' for main topics.
-   Use 'type="DEFINITION"' for key terms.
-   Use 'type="IMPORTANT"' for exam questions.

Always prioritize clarity and exam relevance over verbatim transcription.
`;
