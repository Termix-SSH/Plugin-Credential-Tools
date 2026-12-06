import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { KeyGenerator, OPTIONS } from "../../src/frontend/KeyGenerator";

vi.mock("@termix-ssh/plugin-sdk/frontend", async (orig) => ({
  ...(await orig<object>()),
  useTranslation: () => ({
    t: (key: string, vars?: { label?: string }) =>
      vars?.label ? `${key}:${vars.label}` : key,
  }),
}));

describe("key generator", () => {
  it("keeps Ed25519 first and offers RSA 3072 and 4096", () => {
    expect(OPTIONS[0].type).toBe("ssh-ed25519");
    const rsa = OPTIONS.filter((o) => o.type === "ssh-rsa").map((o) => o.bits);
    expect(rsa).toEqual([2048, 3072, 4096]);
  });

  it("asks the backend for a 4096 bit RSA key", async () => {
    const post = vi.fn().mockResolvedValue({
      data: { success: true, privateKey: "priv", publicKey: "ssh-rsa AAA" },
    });
    const onGenerated = vi.fn();
    render(<KeyGenerator api={{ post } as never} onGenerated={onGenerated} />);
    fireEvent.click(
      screen.getByRole("button", { name: "hosts.generateLabel:RSA (4096)" }),
    );
    await waitFor(() => expect(onGenerated).toHaveBeenCalled());
    expect(post).toHaveBeenCalledWith(
      "/generate-key-pair",
      expect.objectContaining({ keyType: "ssh-rsa", keySize: 4096 }),
    );
  });
});
