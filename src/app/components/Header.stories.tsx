import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import Header from "./Header";

const meta = {
  component: Header,
  tags: ["ai-generated"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: /switch to dark mode/i });
    await userEvent.click(toggle);
    await expect(
      canvas.getByRole("button", { name: /switch to light mode/i })
    ).toBeVisible();
  },
};

export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("banner");
    // Header uses border-desk-border (#cfc6ae in light mode) — verifies globals.css + Tailwind loaded
    await expect(getComputedStyle(banner).borderBottomColor).toBe(
      "rgb(207, 198, 174)"
    );
  },
};
