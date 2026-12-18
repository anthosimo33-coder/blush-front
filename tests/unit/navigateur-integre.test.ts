import { describe, expect, it } from "vitest";
import { appliHoteDe } from "@/lib/navigateur-integre";

/* Les navigateurs intégrés des applis de Meta (src/lib/navigateur-integre.ts), d’après des User-Agent de la forme réelle */
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A.240805.005; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.6422.165 Mobile Safari/537.36";

describe("l’appli de Meta qui affiche la page (appliHoteDe)", () => {
  it("Facebook, sur iPhone et sur Android", () => {
    expect(appliHoteDe(`${IPHONE} [FBAN/FBIOS;FBAV/470.0.0.40.94;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBLC/fr_FR]`)).toBe("Facebook");
    expect(appliHoteDe(`${ANDROID} [FB_IAB/FB4A;FBAV/468.0.0.55.105;]`)).toBe("Facebook");
  });

  it("Messenger, qui porte aussi les marques de Facebook", () => {
    expect(appliHoteDe(`${IPHONE} [FBAN/MessengerForiOS;FBAV/460.0.0.36.109;FBDV/iPhone15,2]`)).toBe("Messenger");
    expect(appliHoteDe(`${ANDROID} [FB_IAB/Orca-Android;FBAV/455.0.0.44.88;]`)).toBe("Messenger");
  });

  it("Instagram, sur iPhone et sur Android", () => {
    expect(appliHoteDe(`${IPHONE} Instagram 337.0.3.23.54 (iPhone14,5; iOS 17_5; fr_FR; fr; scale=3.00; 1170x2532)`)).toBe("Instagram");
    expect(appliHoteDe(`${ANDROID} Instagram 337.0.0.39.87 Android (34/14; 420dpi; 1080x2400; Google; Pixel 8; fr_FR)`)).toBe("Instagram");
  });

  it("un vrai navigateur, ou une autre appli : aucune", () => {
    expect(appliHoteDe(`${IPHONE.replace("Mobile/15E148", "Version/17.5 Mobile/15E148 Safari/604.1")}`)).toBeNull();
    expect(appliHoteDe(ANDROID.replace("; wv", ""))).toBeNull();
    expect(appliHoteDe(`${IPHONE} musical_ly_34.6.0 BytedanceWebview/d8a21c6`)).toBeNull();
    expect(appliHoteDe("")).toBeNull();
  });
});
