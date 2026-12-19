//? Extract token using extractToken() .
const extractToken = (authorization: string | undefined) => {
  if (authorization?.startsWith("Bearer ")) {
    const token = authorization.slice(7);
    if (!token.trim()) return undefined;
    else return token.trim();
  } else {
    if (!authorization?.trim()) return undefined;
    return authorization;
  }
};

export default extractToken;
