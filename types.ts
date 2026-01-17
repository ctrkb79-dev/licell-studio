
export interface TranscriptionResult {
  text: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
  fileName?: string;
  fileSize?: number;
  errorMessage?: string;
}

export interface ChunkInfo {
  index: number;
  total: number;
  base64: string;
}
