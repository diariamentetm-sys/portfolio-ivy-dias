/** Compare paths ignoring trailing slashes (locale-prefixed routes included). */
export function samePath(current: string, target: string): boolean {
  const norm = (value: string) => {
    if (!value) return "/";
    const trimmed = value.replace(/\/+$/, "");
    return trimmed.length ? trimmed : "/";
  };
  return norm(current) === norm(target);
}
