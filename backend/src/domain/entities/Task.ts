export interface Task {
  id: number;
  type: string;
  status: string;
  agent: string | null;
  input_data: string | null;
  output_data: string | null;
  retries: number;
  created_at: string;
  updated_at: string;
}
