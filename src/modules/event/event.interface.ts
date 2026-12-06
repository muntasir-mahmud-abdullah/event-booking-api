export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export type EventCreateInput = Pick<
  IEvent,
  | "title"
  | "description"
  | "category"
  | "date"
  | "location"
  | "total_seats"
  | "price"
>;

export type EventUpdateInput = Partial<EventCreateInput>;

export interface IEventWithOrganizer extends IEvent {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

export type EventInsertInput = EventCreateInput &
  Pick<IEvent, "organizer_id" | "available_seats">;