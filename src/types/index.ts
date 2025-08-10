export interface Task {
  id: string;
  text: string;
  completed: boolean;
  archived: boolean;
  locationLink?: string;
  category?: string;
  tags?: string[];
  createdAt: string;
}

export interface Location {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}
