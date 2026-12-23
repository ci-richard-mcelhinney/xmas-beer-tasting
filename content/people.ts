// The five tasters. Each person's `token` is the secret part of their personal
// link: https://<your-site>/t/<token>
//
// To change a name, just edit `name`. Keep `id` stable once ratings exist
// (ratings are stored against the id). To issue a new link, change the token.
// Generate a new random token with:
//   node -e "console.log(require('crypto').randomBytes(6).toString('base64url'))"

export type Person = {
  id: string;
  name: string;
  token: string;
};

export const people: Person[] = [
  { id: "person1", name: "Richard", token: "RJZiIt5s" },
  { id: "person2", name: "Taster Two", token: "AXba1atX" },
  { id: "person3", name: "Taster Three", token: "nK0BIPIi" },
  { id: "person4", name: "Taster Four", token: "Oijo0QXr" },
  { id: "person5", name: "Taster Five", token: "kSs1bMlb" },
];
