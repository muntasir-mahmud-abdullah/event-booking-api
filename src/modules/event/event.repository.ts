import type { IEvent } from "./event.interface";

const create = async (payload: IEvent) => {};

const findAll = async () => {};

const findById = async (id: string) => {};

const update = async (id: string, payload: IEvent) => {};

const deleteById = async (id: string) => {};

export const eventRepository = {
  create,
  findAll,
  findById,
  update,
  deleteById,
};
