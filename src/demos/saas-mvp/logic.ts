export function allocate(members: string[], limit: number) {
  return { active: members.slice(0, limit), waiting: members.slice(limit) };
}
