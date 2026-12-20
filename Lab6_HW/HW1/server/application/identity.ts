export interface Actor { uid: string }
export type VerifyToken = (token: string) => Promise<Actor>
