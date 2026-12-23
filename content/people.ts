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
  { id: "dot", name: "Dot", token: "AXba1atX" },
  { id: "jimbo", name: "Jimbo", token: "nK0BIPIi" },
  { id: "charlie", name: "Charlie", token: "Oijo0QXr" },
  { id: "dom", name: "Dom", token: "kSs1bMlb" },
  { id: "richard", name: "Richard", token: "RJZiIt5s" },
];
