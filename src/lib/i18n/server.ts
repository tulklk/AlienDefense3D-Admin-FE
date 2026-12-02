import "server-only";
import { cookies } from "next/headers";
import { getLocale, localeCookie, translate } from "./index";

export async function requestLocale() {
  return getLocale((await cookies()).get(localeCookie)?.value);
}

export async function localizedTitle(title: string) {
  return { title: translate(await requestLocale(), title) };
}
