// Photos produit (Unsplash, licence libre) : une par produit, partagée par
// seed.ts (première installation) et ensure-product-images.ts (chaque démarrage).
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`

export const PRODUCT_PHOTOS: Record<string, string> = {
  "zotophone-pro-15": u("1511707171634-5f897ff02aa9"),
  "zotophone-lite": u("1592750475338-74b7b21085ab"),
  "zotobook-air-14": u("1496181133206-80ce9b88a853"),
  "zotobook-pro-16": u("1517336714731-489689fd1ca8"),
  "zotocoque": u("1601593346740-925612772716"),
  "zotocharge-65w": u("1583863788434-e58a36330cf0"),
  "cable-zotolink": u("1595756630452-736bc8ef3693"),
  "zotobuds-pro": u("1572569511254-d8f925fe2cbb"),
  "zotospeaker-boom": u("1608043152269-423dbba4e7e1"),
  "zotopad-controller": u("1592840496694-26d035b52b48"),
  "zotoscreen-27": u("1527443224154-c4a3942d3acf"),
  "zotomouse-precision": u("1527814050087-3793815479db"),
}
