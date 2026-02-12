
import { getSession } from "@/lib/auth";
import GameClient from "@/components/GameClient";

export default async function Home() {
  const user = await getSession();

  return <GameClient user={user} />;
}
