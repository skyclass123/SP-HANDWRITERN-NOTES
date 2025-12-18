
export enum FontStyle {
  REGULAR = 'SP-Regular',
  NEAT = 'SP-Neat',
  CURSIVE = 'SP-Cursive',
  ROUNDED = 'SP-Rounded',
  EXAM = 'SP-Exam Style',
  SIGNATURE = 'SP-Signature Style',
  TOPPERS = 'SP-Toppers Clean', 
  SPEED = 'SP-Speed Writing', 
  MATHS = 'SP-Maths Heavy', 
  LAW = 'SP-Law Dense', 
  REVISION = 'SP-Revision Micro', 
  CUSTOM = 'Custom Handwriting',
}

export enum PenColor {
  BLACK = 'black',
  BLUE = 'blue',
  RED = 'red',
  GREEN = 'green',
}

export enum PenSize {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
}

export enum HighlighterColor {
  NONE = 'none',
  YELLOW = 'yellow',
  BLUE = 'blue',
  PINK = 'pink',
  GREEN = 'green',
}

export enum NoteBlockType {
  HEADING = 'HEADING',
  SUBHEADING = 'SUBHEADING',
  PARAGRAPH = 'PARAGRAPH',
  BULLET = 'BULLET',
  TABLE = 'TABLE',
  FLOWCHART = 'FLOWCHART',
  DEFINITION = 'DEFINITION',
  FLASHCARD = 'FLASHCARD',
  MIND_MAP = 'MIND_MAP',
  DRAWING = 'DRAWING',
  IMAGE = 'IMAGE',
  TEXTBOX = 'TEXTBOX',
  RICH_TEXT = 'RICH_TEXT',
  TOC = 'TOC',
}

export enum NotebookTheme {
  RULED = 'Ruled',
  GRID = 'Grid',
  DOTTED = 'Dotted',
  BLANK = 'Blank',
  EXAM = 'Exam Sheet',
  DARK = 'Blackboard',
}

export enum InputMode {
  TEXT = 'text',
  SPEECH = 'speech',
  YOUTUBE = 'youtube'
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface FlashcardData {
  term: string;
  definition: string;
}

export interface MindMapData {
  center: string;
  branches: {
    label: string;
    items: string[];
  }[];
}

export interface NoteBlock {
  id: string;
  type: NoteBlockType;
  content: string | TableData | FlashcardData | MindMapData;
  font: FontStyle;
  color: PenColor;
  highlight: HighlighterColor;
  size?: PenSize;
  timestamp: number;
}

export interface Page {
  id: string;
  subject: string; // New: Hierarchy
  chapter: string; // New: Hierarchy
  title: string;
  blocks: NoteBlock[];
  theme: NotebookTheme;
  isLocked: boolean;
  isBookmarked: boolean;
  createdAt: number;
  lastRevision: number; // New: Study Intel
  revisionCount: number; // New: Study Intel
  timeSpent: number; // New: Minutes spent
  masteryScore: number; // 0-100
}

export interface NotebookState {
  pages: Page[];
  activePageId: string;
  lastEdited: number;
  securityPin?: string;
  userName?: string;
  focusMode: boolean; // New
  totalStudyTime: number; // New
}

// Aliases and values for compatibility
export type NoteFont = FontStyle;
export const NoteFont = FontStyle;

export type PaperStyle = NotebookTheme;
export const PaperStyle = NotebookTheme;

export interface NoteSettings {
  font: FontStyle;
  penColor: PenColor;
  paperStyle: NotebookTheme;
  penSize: PenSize;
  isHighlighterMode: boolean;
}

export interface NoteContent {
  rawMarkdown: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
