/*
 * Le navigateur intégré d’une appli de Meta : la page ouverte depuis une pub, un lien dans Messenger ou en message
 * privé sur Instagram ne tourne pas dans Safari ou Chrome, mais dans l’appli elle-même. Pour le dire à l’écran de
 * l’export (revenir dans cette appli après l’export, src/contenu/parcours.ts, etapeDuRetour). Le serveur reconnaît les
 * mêmes marques pour compter (src/server/visites.ts, sourceDe ; src/server/navigateur.ts, familleDe).
 */

/** L’appli de Meta dont le navigateur intégré affiche la page. */
export type AppliHote = "Facebook" | "Messenger" | "Instagram";

/**
 * L’appli de Meta d’après le User-Agent, ou null : un vrai navigateur (ou une autre appli, TikTok, Snapchat). Instagram
 * d’abord, il ne porte pas les marques de Facebook ; Messenger (MessengerForiOS sur iPhone, Orca-Android et
 * MessengerLite sur Android) avant Facebook, dont il porte aussi FBAN ou FB_IAB.
 */
export function appliHoteDe(ua: string): AppliHote | null {
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/MessengerForiOS|MessengerLite|Orca-Android/i.test(ua)) return "Messenger";
  if (/FBAN|FBAV|FB_IAB|FB4A|FBIOS/i.test(ua)) return "Facebook";
  return null;
}
