import { describe, expect, it } from "vitest";

import { detectarTipo } from "@/backend/modules/imagenes/imagenes.service";

describe("imágenes", () => {
  it("detecta el tipo por el contenido, no por la extensión", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
    const gif = Buffer.from("GIF89a....");
    const webp = Buffer.from("RIFF\0\0\0\0WEBPVP8 ");
    expect(detectarTipo(png)).toBe("image/png");
    expect(detectarTipo(jpeg)).toBe("image/jpeg");
    expect(detectarTipo(gif)).toBe("image/gif");
    expect(detectarTipo(webp)).toBe("image/webp");
    expect(
      detectarTipo(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).toBeNull();
    expect(detectarTipo(Buffer.from("hola"))).toBeNull();
  });
});
