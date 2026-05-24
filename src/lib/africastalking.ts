// ============================================================
// Client Africa's Talking — Envoi SMS (côté serveur uniquement)
// ============================================================
import AfricasTalking from "africastalking";

/** Instance Africa's Talking (singleton) */
let atInstance: ReturnType<typeof AfricasTalking> | null = null;

function getATInstance() {
  if (atInstance) return atInstance;
  atInstance = AfricasTalking({
    apiKey: process.env.AFRICASTALKING_API_KEY ?? "",
    username: process.env.AFRICASTALKING_USERNAME ?? "",
  });
  return atInstance;
}

/**
 * Envoie un SMS SOS à une liste de numéros de téléphone.
 * @param recipients - Tableau de numéros au format +237XXXXXXXXX
 * @param message - Contenu du SMS
 */
export async function sendSOSSMS(
  recipients: string[],
  message: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (recipients.length === 0) {
      return { success: false, error: "Aucun destinataire" };
    }

    const at = getATInstance();
    const sms = at.SMS;

    await sms.send({
      to: recipients,
      message,
      from: process.env.AFRICASTALKING_SENDER_ID ?? "CommunityShield",
    });

    return { success: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Erreur SMS inconnue";
    return { success: false, error: msg };
  }
}

/**
 * Formate le message SMS SOS.
 */
export function formatSOSMessage(
  name: string,
  lat: number,
  lng: number
): string {
  const heure = new Date().toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Douala",
  });

  return (
    `🚨 ALERTE SOS CommunityShield\n` +
    `${name} a besoin d'aide\n` +
    `📍 Position : https://maps.google.com/?q=${lat},${lng}\n` +
    `⏰ ${heure}\n` +
    `Répondez immédiatement.`
  );
}
