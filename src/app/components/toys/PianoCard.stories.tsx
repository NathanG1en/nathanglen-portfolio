import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import PianoCard from "./PianoCard";

const meta = {
  component: PianoCard,
  tags: ["ai-generated"],
} satisfies Meta<typeof PianoCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const playButton = canvas.getByRole("button", { name: /play riff/i });
    await userEvent.click(playButton);
    await expect(
      canvas.getByRole("button", { name: /stop/i })
    ).toBeVisible();
  },
};
