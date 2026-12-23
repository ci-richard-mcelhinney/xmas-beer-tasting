import { people, type Person } from "../../content/people";

export type { Person };
export { people };

export function findPersonByToken(token: string): Person | undefined {
  return people.find((p) => p.token === token);
}
